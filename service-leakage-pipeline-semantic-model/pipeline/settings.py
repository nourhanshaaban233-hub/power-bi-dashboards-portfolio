"""
Loads the job settings from the .env file next to these scripts.

Imported first by every module, so settings are available everywhere
(log folder, SQL, email, Leakage Tracking account), whether the job is run
from VS Code, from another folder, or by the server timer.
"""

import os
from pathlib import Path

from dotenv import load_dotenv

ENV_FILE = Path(__file__).resolve().with_name(".env")
load_dotenv(ENV_FILE)


def leakage_credentials() -> tuple[str, str]:
    """
    Return the Leakage Tracking account used by the job.

    Input:
        LEAKAGE_USER and LEAKAGE_PASSWORD from .env (next to this file).
    Process:
        Read both values; never ask on screen, so the job runs the same locally and on the server.
    Output:
        (username, password)
    Validation:
        Either value missing or empty -> RuntimeError naming the .env file to fix.
        The password is never printed or logged.
    """
    user = os.getenv("LEAKAGE_USER", "").strip()
    password = os.getenv("LEAKAGE_PASSWORD", "")
    if not user or not password:
        state = "does not exist" if not ENV_FILE.exists() else "has an empty LEAKAGE_USER or LEAKAGE_PASSWORD"
        raise RuntimeError(f"Leakage Tracking account not set: {ENV_FILE} {state}. "
                           f"Copy .env.example to .env and fill in LEAKAGE_USER and LEAKAGE_PASSWORD.")
    return user, password
