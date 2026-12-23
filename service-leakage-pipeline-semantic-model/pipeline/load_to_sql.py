"""
Daily job: export month-to-date from Leakage Tracking, load it into SQL.

SQL model (schema.sql): four tables in schema leak, no views, no logic in SQL.
  leak.run_log          one row per run (status, rows, timings, new reasons / BUs, data-quality counts)
  leak.leakage_reason   leakage reasons, added automatically
  leak.bu_prefix_map    location (BU) -> Episode Key prefix, new BUs added automatically
  leak.leakage_service  the leakage lines, with bu_prefix and episode_key set by this script
SQL Server: SQL-SERVER, database LeakageDB, Windows sign-in (SQL_CONN_STR in .env).

  1. Export  (export_leakage.py), one file per business unit (NORTH, SOUTH, EAST, WEST ...), because the
     export without a BU filter only returns the account's default BU -> exports/*.xlsx (temporary)
  2. Read only the 11 needed columns (Status, Reason, Comment, Assigned By, Visit ID,
     Visit Date, Visit Time, Service Date, Service Time, Classification, Location).
     Each line gets business_unit; a line exported by two BUs keeps one copy as is_primary = 1.
  3. Safety guard, per BU: stop if a BU's export is empty or much smaller than what SQL already holds
  4. Replace everything earlier runs loaded for this month window in leak.leakage_service
     (re-running never duplicates, whatever dates the lines contain)
  5. Reasons: add new reasons to leak.leakage_reason, set reason_key on the new lines
  6. BUs: add new locations to leak.bu_prefix_map (empty prefix until someone fills it in)
  7. Keys: set bu_prefix / episode_key on every line, in every month, from leak.bu_prefix_map
     (so a prefix added or corrected later also fixes the earlier months)
  8. Data quality: count missing values into the run's row of leak.run_log
  9. Mark the run ok; delete the Excel file (it holds patient data)
 10. Post a run report card to the Teams group chat: success, success with warnings, stopped or failed (notify.py)

Steps 4 to 9 are one SQL transaction: either all of it is saved, or nothing changes.

Run:
    python load_to_sql.py            normal daily run
    python load_to_sql.py --force    skip the safety guard (deliberate reload only)
    python load_to_sql.py --from 2026-10-01 --to 2026-10-31
                                     reload one whole past month (from = the 1st, to = a day of the same month);
                                     replaces what earlier runs of that month loaded, like the daily run does
"""

import datetime as dt
import os
import re
import socket
import sys
import time
from pathlib import Path

import settings  # loads .env first
import pandas as pd
import pyodbc
import requests

import export_leakage as ex
from columns import read_selected
from job_log import StepTimer, setup_logging
from notify import send_run_report


def sql_conn_str() -> str:
    """
    Connection string from .env, using an ODBC driver that is really installed.

    Input:   SQL_CONN_STR in .env (e.g. DRIVER={ODBC Driver 18 for SQL Server};SERVER=SQL-SERVER;...).
    Process: if the driver named there is missing, use the newest installed
             "ODBC Driver NN for SQL Server" instead (a PC may have 17, the server 18).
    Output:  the connection string to use.
    Validation: no SQL Server ODBC driver at all -> the string is returned unchanged and
             pyodbc.connect reports "Data source name not found" (install ODBC Driver 18).
    """
    cs = os.environ["SQL_CONN_STR"]
    wanted = re.search(r"DRIVER=\{([^}]*)\}", cs, re.I)
    installed = sorted(d for d in pyodbc.drivers() if re.fullmatch(r"ODBC Driver \d+ for SQL Server", d))
    if wanted and wanted.group(1) not in pyodbc.drivers() and installed:
        cs = cs.replace(wanted.group(0), f"DRIVER={{{installed[-1]}}}")
    return cs


SQL_CONN = sql_conn_str()                                   # Windows sign-in of the account running the job
KEEP_FILES = os.getenv("KEEP_EXPORT_FILES", "0") == "1"     # 1 = keep the Excel after loading
MIN_ROWS_RATIO = float(os.getenv("MIN_ROWS_RATIO", "0.5"))  # new export must have >= 50% of the rows already loaded
FORCE = "--force" in sys.argv
HOST = socket.gethostname()
log = setup_logging()

DATE_COLS = ["visit_date", "service_date"]
TIME_COLS = ["visit_time", "service_time"]


def read_export(path: Path) -> pd.DataFrame:
    """
    Read the downloaded export into a table ready for SQL, keeping only the 11 needed columns.

    Input:
        path        the .xlsx file saved by export_leakage.export().
    Process:
        1-2. columns.read_selected(): find the sheet, read only the 11 columns as text
             (so IDs keep their leading zeros), renamed to the SQL names.
        3. Convert Visit Date / Service Date to dates and Visit Time / Service Time to times
           (accepts "2026-10-11", "10/11/2026", "14:05", "2:05 PM" or a full date-time).
        4. Trim spaces and collapse double spaces; empty cells become None (NULL in SQL).
    Output:
        pandas DataFrame with the SQL column names:
        status, reason, comment, assigned_by, visit_id, visit_date, visit_time,
        service_date, service_time, classification, location.
    Validation:
        - Layout changed (a column missing)       -> error with the headers found.
        - Unreadable dates / times become NULL instead of stopping the load;
          they are counted in the data-quality step (dq_missing_service_date ...).
        - Patient names and phones are never read.
    """
    df = read_selected(path)
    for c in df.columns:
        df[c] = df[c].str.strip().str.replace(r"\s+", " ", regex=True)
    for c in DATE_COLS:
        df[c] = pd.to_datetime(df[c], errors="coerce", format="mixed").dt.date
    for c in TIME_COLS:
        df[c] = pd.to_datetime(df[c], errors="coerce", format="mixed").dt.time
    return df.astype(object).where(pd.notna(df) & (df.astype(str) != ""), None)


