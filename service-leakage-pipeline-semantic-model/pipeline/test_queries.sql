/* =====================================================================
   Leakage daily load - test queries (run in SSMS on SQL-SERVER)

   Order:  A after schema.sql  ->  B after the first run  ->  C data checks
           ->  D re-run test  ->  E dynamic BU test  ->  F reason test  ->  G monitoring
   Sections A, B, C, G only read. D, E, F change data on purpose (and undo it).
   ===================================================================== */
USE LeakageDB;
GO

/* ---------------------------------------------------------------- A. after schema.sql */
-- A1. the 4 tables exist (expect: bu_prefix_map, leakage_reason, leakage_service, run_log)
SELECT s.name + '.' + t.name AS table_name
FROM sys.tables t JOIN sys.schemas s ON s.schema_id = t.schema_id
WHERE s.name = 'leak' ORDER BY 1;

-- A2. bu_prefix / episode_key are normal columns (expect is_computed = 0 for both)
SELECT name, TYPE_NAME(user_type_id) AS type, max_length, is_computed
FROM sys.columns WHERE object_id = OBJECT_ID('leak.leakage_service') AND name IN ('bu_prefix', 'episode_key');

-- A3. seeded data (expect 9 locations with prefixes, 1 reason "Not specified")
SELECT * FROM leak.bu_prefix_map ORDER BY location_norm;
SELECT * FROM leak.leakage_reason;

/* ---------------------------------------------------------------- B. after the first run */
-- B1. last runs (expect status ok, rows_loaded > 0, finished_at filled)
SELECT TOP 5 run_id, started_at, finished_at, status, has_warnings, failed_step, rows_previous, rows_loaded,
       new_reasons, new_bus, unmapped_bus, unmapped_bu_names, keys_updated, duration_sec, slowest_step, message
FROM leak.run_log ORDER BY run_id DESC;

-- B2. lines loaded (compare with "Total records exported" in a manual Export to Excel, same dates)
SELECT COUNT(*) AS lines, MIN(service_date) AS first_date, MAX(service_date) AS last_date
FROM leak.leakage_service;

-- B3. every line belongs to the last good run of this month (expect one run_id per month window)
SELECT r.window_from, f.run_id, COUNT(*) AS lines
FROM leak.leakage_service f JOIN leak.run_log r ON r.run_id = f.run_id
GROUP BY r.window_from, f.run_id ORDER BY r.window_from;

-- B4. BUs and keys (expect every location with a prefix and a sample like 10_10000001)
SELECT location, bu_prefix, COUNT(*) AS lines,
       SUM(CASE WHEN episode_key IS NULL THEN 1 ELSE 0 END) AS lines_without_key,
       MIN(episode_key) AS sample_key
FROM leak.leakage_service GROUP BY location, bu_prefix ORDER BY location;

-- B5. reasons added by the load, with how many lines use each
SELECT r.reason_key, r.reason_name, r.reason_group, r.first_seen, r.last_seen, r.added_run_id, COUNT(f.leakage_id) AS lines
FROM leak.leakage_reason r LEFT JOIN leak.leakage_service f ON f.reason_key = r.reason_key
GROUP BY r.reason_key, r.reason_name, r.reason_group, r.first_seen, r.last_seen, r.added_run_id
ORDER BY lines DESC;

/* ---------------------------------------------------------------- C. data checks (expect 0 rows / 0 counts) */
-- C1. episode_key is exactly prefix + Visit ID
SELECT TOP 20 location, bu_prefix, visit_id, episode_key FROM leak.leakage_service
WHERE episode_key <> bu_prefix + LTRIM(RTRIM(visit_id));

-- C2. prefix in the lines matches the map
SELECT TOP 20 f.location, f.bu_prefix AS line_prefix, m.bu_prefix AS map_prefix
FROM leak.leakage_service f JOIN leak.bu_prefix_map m ON m.location_norm = UPPER(LTRIM(RTRIM(f.location)))
WHERE m.is_active = 1 AND ISNULL(f.bu_prefix, '#') <> ISNULL(m.bu_prefix, '#');

