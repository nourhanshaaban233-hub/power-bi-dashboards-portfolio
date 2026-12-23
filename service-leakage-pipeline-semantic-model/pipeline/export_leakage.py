"""
Leakage Tracking - monthly-to-date export to Excel.

Does exactly what a user does on the Leakage Tracking web page
  1. Sign in
  2. Set "Date from" = 1st of the current month, "Date to" = today
  3. Click "Export to Excel" and save the file

It calls the same backend the page uses, so no
browser is needed. Read-only: it only signs in and downloads the export.

Used two ways:
  - on its own, to test locally:   python export_leakage.py
  - imported by load_to_sql.py, which runs the daily job into SQL
"""

import argparse
import base64
import datetime as dt
import os
import sys
from pathlib import Path

import settings  # loads .env first
import requests
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import padding

from columns import trim_file
from job_log import setup_logging


API_BASE = os.getenv("LEAKAGE_API_BASE", "http://127.0.0.1:8765")
OUT_DIR = Path(os.getenv("LEAKAGE_OUT_DIR", Path(__file__).parent / "exports"))
TIMEOUT = 600  # seconds; a full month can be a large file
log = setup_logging()


class LeakageError(Exception):
    """
    Raised when sign-in or export fails.
    Using an exception (not sys.exit) lets the daily job catch it, roll back
    and log the run as 'failed' in leak.run_log.
    """


# ---------------------------------------------------------------- dates
def month_to_date(today: dt.date) -> tuple[dt.date, dt.date]:
    """
    Work out the export date window: 1st of the current month -> today.

    Input:
        today       the date to calculate from (normally dt.date.today()).
    Process:
        Keep the year and month of `today`, set the day to 1 for the start.
    Output:
        (date_from, date_to)
          Oct 11 -> (Oct 1, Oct 11)
          Oct 31 -> (Oct 1, Oct 31)
          Nov 1  -> (Nov 1, Nov 1)   October is not included any more
    Validation:
        None needed: any valid date gives a valid window, and date_from <= date_to always.
        Test without the server:  python export_leakage.py --today 2026-11-01 --dates-only
    """
    return today.replace(day=1), today


# ---------------------------------------------------------------- login
def encrypt_password(password: str, session: requests.Session) -> str:
    """
    Encrypt the password the same way the web page does before sending it.

    Input:
        password    plain-text password (never written to disk or logs).
        session     open HTTP session to the leakage backend.
    Process:
        1. GET /api/auth/key  -> the server's RSA public key (base64, DER format).
        2. Encrypt the password with RSA-OAEP using SHA-256 (the page's settings).
        3. Base64-encode the result.
    Output:
        The encrypted password as a base64 string, ready for /api/auth/login.
    Validation:
        - raise_for_status(): stops if the key cannot be fetched (server down, no route).
        - Loading the key fails clearly if the server returns something that is not an RSA key.
    """
    r = session.get(f"{API_BASE}/api/auth/key", timeout=30)
    r.raise_for_status()
    key = serialization.load_der_public_key(base64.b64decode(r.json()["publicKey"]))
    cipher = key.encrypt(
        password.encode("utf-8"),
        padding.OAEP(mgf=padding.MGF1(hashes.SHA256()), algorithm=hashes.SHA256(), label=None),
    )
    return base64.b64encode(cipher).decode("ascii")


def login(session: requests.Session, username: str, password: str) -> None:
    """
    Sign in to Leakage Tracking and keep the access token on the session.

    Input:
        session     open HTTP session.
        username    Leakage Tracking user (a service account for the daily job).
        password    its password.
    Process:
        1. Encrypt the password (encrypt_password).
        2. POST /api/auth/login  {username, password}  -> {token}.
        3. Add "Authorization: Bearer <token>" to every later request on this session.
        4. GET /api/auth/me to confirm the token works.
    Output:
        Nothing returned; the session is now signed in.
    Validation:
        - Login answer is not 200 (wrong password, locked account) -> LeakageError.
        - /api/auth/me fails (token not accepted)                 -> LeakageError.
    """
    body = {"username": username, "password": encrypt_password(password, session)}
    r = session.post(f"{API_BASE}/api/auth/login", json=body, timeout=30)
    if r.status_code != 200:
        raise LeakageError(f"Login failed ({r.status_code}): {r.text[:300]}")
    session.headers["Authorization"] = f"Bearer {r.json()['token']}"
    me = session.get(f"{API_BASE}/api/auth/me", timeout=30)
    if me.status_code != 200:
        raise LeakageError(f"Signed in but the token was not accepted ({me.status_code})")
    log.info(f"Signed in as {username}")