# ---------------------------------------------------------------- reasons
# Text the leakage system adds to a reason that is not part of the reason itself, e.g.
# "Service Done (Visit 10000001)" -> "Service Done". Removed only for matching / the reason table;
# leak.leakage_service.reason keeps the text exactly as exported (so the visit number is not lost).
REASON_NOISE = re.compile(r"\s*\(\s*visit\b[^)]*\)", re.IGNORECASE)


def clean_reason(text):
    """
    The reason as it belongs in leak.leakage_reason.

    Input:   one reason as exported (already trimmed, single spaces), or None.
    Process: remove "(Visit ...)" groups (REASON_NOISE), trim again.
    Output:  the cleaned reason, or None when nothing is left (-> reason_key -1).
    Validation: "Service Done (Visit 10000001)" and "Service Done (visit 1)" both give "Service Done";
             a reason without such a group is returned unchanged.
    """
    if not text:
        return None
    cleaned = re.sub(r"\s+", " ", REASON_NOISE.sub("", text)).strip()
    return cleaned or None


# Reasons already in leak.leakage_reason are matched on the normalised cleaned text; new ones are inserted.
REASON_MERGE = """
    MERGE leak.leakage_reason AS d
    USING (SELECT m.norm, MIN(m.name) AS name,
                  MIN(f.service_date) AS first_seen, MAX(f.service_date) AS last_seen
           FROM #reason_map m
           JOIN leak.leakage_service f ON f.reason = m.raw AND f.run_id = ?
           GROUP BY m.norm) AS s
    ON d.reason_norm = s.norm
    WHEN MATCHED THEN UPDATE SET
         last_seen = CASE WHEN s.last_seen > ISNULL(d.last_seen, '1900-01-01') THEN s.last_seen ELSE d.last_seen END
    WHEN NOT MATCHED THEN INSERT (reason_name, reason_norm, first_seen, last_seen, added_run_id)
         VALUES (s.name, s.norm, s.first_seen, s.last_seen, ?);"""

# Give every line of this run its reason_key (-1 = Not specified when the reason is blank).
REASON_KEYS = """
    UPDATE f SET reason_key = ISNULL(r.reason_key, -1)
    FROM leak.leakage_service f
    LEFT JOIN #reason_map m ON m.raw = f.reason
    LEFT JOIN leak.leakage_reason r ON r.reason_norm = m.norm
    WHERE f.run_id = ?;"""


def update_reasons(cur, run_id: int, reasons) -> list[str]:
    """
    Keep leak.leakage_reason complete and set reason_key on this run's lines.

    Input:
        cur         open SQL cursor (inside the run's transaction).
        run_id      the run whose rows were just inserted into leak.leakage_service.
        reasons     the exported reason texts of this run (the DataFrame's reason column).
    Process:
        1. Clean each distinct reason (clean_reason) and put raw -> cleaned in a temp table.
        2. MERGE the cleaned reasons into leak.leakage_reason, matching on the normalised text
           (UPPER, trimmed, single spaces):
             - known reason -> last_seen updated
             - new reason   -> inserted with a new key, first_seen / last_seen, added_run_id
        3. UPDATE leak.leakage_service.reason_key for this run (blank reason -> -1 "Not specified").
        Nothing is ever deleted, so keys stay stable for history.
    Output:
        List of the new reasons added (e.g. ["Patient travelled"]), for the run log and the Teams report.
    Validation:
        Runs inside the run's transaction: if anything fails, it is rolled back with the load.
    """
    raw = sorted({r for r in reasons if r})
    pairs = [(r, c, c.upper()) for r in raw if (c := clean_reason(r))]
    cur.execute("CREATE TABLE #reason_map (raw NVARCHAR(200) COLLATE DATABASE_DEFAULT PRIMARY KEY, "
                "name NVARCHAR(200) COLLATE DATABASE_DEFAULT, norm NVARCHAR(200) COLLATE DATABASE_DEFAULT)")
    try:
        if pairs:
            cur.fast_executemany = True
            cur.executemany("INSERT INTO #reason_map (raw, name, norm) VALUES (?, ?, ?)", pairs)
        cur.execute(REASON_MERGE, run_id, run_id)
        cur.execute(REASON_KEYS, run_id)
    finally:
        cur.execute("DROP TABLE #reason_map")
    cur.execute("SELECT reason_name FROM leak.leakage_reason WHERE added_run_id = ? ORDER BY reason_name", run_id)
    return [r[0] for r in cur.fetchall()]


