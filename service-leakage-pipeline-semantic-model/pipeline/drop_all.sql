/* =====================================================================
   Leakage daily load - DELETE EVERYTHING (tables, data, run history)

   Use only to rebuild from scratch, e.g. when the table design changes.
   Then run schema.sql to create the tables again; the next daily run reloads
   the current month (earlier months are NOT reloaded automatically).

   Run:  sqlcmd -S SQL-SERVER -E -C -i drop_all.sql
         (or open in SSMS and Execute)

   Works whatever the current state: tables that do not exist are skipped.
   Order matters: tables that point to others are dropped first.
   ===================================================================== */

USE LeakageDB;
GO
DROP TABLE IF EXISTS leak.leakage_service;
DROP TABLE IF EXISTS leak.leakage_reason;
DROP TABLE IF EXISTS leak.bu_prefix_map;
DROP TABLE IF EXISTS leak.run_log;
GO
SELECT s.name + '.' + t.name AS remaining_table
FROM sys.tables t JOIN sys.schemas s ON s.schema_id = t.schema_id
WHERE s.name IN ('leak');   -- should return no leakage tables
GO
