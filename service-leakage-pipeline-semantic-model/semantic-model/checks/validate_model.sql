/* Leakage model validation, SQL side: run in SSMS on SQL-SERVER (database LeakageDB).
   Same month and the same status rules as the Power BI measures; compare with result 4 of validate_model.dax.
   Total = Completed + Leaked + Ordered. Deleted counts as Leaked, status Service Done as Service Done,
   any status containing MRI as Completed. */

USE LeakageDB;   -- without this, SSMS runs the query in the default database (master) and leak.leakage_service is not found
GO

DECLARE @from DATE = '2026-10-01', @to DATE = '2026-10-31';

SELECT
    s.business_unit,
    SUM(CASE WHEN (s.status = 'Completed' OR s.status LIKE '%MRI%') AND r.reason_name <> 'Service Done' THEN 1 ELSE 0 END)
  + SUM(CASE WHEN s.status IN ('Leaked', 'Deleted') THEN 1 ELSE 0 END)
  + SUM(CASE WHEN s.status = 'Ordered' THEN 1 ELSE 0 END)                                          AS total,
    SUM(CASE WHEN (s.status = 'Completed' OR s.status LIKE '%MRI%') AND r.reason_name <> 'Service Done' THEN 1 ELSE 0 END) AS completed,
    SUM(CASE WHEN s.status IN ('Leaked', 'Deleted') THEN 1 ELSE 0 END)                             AS leaked,
    SUM(CASE WHEN s.status = 'Ordered' THEN 1 ELSE 0 END)                                          AS ordered,
    SUM(CASE WHEN (s.status = 'Completed' AND r.reason_name = 'Service Done') OR s.status = 'Service Done' THEN 1 ELSE 0 END) AS service_done,
    SUM(CASE WHEN s.status = 'Duplicated' THEN 1 ELSE 0 END)                                       AS duplicated,
    COUNT(*)                                                                                       AS all_lines
FROM leak.leakage_service s
JOIN leak.leakage_reason r ON r.reason_key = s.reason_key
WHERE s.service_date BETWEEN @from AND @to
GROUP BY s.business_unit
ORDER BY s.business_unit;
