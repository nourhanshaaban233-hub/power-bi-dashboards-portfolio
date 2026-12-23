/* =====================================================================
   Leakage daily load - SQL Server schema (Service Leakage sheet only)

   Server:   SQL-SERVER (SQL Server 2019), database LeakageDB
   Run:      sqlcmd -S SQL-SERVER -E -C -i schema.sql
             (or open this file in SSMS and Execute)
   Rebuild:  run drop_all.sql first (deletes everything), then this file.
             The database and the schema are created only if they do not exist yet.
   No SQL logins are created: the job signs in with the Windows account that runs it
   (Trusted_Connection). That account needs db_datareader + db_datawriter on LeakageDB.

   Four tables, one schema (leak), no views:
     leak.run_log          one row per run: status, rows, timings, new reasons / BUs, data-quality counts
     leak.leakage_reason   leakage reasons, added automatically by every load
     leak.bu_prefix_map    location (BU) -> Episode Key prefix; new BUs are added automatically
                         with an empty prefix and reported on the Teams card until someone fills it in
     leak.leakage_service  the leakage lines (11 exported columns + reason_key + bu_prefix + episode_key)

   All logic is in load_to_sql.py; the tables only hold data.
   ===================================================================== */

IF DB_ID('LeakageDB') IS NULL CREATE DATABASE LeakageDB;
GO
USE LeakageDB;
GO
IF SCHEMA_ID('leak') IS NULL EXEC('CREATE SCHEMA leak');
GO