# ---------------------------------------------------------------- export
def export(session: requests.Session, date_from: dt.date, date_to: dt.date, bu_ids: list[str]) -> Path:
    """
    Download the Excel export for a date window: the same as clicking "Export to Excel".

    Input:
        session     signed-in session (from login).
        date_from   first day of the window (inclusive).
        date_to     last day of the window (inclusive).
        bu_ids      business unit ids to include; empty list = all units the account can see.
    Process:
        1. GET /api/services/export?From=YYYY-MM-DD&To=YYYY-MM-DD[&BusinessUnitIds=..]
        2. Save the file as exports/leakage_services_<from>_to_<to>.xlsx
           (same window again -> the file is replaced, never duplicated).
        3. Trim it at once to the 11 needed columns (columns.trim_file): the server always
           exports every column, so the full file is replaced and patient names / phones
           never stay on disk.
    Output:
        Path of the saved .xlsx file, holding only the 11 columns (sheet "Services").
    Validation:
        - Answer is not 200 -> LeakageError with the server's message
          (400 = e.g. date range too wide, 401 = session expired, 403 = no access to that BU).
        - The answer must really be an Excel file (it starts with the zip signature "PK");
          anything else (an HTML error page, JSON) -> LeakageError, nothing is saved.
        - If the 11 columns are not found in the file, the full file is deleted and the
          layout error is raised.
        - Waits up to TIMEOUT seconds, because a full month can be a large file.
    """
    params = [("From", date_from.isoformat()), ("To", date_to.isoformat())]
    params += [("BusinessUnitIds", b) for b in bu_ids]

    log.info(f"Exporting {date_from} -> {date_to}  BU: {', '.join(bu_ids) or 'all allowed'}")
    r = session.get(f"{API_BASE}/api/services/export", params=params, timeout=TIMEOUT)
    if r.status_code != 200:
        raise LeakageError(f"Export failed ({r.status_code}): {r.text[:500]}")
    if not r.content.startswith(b"PK"):
        raise LeakageError(f"Export did not return an Excel file (got {r.headers.get('Content-Type')})")

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    path = OUT_DIR / f"leakage_services_{date_from:%Y-%m-%d}_to_{date_to:%Y-%m-%d}.xlsx"
    path.write_bytes(r.content)
    log.info(f"Downloaded {len(r.content) / 1_048_576:.1f} MB (all columns), trimming to the 11 needed ...")
    rows = trim_file(path)
    log.info(f"Saved {path.name}: {rows:,} rows, 11 columns ({path.stat().st_size / 1_048_576:.1f} MB)")
    return path


# ---------------------------------------------------------------- main
def main() -> None:
    """
    Command-line entry point for testing the export on its own (no SQL).

    Input (command line):
        --today YYYY-MM-DD   pretend today is this date (to test the window rule)
        --bu <id>            business unit id; repeat for several (default: all allowed)
        --dates-only         only print the window, do not contact the server
    Input (.env or prompt):
        LEAKAGE_USER, LEAKAGE_PASSWORD, LEAKAGE_BU_IDS from .env (never asked on screen)
    Process:
        Work out the window -> sign in -> export -> save the file.
    Output:
        The .xlsx file in the exports folder, and progress lines on screen.
    Validation:
        --today must be a valid date; any LeakageError is shown as a clear message
        and the script exits with code 1.
    """
    p = argparse.ArgumentParser(description="Export Leakage Tracking visit services, month to date.")
    p.add_argument("--today", help="Pretend today is YYYY-MM-DD (for testing the date logic)")
    p.add_argument("--bu", action="append", default=[], help="Business unit id (repeat for several). Default: all allowed")
    p.add_argument("--dates-only", action="store_true", help="Only print the date window, do not call the server")
    a = p.parse_args()

    today = dt.date.fromisoformat(a.today) if a.today else dt.date.today()
    date_from, date_to = month_to_date(today)
    log.info(f"Today {today}  ->  From {date_from}  To {date_to}")
    if a.dates_only:
        return

    try:
        username, password = settings.leakage_credentials()
        with requests.Session() as s:
            login(s, username, password)
            export(s, date_from, date_to, a.bu or [b for b in os.getenv("LEAKAGE_BU_IDS", "").split(",") if b])
    except (LeakageError, RuntimeError, requests.RequestException) as e:
        log.error(str(e))
        sys.exit(1)


if __name__ == "__main__":
    main()