-- C3. every line's reason_key matches its reason text (blank reason -> -1; "Service Done (Visit ...)" is stored without the visit number)
SELECT TOP 20 f.reason, f.reason_key, r.reason_name
FROM leak.leakage_service f JOIN leak.leakage_reason r ON r.reason_key = f.reason_key
WHERE (f.reason IS NULL AND f.reason_key <> -1) OR (f.reason IS NOT NULL AND f.reason NOT LIKE '%(visit%' AND UPPER(f.reason) <> r.reason_norm);

-- C4. every location in the lines is in the map
SELECT DISTINCT f.location FROM leak.leakage_service f
LEFT JOIN leak.bu_prefix_map m ON m.location_norm = UPPER(LTRIM(RTRIM(f.location)))
WHERE f.location IS NOT NULL AND m.location_norm IS NULL;

-- C5. duplicates: same episode, service date and time loaded twice (rows with is_primary = 0 are normal: the line is in the export of two BUs)
SELECT TOP 20 episode_key, service_date, service_time, COUNT(*) AS copies
FROM leak.leakage_service WHERE episode_key IS NOT NULL
GROUP BY episode_key, service_date, service_time HAVING COUNT(*) > 1 ORDER BY copies DESC;

-- C6. data-quality counts of the last run (compare with the Teams card)
SELECT TOP 1 run_id, dq_missing_visit_id, dq_missing_status, dq_missing_service_date,
       dq_missing_location, dq_unmapped_location, dq_leaked_no_reason
FROM leak.run_log WHERE status = 'ok' ORDER BY run_id DESC;

-- C7. on-site clinics carry their parent's prefix (expect 4 rows, none with an empty prefix)
SELECT m.location_name, m.bu_prefix, m.note, COUNT(f.location) AS lines,
       SUM(CASE WHEN f.episode_key IS NULL THEN 1 ELSE 0 END) AS lines_without_key
FROM leak.bu_prefix_map m LEFT JOIN leak.leakage_service f ON UPPER(LTRIM(RTRIM(f.location))) = m.location_norm
WHERE m.location_norm LIKE '%ONSITE%' OR m.location_norm LIKE '%ON SITE%'
GROUP BY m.location_name, m.bu_prefix, m.note ORDER BY m.bu_prefix, m.location_name;

-- C8. statuses per month (Deleted and Service Done appear from Nov 2026; Power BI rules decide how they count)
SELECT DATEFROMPARTS(YEAR(service_date), MONTH(service_date), 1) AS month, status, COUNT(*) AS lines
FROM leak.leakage_service GROUP BY DATEFROMPARTS(YEAR(service_date), MONTH(service_date), 1), status
ORDER BY month, status;

-- C9. lines without a Location (no prefix, no episode key), by BU and status
SELECT business_unit, status, COUNT(*) AS lines FROM leak.leakage_service
WHERE location IS NULL GROUP BY business_unit, status ORDER BY lines DESC;

/* ---------------------------------------------------------------- D. re-run test (no duplicates) */
-- D1. note the count, run .\run_leakage_job.bat again, then run D1 again:
--     lines stay the same (or grow only by new records), never double.
SELECT COUNT(*) AS lines FROM leak.leakage_service;

/* ---------------------------------------------------------------- E. dynamic BU test */
-- E1. pretend NORTHC has no prefix yet
UPDATE leak.bu_prefix_map SET bu_prefix = NULL, updated_at = SYSDATETIME() WHERE location_norm = 'NORTHC';
-- -> run .\run_leakage_job.bat
--    expect a Teams card that asks for the prefix, naming NORTHC, and:
SELECT location, bu_prefix, COUNT(*) AS lines, MIN(episode_key) AS sample_key
FROM leak.leakage_service WHERE location = 'NORTHC' GROUP BY location, bu_prefix;      -- prefix and key empty
SELECT TOP 1 status, has_warnings, unmapped_bus, unmapped_bu_names, dq_unmapped_location
FROM leak.run_log ORDER BY run_id DESC;                                              -- unmapped_bus = 1, NORTHC

