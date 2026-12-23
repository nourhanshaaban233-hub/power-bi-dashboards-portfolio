"""
The 11 columns this solution uses, and how to find them in a Leakage Tracking export.

Shared by export_leakage.py (trims the downloaded file) and load_to_sql.py (loads it).
Everything else (BU, service, doctor, payer ...) comes from the data model via Visit ID.
"""

from pathlib import Path

import pandas as pd

# SQL column -> (name written in the trimmed file, other header names accepted from the export)
COLUMNS = {
    "status":         ("Status",         ["Status"]),
    "reason":         ("Reason",         ["Reason", "Leakage Reason"]),
    "comment":        ("Comment",        ["Comment", "Comments", "Notes"]),
    "assigned_by":    ("Assigned By",    ["Assigned By"]),
    "visit_id":       ("Visit ID",       ["Visit ID", "Visit Id", "VisitID", "Visit"]),
    "visit_date":     ("Visit Date",     ["Visit Date"]),
    "visit_time":     ("Visit Time",     ["Visit Time"]),
    "service_date":   ("Service Date",   ["Service Date"]),
    "service_time":   ("Service Time",   ["Service Time"]),
    "classification": ("Classification", ["Classification"]),
    "location":       ("Location",       ["Location", "Business Unit", "BU"]),
}
SHEET_NAME = "Services"


def _norm(text) -> str:
    """Header comparison key: lower case, no spaces or underscores ("Visit ID" == "visit_id")."""
    return str(text).lower().replace(" ", "").replace("_", "")


def find_sheet(path: Path) -> tuple[str, dict]:
    """
    Find the sheet that holds the service lines, and map its headers to the SQL columns.

    Input:
        path        an export file (full or already trimmed).
    Process:
        Look at the header row of every sheet; pick the first one that has all 11 columns,
        matching names ignoring case and spaces, and accepting the alternatives in COLUMNS.
    Output:
        (sheet name, {sql_column: header as written in the file})
    Validation:
        No sheet has all 11 -> ValueError listing what is missing and the headers found,
        so COLUMNS can be corrected quickly.
    """
    best = None
    for sheet, head in pd.read_excel(path, sheet_name=None, nrows=0).items():
        found = {_norm(h): h for h in head.columns}
        mapping = {col: next((found[_norm(n)] for n in names if _norm(n) in found), None)
                   for col, (_, names) in COLUMNS.items()}
        missing = [c for c, h in mapping.items() if h is None]
        if not missing:
            return sheet, mapping
        if best is None or len(missing) < len(best[1]):
            best = (sheet, missing, list(head.columns))
    sheet, missing, headers = best
    raise ValueError(f"Export layout changed: sheet '{sheet}' is missing {missing}. Headers found: {headers}")


def read_selected(path: Path) -> pd.DataFrame:
    """
    Read only the 11 columns from an export, as text.

    Input:
        path        an export file.
    Process:
        find_sheet(), then read just those columns (every cell as text, so IDs keep
        leading zeros) and rename them to the SQL column names.
    Output:
        DataFrame with columns in COLUMNS order, using the SQL names.
    Validation:
        Same as find_sheet(). Columns not in the list (patient name, phone ...) are never read.
    """
    sheet, mapping = find_sheet(path)
    df = pd.read_excel(path, sheet_name=sheet, dtype=str, usecols=list(mapping.values()))
    return df.rename(columns={h: c for c, h in mapping.items()})[list(COLUMNS)]


def trim_file(path: Path) -> int:
    """
    Replace a full export with a file that holds only the 11 columns.

    Input:
        path        the full export just downloaded.
    Process:
        1. read_selected() -> the 11 columns.
        2. Write them to a temporary file: one sheet "Services", headers as in COLUMNS.
        3. Replace the original file with it, so the full file (with patient data) is gone.
    Output:
        Number of rows written.
    Validation:
        - Layout check from find_sheet(): if the 11 columns are not found, the full file is
          deleted and the error is raised (no file with patient data is left behind).
        - The swap happens only after the new file is completely written.
    """
    try:
        df = read_selected(path)
    except Exception:
        path.unlink(missing_ok=True)
        raise
    df.columns = [COLUMNS[c][0] for c in df.columns]
    tmp = path.with_suffix(".trimmed.xlsx")
    df.to_excel(tmp, sheet_name=SHEET_NAME, index=False)
    tmp.replace(path)
    return len(df)