/* ---------------------------------------------------------------- 1. run log */
-- One row per run of the job. Everything about the run is in this row,
-- so any monitoring figure (success rate, duration trend, rows per day, slowest step,
-- data-quality trend, new reasons / BUs) can be calculated from this table alone.
CREATE TABLE leak.run_log (
    run_id                  INT IDENTITY PRIMARY KEY,
    job_name                NVARCHAR(100)  NOT NULL,                    -- 'leakage_export'
    host_name               NVARCHAR(100)  NULL,                        -- machine that ran it
    started_at              DATETIME2(0)   NOT NULL DEFAULT SYSDATETIME(),
    finished_at             DATETIME2(0)   NULL,
    status                  NVARCHAR(20)   NOT NULL DEFAULT 'running',  -- running / ok / failed / stopped (safety guard)
    has_warnings            BIT            NULL,                        -- 1 = ok but something needs attention
    failed_step             NVARCHAR(30)   NULL,                        -- step where it failed or stopped
    message                 NVARCHAR(MAX)  NULL,                        -- error or guard reason
    -- what was loaded
    window_from             DATE           NULL,                        -- 1st of the month
    window_to               DATE           NULL,                        -- day of the run
    rows_previous           INT            NULL,                        -- rows already loaded for this month before this run
    rows_loaded             INT            NULL,                        -- rows in the new export
    new_reasons             INT            NULL,                        -- reasons added to leak.leakage_reason by this run
    new_reason_names        NVARCHAR(1000) NULL,
    new_bus                 INT            NULL,                        -- locations added to leak.bu_prefix_map by this run
    new_bu_names            NVARCHAR(1000) NULL,
    unmapped_bus            INT            NULL,                        -- BUs still without a prefix after this run
    unmapped_bu_names       NVARCHAR(1000) NULL,
    keys_updated            INT            NULL,                        -- lines (any month) whose bu_prefix / episode_key was set or corrected
    bu_rows                 NVARCHAR(400)  NULL,                        -- lines exported per business unit, e.g. 'NORTH 5200; SOUTH 4100'
    shared_lines            INT            NULL,                        -- lines exported by two BUs (one copy marked is_primary = 1)
    -- timings (seconds)
    duration_sec            DECIMAL(10,1)  NULL,                        -- whole run
    login_sec               DECIMAL(10,2)  NULL,
    export_sec              DECIMAL(10,2)  NULL,
    read_sec                DECIMAL(10,2)  NULL,
    guard_sec               DECIMAL(10,2)  NULL,
    load_sec                DECIMAL(10,2)  NULL,
    reasons_sec             DECIMAL(10,2)  NULL,
    bus_sec                 DECIMAL(10,2)  NULL,
    keys_sec                DECIMAL(10,2)  NULL,
    quality_sec             DECIMAL(10,2)  NULL,
    commit_sec              DECIMAL(10,2)  NULL,
    slowest_step            NVARCHAR(30)   NULL,
    -- data quality (lines in this run's load)
    dq_missing_visit_id     INT            NULL,
    dq_missing_status       INT            NULL,
    dq_missing_service_date INT            NULL,
    dq_missing_location     INT            NULL,
    dq_unmapped_location    INT            NULL,                        -- location has no prefix (episode_key empty)
    dq_leaked_no_reason     INT            NULL                         -- status Leaked but no reason
);
GO

/* ---------------------------------------------------------------- 2. leakage reasons */
-- Maintained automatically: every load adds any reason it has not seen before.
--   * Matching uses the normalised text (upper case, trimmed, single spaces): "No show", "NO  SHOW " -> one row.
--   * Rows are never deleted; a reason that stops appearing keeps its key (history stays correct).
--   * Key -1 = "Not specified" (blank reason), so every leakage line always finds a reason row.
--   * reason_group is empty when added; the business can fill it later (Patient / Insurance / Operational ...).
CREATE TABLE leak.leakage_reason (
    reason_key    INT IDENTITY(1,1) PRIMARY KEY,
    reason_name   NVARCHAR(200) NOT NULL,          -- as first seen in the export
    reason_norm   NVARCHAR(200) NOT NULL UNIQUE,   -- matching key (UPPER, trimmed)
    reason_group  NVARCHAR(100) NULL,              -- optional grouping, filled by the business
    first_seen    DATE          NULL,
    last_seen     DATE          NULL,
    added_run_id  INT           NULL REFERENCES leak.run_log(run_id)
);
SET IDENTITY_INSERT leak.leakage_reason ON;
INSERT INTO leak.leakage_reason (reason_key, reason_name, reason_norm, reason_group) VALUES (-1, 'Not specified', '#BLANK#', 'Not specified');
SET IDENTITY_INSERT leak.leakage_reason OFF;
GO

/* ---------------------------------------------------------------- 3. BU prefix map */
-- Location (BU) as written in the export -> prefix of DimServiceEpisodes[episode_key].
-- episode_key = bu_prefix + Visit ID, e.g. 20_10000001.
--   * A location never seen before is added automatically with bu_prefix NULL, and every run
--     posts "action needed" on the Teams card until someone fills it in:
--         UPDATE leak.bu_prefix_map SET bu_prefix = '40_' WHERE location_norm = 'XYZ';
--   * The next run then sets the key on ALL lines of that BU, in every month.
--   * Changing a prefix works the same way: the next run corrects every affected line.
--   * is_active = 0 stops a BU from getting a key (its lines get an empty key).
CREATE TABLE leak.bu_prefix_map (
    location_norm  NVARCHAR(100) NOT NULL PRIMARY KEY,   -- matching key (UPPER, trimmed): 'NORTH'
    location_name  NVARCHAR(100) NOT NULL,               -- as written in the export
    bu_prefix      NVARCHAR(10)  NULL,                   -- '10_'; NULL = new BU waiting for its prefix
    is_active      BIT           NOT NULL DEFAULT 1,
    note           NVARCHAR(200) NULL,
    first_seen     DATE          NULL,
    last_seen      DATE          NULL,
    added_run_id   INT           NULL REFERENCES leak.run_log(run_id),   -- NULL = seeded here
    updated_at     DATETIME2(0)  NOT NULL DEFAULT SYSDATETIME()
);
INSERT INTO leak.bu_prefix_map (location_norm, location_name, bu_prefix, note) VALUES
    ('WEST', 'WEST', '20_', NULL),
    ('NORTH', 'NORTH', '10_', NULL),
    ('NORTHC', 'NORTHC', '10_', 'same prefix as NORTH'),
    ('SOUTH', 'SOUTH', '30_',  NULL),
    ('EAST', 'EAST', '30_',  'same prefix as SOUTH'),
    -- on-site clinics (separate BUs in Leakage Tracking): parent's prefix, name keeps "Onsite"
    ('NRTH-ONSITECLINIC', 'NRTH-OnsiteClinic', '10_', 'on-site clinic of NORTH'),
    ('EAST-ONSITECLINIC',  'EAST-OnsiteClinic',  '30_',  'on-site clinic of EAST'),
    ('STH-ONSITECLINIC',  'STH-OnsiteClinic',  '30_',  'on-site clinic of SOUTH'),
    ('WEST ONSITE CLINIC', 'WEST OnSite Clinic', '20_', 'on-site clinic of WEST');
GO

/* ---------------------------------------------------------------- 4. leakage service lines */
-- The fact table: one row per leakage line, the 11 columns kept from the Leakage Tracking export.
-- Everything else (BU, service, doctor, payer ...) comes from the data model through episode_key.
-- Each daily run replaces the lines of the current month only; earlier months are kept.
CREATE TABLE leak.leakage_service (
    leakage_id      BIGINT IDENTITY PRIMARY KEY,
    visit_id        NVARCHAR(50)   NULL,   -- Visit ID
    visit_date      DATE           NULL,   -- Visit Date
    visit_time      TIME(0)        NULL,   -- Visit Time
    service_date    DATE           NULL,   -- Service Date    (relationship to the date table)
    service_time    TIME(0)        NULL,   -- Service Time
    status          NVARCHAR(50)   NULL,   -- Status          (Ordered / Completed / Leaked ...), kept as text
    reason_key      INT            NOT NULL DEFAULT -1 REFERENCES leak.leakage_reason(reason_key),
    reason          NVARCHAR(200)  NULL,   -- Reason as exported (the model uses reason_key)
    comment         NVARCHAR(MAX)  NULL,   -- Comment
    assigned_by     NVARCHAR(200)  NULL,   -- Assigned By
    classification  NVARCHAR(50)   NULL,   -- Classification  (Outpatient / Ambulatory)
    location        NVARCHAR(100)  NULL,   -- Location        (where the visit took place, e.g. NORTH), kept as text
    business_unit   NVARCHAR(20)   NULL,   -- business unit whose export holds the line (NORTH / SOUTH / EAST / WEST),
                                           -- the same filter as the Leakage Tracking dashboard
    business_unit_id INT           NULL,   -- its id in Leakage Tracking (1 NORTH, 2 SOUTH, 3 EAST, 4 WEST)
    is_primary      BIT            NOT NULL DEFAULT 1,  -- 0 = second copy of a line also exported by another BU;
                                           -- totals across all BUs use is_primary = 1
    bu_prefix       NVARCHAR(10)   NULL,   -- from leak.bu_prefix_map, set by the load
    episode_key     NVARCHAR(60)   NULL,   -- bu_prefix + Visit ID -> DimServiceEpisodes[episode_key] (many-to-one)
    -- load details
    run_id          INT            NOT NULL REFERENCES leak.run_log(run_id),
    load_date       DATETIME2(0)   NOT NULL DEFAULT SYSDATETIME()
);
CREATE INDEX ix_leak_service_date ON leak.leakage_service(service_date);
CREATE INDEX ix_leak_visit        ON leak.leakage_service(visit_id);
CREATE INDEX ix_leak_episode      ON leak.leakage_service(episode_key);
CREATE INDEX ix_leak_location     ON leak.leakage_service(location);
CREATE INDEX ix_leak_bu           ON leak.leakage_service(business_unit, service_date);
CREATE INDEX ix_leak_reason       ON leak.leakage_service(reason_key);
CREATE INDEX ix_leak_run          ON leak.leakage_service(run_id);   -- used to replace the month's load
GO