-- E2. give the prefix back
UPDATE leak.bu_prefix_map SET bu_prefix = '10_', updated_at = SYSDATETIME() WHERE location_norm = 'NORTHC';
-- -> run .\run_leakage_job.bat
--    expect NORTHC keys back (10_...), and keys_updated > 0 only if NORTHC has lines in earlier months
SELECT location, bu_prefix, COUNT(*) AS lines, MIN(episode_key) AS sample_key
FROM leak.leakage_service WHERE location = 'NORTHC' GROUP BY location, bu_prefix;
SELECT TOP 1 status, has_warnings, unmapped_bus, keys_updated FROM leak.run_log ORDER BY run_id DESC;

-- E3. a brand-new BU: delete a map row, the next run adds it back with an empty prefix
--     (use a small BU; restore its prefix afterwards with E2-style UPDATE)
-- DELETE FROM leak.bu_prefix_map WHERE location_norm = 'NORTHC';
-- -> run the job: expect "New BU found: 'NORTHC'" on the Teams card, and:
-- SELECT * FROM leak.bu_prefix_map WHERE location_norm = 'NORTHC';                    -- bu_prefix NULL, added_run_id = last run
-- UPDATE leak.bu_prefix_map SET bu_prefix = '10_', note = 'same prefix as NORTH' WHERE location_norm = 'NORTHC';

/* ---------------------------------------------------------------- F. new reason test */
-- F1. remove one reason (its lines are reloaded by the next run), then run the job:
--     expect "new leakage reason(s) added" on the Teams card and the reason back with a new key.
--     Pick a reason used only in the current month (first_seen in this month).
-- DECLARE @k INT = (SELECT TOP 1 reason_key FROM leak.leakage_reason
--                   WHERE reason_key <> -1 AND first_seen >= DATEFROMPARTS(YEAR(GETDATE()), MONTH(GETDATE()), 1));
-- UPDATE leak.leakage_service SET reason_key = -1 WHERE reason_key = @k;
-- DELETE FROM leak.leakage_reason WHERE reason_key = @k;
-- -> run .\run_leakage_job.bat
-- SELECT TOP 1 new_reasons, new_reason_names FROM leak.run_log ORDER BY run_id DESC;

/* ---------------------------------------------------------------- G. monitoring */
-- G1. last 14 runs
SELECT TOP 14 CAST(started_at AS DATE) AS run_date, status, has_warnings, rows_loaded,
       rows_loaded - rows_previous AS rows_added, duration_sec, slowest_step, failed_step
FROM leak.run_log ORDER BY run_id DESC;

-- G2. success rate and average duration, last 30 days
SELECT COUNT(*) AS runs,
       SUM(CASE WHEN status = 'ok' THEN 1 ELSE 0 END) AS ok_runs,
       SUM(CASE WHEN status = 'ok' AND has_warnings = 1 THEN 1 ELSE 0 END) AS ok_with_warnings,
       SUM(CASE WHEN status IN ('failed', 'stopped') THEN 1 ELSE 0 END) AS failed_or_stopped,
       AVG(CASE WHEN status = 'ok' THEN duration_sec END) AS avg_sec
FROM leak.run_log WHERE started_at >= DATEADD(day, -30, SYSDATETIME());

-- G3. average seconds per step, last 30 days
SELECT AVG(login_sec) AS login, AVG(export_sec) AS export, AVG(read_sec) AS [read], AVG(load_sec) AS load,
       AVG(reasons_sec) AS reasons, AVG(bus_sec) AS bus, AVG(keys_sec) AS keys, AVG(quality_sec) AS quality
FROM leak.run_log WHERE status = 'ok' AND started_at >= DATEADD(day, -30, SYSDATETIME());

-- G4. runs left "running" (crashed without finishing; expect none older than today)
SELECT run_id, started_at, host_name FROM leak.run_log WHERE status = 'running';

-- G5. BUs waiting for a prefix right now
SELECT location_norm, location_name, first_seen, last_seen, added_run_id
FROM leak.bu_prefix_map WHERE is_active = 1 AND NULLIF(LTRIM(RTRIM(bu_prefix)), '') IS NULL;
