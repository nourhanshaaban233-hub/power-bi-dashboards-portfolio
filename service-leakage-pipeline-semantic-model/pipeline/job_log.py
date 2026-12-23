"""
Logging and step timing for the leakage job.

Two outputs:
  1. Log file   logs/leakage_job.log   one file per day, kept LOG_KEEP_DAYS days (default 30).
                Written even when SQL is down, so a failed run can always be investigated.
  2. SQL        leak.run_log             one column per step with its duration (written by load_to_sql.py).
"""

import settings  # loads .env first
import logging
import os
import time
import datetime as dt
from contextlib import contextmanager
from logging.handlers import TimedRotatingFileHandler
from pathlib import Path

LOG_DIR = Path(os.getenv("LOG_DIR", Path(__file__).parent / "logs"))
LOG_KEEP_DAYS = int(os.getenv("LOG_KEEP_DAYS", "30"))


def setup_logging(name: str = "leakage") -> logging.Logger:
    """
    Create the job logger.

    Input:
        name        logger name (all modules use "leakage", so they share one log).
    Process:
        - Console handler: lines also appear on screen (and in logs/task_console.log when run by Task Scheduler).
        - File handler: logs/leakage_job.log, rotated at midnight, LOG_KEEP_DAYS days kept.
    Output:
        The configured logger.
    Validation:
        Calling it twice does not add duplicate handlers.
        Never log passwords or tokens: only user names, counts, sizes and timings.
    """
    log = logging.getLogger(name)
    if log.handlers:
        return log
    log.setLevel(logging.INFO)
    fmt = logging.Formatter("%(asctime)s | %(levelname)-7s | %(message)s", "%Y-%m-%d %H:%M:%S")

    console = logging.StreamHandler()
    console.setFormatter(fmt)
    log.addHandler(console)

    LOG_DIR.mkdir(parents=True, exist_ok=True)
    file = TimedRotatingFileHandler(LOG_DIR / "leakage_job.log", when="midnight",
                                    backupCount=LOG_KEEP_DAYS, encoding="utf-8")
    file.setFormatter(fmt)
    log.addHandler(file)
    return log


class StepTimer:
    """
    Measures each step of a run.

    Input:
        log         logger from setup_logging().
    Process:
        Use `with timer.step("export") as s:` around each step; set s["rows"] or s["note"] inside.
        The duration is measured even if the step fails; the step is then marked failed / stopped.
    Output:
        timer.steps     list of dicts (step_no, step_name, started_at, duration_sec, rows_count,
                        status, note), saved as the *_sec columns of leak.run_log.
        timer.total()   seconds since the timer was created.
    Validation:
        A failing step re-raises its error after being recorded, so the job still stops.
    """

    def __init__(self, log: logging.Logger):
        self.log = log
        self.steps: list[dict] = []
        self._t0 = time.perf_counter()

    @contextmanager
    def step(self, name: str):
        rec = {"step_no": len(self.steps) + 1, "step_name": name,
               "started_at": dt.datetime.now(), "rows_count": None, "status": "ok", "note": None}
        t = time.perf_counter()
        self.log.info(f"[{rec['step_no']}] {name} ...")
        try:
            yield rec
        except Exception as e:
            rec["status"] = "stopped" if type(e).__name__ == "GuardStop" else "failed"
            rec["note"] = str(e)[:400]
            raise
        finally:
            rec["duration_sec"] = round(time.perf_counter() - t, 2)
            self.steps.append(rec)
            extra = f", {rec['rows_count']:,} rows" if rec["rows_count"] is not None else ""
            note = f", {rec['note']}" if rec["note"] and rec["status"] == "ok" else ""
            self.log.info(f"[{rec['step_no']}] {name} {rec['status']} in {rec['duration_sec']}s{extra}{note}")

    def total(self) -> float:
        return round(time.perf_counter() - self._t0, 1)