# ---------------------------------------------------------------- BUs and episode keys
# Locations already in leak.bu_prefix_map are matched on the normalised text; new ones are
# inserted with an empty prefix (someone fills it in; until then the Teams report asks for it).
BU_MERGE = """
    MERGE leak.bu_prefix_map AS d
    USING (SELECT UPPER(location) AS norm, MIN(location) AS name,
                  MIN(service_date) AS first_seen, MAX(service_date) AS last_seen
           FROM leak.leakage_service
           WHERE run_id = ? AND location IS NOT NULL AND location <> ''
           GROUP BY UPPER(location)) AS s
    ON d.location_norm = s.norm
    WHEN MATCHED THEN UPDATE SET
         first_seen = ISNULL(d.first_seen, s.first_seen),
         last_seen  = CASE WHEN s.last_seen > ISNULL(d.last_seen, '1900-01-01') THEN s.last_seen ELSE d.last_seen END
    WHEN NOT MATCHED THEN INSERT (location_norm, location_name, bu_prefix, first_seen, last_seen, added_run_id)
         VALUES (s.norm, s.name, NULL, s.first_seen, s.last_seen, ?);"""

# Set bu_prefix / episode_key from leak.bu_prefix_map wherever they are missing or out of date.
# A BU with no prefix, or is_active = 0, gets empty values. {scope} limits it to this run's lines
# or to all earlier lines, so the Teams report can tell how many earlier lines were corrected.
KEYS_UPDATE = """
    UPDATE f SET bu_prefix = k.prefix, episode_key = k.episode_key
    FROM leak.leakage_service f
    LEFT JOIN leak.bu_prefix_map m
           ON m.location_norm = UPPER(LTRIM(RTRIM(f.location))) AND m.is_active = 1
    CROSS APPLY (SELECT NULLIF(LTRIM(RTRIM(m.bu_prefix)), '') AS prefix) p
    CROSS APPLY (SELECT p.prefix,
                        p.prefix + NULLIF(LTRIM(RTRIM(f.visit_id)), '') AS episode_key) k
    WHERE f.run_id {scope} ?
      AND (ISNULL(f.bu_prefix, N'#') <> ISNULL(k.prefix, N'#')
           OR ISNULL(f.episode_key, N'#') <> ISNULL(k.episode_key, N'#'));"""

# Active BUs with no prefix, with how many lines (all months) are waiting for a key
UNMAPPED_BUS = """
    SELECT m.location_name,
           CASE WHEN m.added_run_id = ? THEN 1 ELSE 0 END AS is_new,
           (SELECT COUNT(*) FROM leak.leakage_service f
             WHERE UPPER(LTRIM(RTRIM(f.location))) = m.location_norm) AS lines
    FROM leak.bu_prefix_map m
    WHERE m.is_active = 1 AND NULLIF(LTRIM(RTRIM(m.bu_prefix)), '') IS NULL
    ORDER BY m.location_name;"""

# Prefixes that do not look like the confirmed ones (digits followed by "_", e.g. 10_)
BAD_PREFIXES = """
    SELECT location_name, bu_prefix FROM leak.bu_prefix_map
    WHERE is_active = 1 AND NULLIF(LTRIM(RTRIM(bu_prefix)), '') IS NOT NULL
      AND LTRIM(RTRIM(bu_prefix)) NOT LIKE '%[0-9][_]'
    ORDER BY location_name;"""


def update_bus(cur, run_id: int) -> list[str]:
    """
    Add every location of this run that leak.bu_prefix_map does not know yet.

    Input:
        cur, run_id     as for update_reasons().
    Process:
        MERGE the distinct locations of this run into leak.bu_prefix_map:
          - known location -> first_seen / last_seen updated
          - new location   -> inserted with bu_prefix NULL and added_run_id = this run
    Output:
        List of the new locations added (e.g. ["XYZ"]).
    Validation:
        A new BU never stops the load: its lines are loaded with an empty episode_key,
        and the Teams report asks for its prefix (see unmapped_bus).
    """
    cur.execute(BU_MERGE, run_id, run_id)
    cur.execute("SELECT location_name FROM leak.bu_prefix_map WHERE added_run_id = ? ORDER BY location_name", run_id)
    new = [r[0] for r in cur.fetchall()]
    for name, parent, prefix in map_onsite_prefixes(cur):
        log.info(f"On-site BU '{name}' takes the prefix of '{parent}' ({prefix})")
    return new


# On-site clinics ("NORTH-Onsite-Clinics", "NORTH Onsite", "NORTH On-Site Clinics") are a category of their parent BU:
# same prefix (so the same episode keys and the same billing), the name keeps "Onsite" for Power BI.
ONSITE_NAME = re.compile(r"^(?P<parent>.*?)[\s_-]*on[\s_-]?site.*$", re.IGNORECASE)   # also "NRTH-OnsiteClinic"
# On-site names whose front part is not the parent's own location name
ONSITE_PARENT = {"NRTH": "NORTH", "STH": "SOUTH"}


def onsite_parent(location: str):
    """
    The parent BU of an on-site location, or None when the name is not an on-site one.

    Input:   a location / BU name as exported, e.g. "NORTH-Onsite-Clinics".
    Process: cut the name at "onsite" / "on-site" / "on site" and drop the separators before it.
    Output:  "NORTH" for the example; None for "NORTH", "SOUTH", "Onsite" (no parent in front of the word).
    """
    m = ONSITE_NAME.match(location or "")
    parent = m.group("parent").strip() if m else ""
    return ONSITE_PARENT.get(parent.upper(), parent) or None


def map_onsite_prefixes(cur) -> list[tuple[str, str, str]]:
    """
    Give every on-site location the prefix of its parent BU, so it is not "waiting for a prefix".

    Input:   cur, the open cursor.
    Process: for each active location of leak.bu_prefix_map with no prefix and an on-site name, look up the parent
             location (same text without the on-site part); if that has a prefix, copy it. Runs on every load,
             so on-site locations added by earlier runs are fixed too. A prefix filled in by hand is never changed.
    Output:  [(on-site location, parent location, prefix), ...] for the rows changed.
    Validation: parent missing in the map, or without a prefix -> the location stays unmapped, and the
             Teams report keeps asking for its prefix.
    """
    cur.execute("SELECT location_norm, location_name FROM leak.bu_prefix_map "
                "WHERE is_active = 1 AND NULLIF(LTRIM(RTRIM(bu_prefix)), '') IS NULL")
    changed = []
    for norm, name in cur.fetchall():
        parent = onsite_parent(name)
        if not parent:
            continue
        cur.execute("SELECT location_name, bu_prefix FROM leak.bu_prefix_map "
                    "WHERE location_norm = ? AND NULLIF(LTRIM(RTRIM(bu_prefix)), '') IS NOT NULL", parent.upper())
        hit = cur.fetchone()
        if hit:
            cur.execute("UPDATE leak.bu_prefix_map SET bu_prefix = ? WHERE location_norm = ?", hit[1], norm)
            changed.append((name, hit[0], hit[1]))
    return changed


def update_keys(cur, run_id: int) -> int:
    """
    Set bu_prefix and episode_key on every line, from leak.bu_prefix_map.

    Input:
        cur, run_id     as for update_reasons().
    Process:
        1. This run's lines: episode_key = prefix + Visit ID (e.g. 10_10000001).
        2. All earlier lines (every month): the same rule, but only lines whose values are
           missing or different from the map are touched. This is what makes the map dynamic:
           a prefix filled in or corrected today fixes the earlier months on the next run.
    Output:
        Number of earlier lines that were set or corrected (0 on a normal day).
    Validation:
        Empty prefix or inactive BU -> empty key (counted in dq_unmapped_location).
        Empty Visit ID -> empty key (counted in dq_missing_visit_id).
    """
    cur.execute(KEYS_UPDATE.format(scope="="), run_id)
    cur.execute(KEYS_UPDATE.format(scope="<>"), run_id)
    return max(cur.rowcount, 0)


def unmapped_bus(cur, run_id: int) -> list[dict]:
    """
    BUs waiting for a prefix: [{"name": "XYZ", "is_new": True, "lines": 120}, ...]
    (is_new = first seen in this run). Used for the run log and the Teams report.
    """
    cur.execute(UNMAPPED_BUS, run_id)
    return [{"name": r[0], "is_new": bool(r[1]), "lines": r[2]} for r in cur.fetchall()]


def bad_prefixes(cur) -> list[str]:
    """Prefixes that do not end in digits + "_" (e.g. "10" or "NORTH"), as "NORTH = '10'"."""
    cur.execute(BAD_PREFIXES)
    return [f"{r[0]} = '{r[1]}'" for r in cur.fetchall()]


# ---------------------------------------------------------------- data quality
# Counted on this run's lines and saved as columns of leak.run_log
DQ_CHECKS = {
    "dq_missing_visit_id":     "visit_id IS NULL",
    "dq_missing_status":       "status IS NULL",
    "dq_missing_service_date": "service_date IS NULL",
    "dq_missing_location":     "location IS NULL",
    "dq_unmapped_location":    "location IS NOT NULL AND bu_prefix IS NULL",   # BU without a prefix
    "dq_leaked_no_reason":     "status = 'Leaked' AND reason_key = -1",
}

# Steps timed by StepTimer -> column of leak.run_log that holds the duration
STEP_COLUMNS = {"login": "login_sec", "export": "export_sec", "read": "read_sec", "guard": "guard_sec",
                "load": "load_sec", "reasons": "reasons_sec", "bus": "bus_sec", "keys": "keys_sec",
                "quality": "quality_sec", "commit": "commit_sec"}

# Runs of the current month window: their lines are replaced by each new run
MONTH_RUNS = "SELECT run_id FROM leak.run_log WHERE job_name = 'leakage_export' AND window_from = ?"

# Columns this script reads or writes; checked before every run (check_schema)
REQUIRED_COLUMNS = {
    "leak.run_log": ["run_id", "job_name", "host_name", "finished_at", "status", "has_warnings", "failed_step",
                   "message", "window_from", "window_to", "rows_previous", "rows_loaded",
                   "new_reasons", "new_reason_names", "new_bus", "new_bu_names", "unmapped_bus",
                   "unmapped_bu_names", "keys_updated", "bu_rows", "shared_lines", "duration_sec", "slowest_step",
                   *STEP_COLUMNS.values(), *DQ_CHECKS],
    "leak.leakage_reason": ["reason_key", "reason_name", "reason_norm", "first_seen", "last_seen", "added_run_id"],
    "leak.bu_prefix_map": ["location_norm", "location_name", "bu_prefix", "is_active", "first_seen",
                         "last_seen", "added_run_id"],
    "leak.leakage_service": ["visit_id", "visit_date", "visit_time", "service_date", "service_time", "status",
                           "reason_key", "reason", "comment", "assigned_by", "classification", "location",
                           "bu_prefix", "episode_key", "business_unit", "business_unit_id", "is_primary", "run_id"],
}


def check_schema(cur) -> None:
    """
    Make sure the SQL tables match this script before anything is loaded.

    Input:
        cur         open SQL cursor on LeakageDB.
    Process:
        Read the column names of the four leak tables from sys.columns and compare them
        with REQUIRED_COLUMNS. Calculated columns (an older design) are reported too,
        because the script writes bu_prefix / episode_key itself.
    Output:
        Nothing if every table and column exists.
    Validation:
        Missing table or column -> RuntimeError naming each one, e.g. "leak.bu_prefix_map: table not found".
        Fix: run drop_all.sql then schema.sql (rebuild), or add the column by hand.
    """
    problems = []
    for table, needed in REQUIRED_COLUMNS.items():
        cur.execute("SELECT name, is_computed FROM sys.columns WHERE object_id = OBJECT_ID(?)", table)
        cols = {r[0].lower(): r[1] for r in cur.fetchall()}
        if not cols:
            problems.append(f"{table}: table not found")
            continue
        problems += [f"{table}: {c} missing" for c in needed if c.lower() not in cols]
        problems += [f"{table}: {c} is a calculated column (old design)" for c in ("bu_prefix", "episode_key")
                     if cols.get(c)]
    if problems:
        raise RuntimeError("The SQL tables do not match this script. Rebuild with drop_all.sql + schema.sql, "
                           "or add the columns by hand. Problems: " + "; ".join(problems))


# ---------------------------------------------------------------- business units
LINE_KEY = ["visit_id", "visit_date", "visit_time", "service_date", "service_time", "status", "reason",
            "comment", "assigned_by", "classification", "location"]


def business_units(session) -> list[tuple[int, str]]:
    """
    The business units to export, as [(id, name), ...].

    Input:   signed-in session; optional LEAKAGE_BU_IDS in .env (e.g. "1,2").
    Process: read Leakage Tracking's own list (/api/business-units), so a BU added there is
             picked up automatically; keep only LEAKAGE_BU_IDS when it is set.
    Output:  e.g. [(1, "NORTH"), (2, "SOUTH"), (3, "EAST"), (4, "WEST")]
    Validation: empty list -> RuntimeError (nothing could be exported).
    """
    r = session.get(f"{ex.API_BASE}/api/business-units", timeout=60)
    r.raise_for_status()
    units = [(int(b["id"]), str(b["name"]).strip().upper()) for b in r.json()]
    wanted = {int(b) for b in os.getenv("LEAKAGE_BU_IDS", "").replace(" ", "").split(",") if b}
    if wanted:
        units = [u for u in units if u[0] in wanted]
    if not units:
        raise RuntimeError("No business units to export (check LEAKAGE_BU_IDS in .env and the account's access).")
    return units


EXPORT_TRIES = int(os.getenv("EXPORT_TRIES", "4"))     # attempts per BU before the run fails
EXPORT_WAITS = (30, 60, 120)                            # seconds to wait before attempt 2, 3, 4


def export_with_retry(session, date_from: dt.date, date_to: dt.date, bu_id: int, bu_name: str) -> Path:
    """
    Export one business unit, trying again when Leakage Tracking answers with a server error.

    Input:   signed-in session, the window, the BU id and name (for the log).
    Process: ex.export(); on a 5xx answer (e.g. the random "500 An unexpected error occurred") or a
             network error / timeout, wait EXPORT_WAITS and try again, up to EXPORT_TRIES attempts.
    Output:  the saved file, as ex.export().
    Validation: 4xx answers (bad dates, no access, expired session) are not retried: the same request
             would fail again. After the last attempt the error is raised and the run fails as before
             (nothing in SQL changes).
    """
    for attempt in range(1, EXPORT_TRIES + 1):
        try:
            return ex.export(session, date_from, date_to, [str(bu_id)])
        except (ex.LeakageError, requests.RequestException) as e:
            transient = isinstance(e, requests.RequestException) or re.search(r"\(5\d\d\)", str(e))
            if not transient or attempt == EXPORT_TRIES:
                raise
            wait = EXPORT_WAITS[min(attempt, len(EXPORT_WAITS)) - 1]
            log.warning(f"{bu_name}: export attempt {attempt} failed ({str(e)[:60]}); trying again in {wait}s")
            time.sleep(wait)


def mark_primary(df: pd.DataFrame) -> int:
    """
    Mark which copy counts when the same line was exported by two business units.

    Input:   all lines of this run, with business_unit / business_unit_id.
    Process: lines identical in every exported column but coming from different BUs are one service
             shared between BUs (e.g. a NORTH visit held at SOUTH). The copy whose BU equals the line's
             location is primary; if none matches, the lowest BU id. Each BU keeps all its lines, so
             per-BU numbers match the dashboard; totals across BUs use is_primary = 1.
    Output:  sets df["is_primary"] (1 / 0); returns the number of second copies (is_primary = 0).
    Validation: lines repeated inside one BU are left as they are (they are separate lines there too).
    """
    key = df[LINE_KEY[0]].map(str)
    for c in LINE_KEY[1:]:
        key = key + "|" + df[c].map(str)
    shared = df["business_unit_id"].groupby(key).transform("nunique") > 1
    df["is_primary"] = 1
    if shared.any():
        score = ((df["business_unit"] != df["location"].fillna("").str.upper()).astype(int) * 1000
                 + df["business_unit_id"])
        best = score[shared].groupby(key[shared]).transform("min")
        df.loc[shared, "is_primary"] = (score[shared] == best).astype(int)
    return int((df["is_primary"] == 0).sum())


# ---------------------------------------------------------------- safety guard
class GuardStop(Exception):
    """
    Raised by check_volume() when the new export looks wrong.
    The run is logged as 'stopped' (not 'failed') and the data in SQL is not touched.
    """


def check_volume(new_rows: int, existing_rows: int) -> None:
    """
    Safety guard: decide whether the new export can replace the data already in SQL.

    Input:
        new_rows        rows in the new export.
        existing_rows   rows already in leak.leakage_service for the same month window
                        (loaded by the last good run).
    Process:
        The window only grows during the month, so a healthy export is never much smaller
        than the previous one. Compare the two counts:
          0 new, SQL has data                -> stop  (likely outage or lost access)
          new < MIN_ROWS_RATIO x existing    -> stop  (likely partial export)
          0 new, 0 existing                  -> allow (e.g. early on the 1st of the month)
          anything else                      -> allow
    Output:
        Nothing if the load may continue.
    Validation:
        Raises GuardStop with both counts in the message, so the log explains why.
        --force skips the guard for a deliberate reload (e.g. the source really deleted records).
    """
    if FORCE:
        log.warning(f"--force: guard skipped (new {new_rows}, existing {existing_rows})")
        return
    if new_rows == 0 and existing_rows > 0:
        raise GuardStop(f"Export returned 0 rows but SQL already holds {existing_rows:,} rows for this month. Nothing was changed.")
    if existing_rows > 0 and new_rows < MIN_ROWS_RATIO * existing_rows:
        raise GuardStop(f"Export has {new_rows:,} rows, below {MIN_ROWS_RATIO:.0%} of the {existing_rows:,} rows already in SQL "
                        f"for this month. Nothing was changed.")


def check_volume_by_bu(new_counts: dict, existing_counts: dict) -> None:
    """
    Run the safety guard for each business unit, so one BU failing quietly cannot wipe its data.

    Input:   {bu: lines in the new export}, {bu: lines already in SQL for this month}.
    Process: check_volume() per BU; a BU that SQL has never held (first load) is always allowed.
    Output:  nothing if every BU passes.
    Validation: GuardStop naming the BU, e.g. "SOUTH: Export returned 0 rows ...".
    """
    for bu, existing in existing_counts.items():
        try:
            check_volume(new_counts.get(bu, 0), existing)
        except GuardStop as e:
            raise GuardStop(f"{bu}: {e}") from None


# ---------------------------------------------------------------- the job
def window(today: dt.date) -> tuple[dt.date, dt.date]:
    """
    The export window: month to date, or the month given with --from / --to.

    Input:   today; optional --from YYYY-MM-DD and --to YYYY-MM-DD on the command line.
    Process: no --from -> ex.month_to_date(today). With --from, --to defaults to today.
    Output:  (date_from, date_to)
    Validation: --from must be the 1st of a month and --to in that same month, not after today.
             A run replaces the lines of earlier runs with the same window_from, so a window over
             two months would leave the second month's lines twice; that is refused with a clear message.
    """
    args = sys.argv
    if "--from" not in args:
        return ex.month_to_date(today)
    date_from = dt.date.fromisoformat(args[args.index("--from") + 1])
    date_to = dt.date.fromisoformat(args[args.index("--to") + 1]) if "--to" in args else today
    if date_from.day != 1 or (date_to.year, date_to.month) != (date_from.year, date_from.month) \
            or not date_from <= date_to <= today:
        sys.exit(f"--from must be the 1st of a month and --to a day of the same month, not after today "
                 f"(got {date_from} -> {date_to}).")
    return date_from, date_to


def main() -> None:
    """
    Run the whole daily job once.

    Input:
        .env settings: SQL_CONN_STR, LEAKAGE_USER, LEAKAGE_PASSWORD, LEAKAGE_BU_IDS (optional),
                       MIN_ROWS_RATIO, KEEP_EXPORT_FILES, LOG_DIR, LOG_KEEP_DAYS, TEAMS_WEBHOOK_URL, ALERT_ON_SUCCESS.
        Today's date (decides the window: 1st of the month -> today).
    Process (each step is timed by StepTimer):
        0. connect + check_schema: stop at once if SQL is unreachable or a table / column is missing.
        1. Open a run in leak.run_log (status 'running') and get its run_id.
        2. login     sign in to Leakage Tracking.
        3. export    download the month-to-date export of every business unit (business_units).
        4. read      read the 11 columns of each (read_export), tag business_unit, mark_primary.
        5. guard     per BU: compare with the lines earlier runs loaded for this month (check_volume_by_bu).
        6. load      delete the rows earlier runs of this month window loaded, insert the new rows.
        7. reasons   add new reasons, set reason_key (update_reasons).
        8. bus       add new locations to leak.bu_prefix_map (update_bus).
        9. keys      set bu_prefix / episode_key on this run's and earlier lines (update_keys);
                     list BUs still without a prefix and badly written prefixes.
       10. quality   count missing values on this run's lines into the dq_* columns.
       11. commit    mark the run 'ok' and save steps 6-11 together.
       12. Save the end time, total duration, step timings and slowest step (also for failed runs).
       13. Post the run report to Teams (notify.send_run_report).
    Output:
        - leak.leakage_service, leak.leakage_reason and leak.bu_prefix_map updated.
        - leak.run_log: one row describing the run.
        - logs/leakage_job.log: the same story as text, with a final summary line.
        - A report card in the Teams group chat (no patient data in it).
        - Exit code 0 on success (with or without warnings), 1 on stopped or failed.
    Validation:
        - Any error (sign-in, export, file layout, SQL)   -> rollback, run logged 'failed' with failed_step.
        - Safety guard triggered                          -> rollback, run logged 'stopped'.
        - In both cases the data already in SQL stays exactly as it was.
        - The Excel file is deleted at the end in every case, unless KEEP_EXPORT_FILES=1.
    """
    today = dt.date.today()
    date_from, date_to = window(today)
    timer = StepTimer(log)
    log.info("=" * 70)
    log.info(f"Leakage job start | window {date_from} -> {date_to} | host {HOST}")

    # everything the Teams report needs, filled in as the run goes
    report = {"run_id": None, "status": "failed", "date_from": date_from, "date_to": date_to, "host": HOST,
              "forced": FORCE, "rows": None, "existing": None, "size_mb": None, "new_reasons": [],
              "new_bus": [], "unmapped": [], "bad_prefixes": [], "keys_updated": 0, "dq": {},
              "failed_step": None, "message": None, "steps": timer.steps, "total_sec": 0,
              "bu_rows": {}, "shared_lines": 0}

    # 0. connect and check the tables (nothing is written if either fails)
    try:
        cn = pyodbc.connect(SQL_CONN, autocommit=False)
    except Exception as e:
        log.error(f"Cannot connect to SQL: {e}")
        report.update(failed_step="connect", message=f"Cannot connect to SQL Server: {e}")
        send_run_report(report)
        sys.exit(1)
    cur = cn.cursor()
    try:
        check_schema(cur)
    except Exception as e:
        log.error(str(e))
        report.update(failed_step="schema", message=str(e))
        cn.close()
        send_run_report(report)
        sys.exit(1)

    # 1. open the run log entry (committed at once, so even a crash leaves a trace)
    cur.execute("INSERT INTO leak.run_log(job_name, window_from, window_to, host_name) OUTPUT INSERTED.run_id VALUES (?,?,?,?)",
                "leakage_export", date_from, date_to, HOST)
    run_id = cur.fetchone()[0]
    cn.commit()
    report["run_id"] = run_id
    log.info(f"Run id {run_id}")

    paths = []
    try:
        with requests.Session() as s:
            with timer.step("login"):
                ex.login(s, *settings.leakage_credentials())
            with timer.step("export") as st:
                units = business_units(s)
                for bu_id, bu_name in units:          # one export per BU: without a filter only the default BU comes back
                    path = export_with_retry(s, date_from, date_to, bu_id, bu_name)
                    safe = re.sub(r"[^\w.-]+", "_", bu_name)      # a BU name such as "NORTH / On-site" must be a valid file name
                    path = path.replace(path.with_name(f"{path.stem}_{safe}{path.suffix}"))
                    paths.append((bu_id, bu_name, path))
                report["size_mb"] = round(sum(p.stat().st_size for _, _, p in paths) / 1_048_576, 2)
                st["note"] = f"{len(units)} BUs, {report['size_mb']} MB"

        with timer.step("read") as st:
            frames = []
            for bu_id, bu_name, path in paths:
                part = read_export(path)
                part["business_unit"], part["business_unit_id"] = bu_name, bu_id
                frames.append(part)
                report["bu_rows"][bu_name] = len(part)
                if not KEEP_FILES:
                    path.unlink()                     # patient data: removed as soon as it is read
            df = pd.concat(frames, ignore_index=True)
            report["shared_lines"] = mark_primary(df)
            df["run_id"] = run_id
            report["rows"] = st["rows_count"] = len(df)
            st["note"] = "; ".join(f"{k} {v:,}" for k, v in report["bu_rows"].items()) + f"; shared {report['shared_lines']:,}"
            log.info("Lines per BU: " + st["note"])

        with timer.step("guard") as st:
            # lines earlier runs of this month window loaded, per BU (lines from before the BU column count as NORTH)
            cur.execute(f"""SELECT ISNULL(business_unit, 'NORTH'), COUNT(*) FROM leak.leakage_service
                            WHERE run_id IN ({MONTH_RUNS}) GROUP BY ISNULL(business_unit, 'NORTH')""", date_from)
            existing_bu = {r[0]: r[1] for r in cur.fetchall()}
            report["existing"] = sum(existing_bu.values())
            st["note"] = f"new {report['rows']:,} vs existing {report['existing']:,}"
            check_volume_by_bu(report["bu_rows"], existing_bu)

        with timer.step("load") as st:
            # replace exactly what earlier runs of this month window loaded
            cur.execute(f"DELETE FROM leak.leakage_service WHERE run_id IN ({MONTH_RUNS})", date_from)
            cols = list(df.columns)
            if len(df):
                cur.fast_executemany = True
                cur.executemany(
                    f"INSERT INTO leak.leakage_service ({','.join(cols)}) VALUES ({','.join('?' * len(cols))})",
                    df.values.tolist())
            st["rows_count"] = report["rows"]

        with timer.step("reasons") as st:
            report["new_reasons"] = update_reasons(cur, run_id, df["reason"])
            st["rows_count"] = len(report["new_reasons"])
            if report["new_reasons"]:
                log.info("New reasons added: " + "; ".join(report["new_reasons"]))

        with timer.step("bus") as st:
            report["new_bus"] = update_bus(cur, run_id)
            st["rows_count"] = len(report["new_bus"])
            if report["new_bus"]:
                log.warning("New BUs added: " + "; ".join(report["new_bus"]) + " (on-site ones take their parent's prefix)")

        with timer.step("keys") as st:
            report["keys_updated"] = update_keys(cur, run_id)
            report["unmapped"] = unmapped_bus(cur, run_id)
            report["bad_prefixes"] = bad_prefixes(cur)
            st["rows_count"] = report["keys_updated"]
            if report["keys_updated"]:
                log.info(f"Episode keys set or corrected on {report['keys_updated']:,} earlier lines")
            if report["unmapped"]:
                log.warning("BUs without prefix: " + "; ".join(u["name"] for u in report["unmapped"]))

        with timer.step("quality"):
            cur.execute("SELECT " + ", ".join(f"SUM(CASE WHEN {c} THEN 1 ELSE 0 END)" for c in DQ_CHECKS.values())
                        + " FROM leak.leakage_service WHERE run_id = ?", run_id)
            report["dq"] = dict(zip(DQ_CHECKS, (v or 0 for v in cur.fetchone())))
            cur.execute("SELECT status, COUNT(*) FROM leak.leakage_service WHERE run_id = ? AND status NOT IN "
                        "('Completed', 'Leaked', 'Ordered', 'Duplicated', 'Deleted', 'Service Done') GROUP BY status", run_id)
            for status, n in cur.fetchall():             # loaded as exported; the Power BI measures decide how it counts
                log.warning(f"Status '{status}' is not one the measures know (Completed / Leaked / Ordered / Duplicated / "
                            f"Deleted / Service Done; MRI statuses count as Completed): {n:,} lines")
            cur.execute("UPDATE leak.run_log SET " + ", ".join(f"{c} = ?" for c in report["dq"]) + " WHERE run_id = ?",
                        *report["dq"].values(), run_id)

        with timer.step("commit"):
            report["status"] = "ok"
            cur.execute("""UPDATE leak.run_log SET status = 'ok', rows_loaded = ?, rows_previous = ?,
                               new_reasons = ?, new_reason_names = ?, new_bus = ?, new_bu_names = ?,
                               unmapped_bus = ?, unmapped_bu_names = ?, keys_updated = ?,
                               bu_rows = ?, shared_lines = ?
                           WHERE run_id = ?""",
                        report["rows"], report["existing"],
                        len(report["new_reasons"]), "; ".join(report["new_reasons"])[:1000] or None,
                        len(report["new_bus"]), "; ".join(report["new_bus"])[:1000] or None,
                        len(report["unmapped"]), "; ".join(u["name"] for u in report["unmapped"])[:1000] or None,
                        report["keys_updated"],
                        "; ".join(f"{k} {v}" for k, v in report["bu_rows"].items())[:400] or None,
                        report["shared_lines"], run_id)
            cn.commit()

    except Exception as e:
        # undo the data changes, keep SQL as it was, record why
        cn.rollback()
        report["status"] = "stopped" if isinstance(e, GuardStop) else "failed"
        report["message"] = str(e)[:4000]
        report["failed_step"] = next((r["step_name"] for r in timer.steps if r["status"] != "ok"), None)
        cur.execute("""UPDATE leak.run_log SET status = ?, failed_step = ?, message = ?, rows_loaded = ?, rows_previous = ?
                       WHERE run_id = ?""",
                    report["status"], report["failed_step"], report["message"], report["rows"], report["existing"], run_id)
        cn.commit()
        log.error(f"Run {run_id} {report['status'].upper()}: {e}")

    finally:
        # end time, total and step timings are saved for every run, including failed and stopped ones
        report["total_sec"] = timer.total()
        slowest = max(timer.steps, key=lambda r: r["duration_sec"], default=None)
        try:
            timings = {STEP_COLUMNS[r["step_name"]]: r["duration_sec"] for r in timer.steps if r["step_name"] in STEP_COLUMNS}
            sets = "".join(f", {c} = ?" for c in timings)
            cur.execute(f"UPDATE leak.run_log SET finished_at = SYSDATETIME(), duration_sec = ?, slowest_step = ?{sets} WHERE run_id = ?",
                        report["total_sec"], slowest["step_name"] if slowest else None, *timings.values(), run_id)
            cn.commit()
        except Exception as e:
            log.warning(f"Could not save step timings to SQL: {e}")
        # always remove the Excel files: they hold patient names and phones
        for _, _, path in paths:
            if path.exists() and not KEEP_FILES:
                path.unlink()

    # the report decides "ok" vs "ok with warnings"; the flag is saved for monitoring
    has_warnings = send_run_report(report)
    try:
        cur.execute("UPDATE leak.run_log SET has_warnings = ? WHERE run_id = ?", int(has_warnings), run_id)
        cn.commit()
    except Exception as e:
        log.warning(f"Could not save the warning flag: {e}")
    cn.close()

    rows, existing = report["rows"], report["existing"]
    log.info(f"Run {run_id} {report['status'].upper()}{' WITH WARNINGS' if has_warnings and report['status'] == 'ok' else ''} | "
             f"rows {rows if rows is not None else '-'} (before {existing if existing is not None else '-'}) | "
             f"total {report['total_sec']}s | slowest {slowest['step_name'] + ' ' + str(slowest['duration_sec']) + 's' if slowest else '-'}")

    if report["status"] != "ok":
        sys.exit(1)


if __name__ == "__main__":
    main()
