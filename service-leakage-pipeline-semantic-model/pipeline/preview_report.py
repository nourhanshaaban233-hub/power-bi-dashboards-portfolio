"""
Send a sample run report to the Teams group chat, without running the job.

Use it once after setting TEAMS_WEBHOOK_URL in .env, to see how each kind of report looks.

Input:   .env (TEAMS_WEBHOOK_URL); a scenario name on the command line
Process: build a fake run report for the scenario and send it with notify.send_run_report
Output:  one message in the chat, marked "TEST" in the machine field; nothing touches SQL
Validation: unknown scenario -> the list of valid ones is printed

Run:
    .venv\\Scripts\\python.exe preview_report.py ok
    .venv\\Scripts\\python.exe preview_report.py review
    .venv\\Scripts\\python.exe preview_report.py action
    .venv\\Scripts\\python.exe preview_report.py stopped
    .venv\\Scripts\\python.exe preview_report.py failed
"""

import datetime as dt
import sys

import notify

today = dt.date.today()
BASE = dict(run_id=0, status="ok", date_from=today.replace(day=1), date_to=today, host="TEST (sample report)",
            forced=False, rows=12450, existing=11800, size_mb=2.1, new_reasons=[], new_bus=[], unmapped=[],
            bad_prefixes=[], keys_updated=0, dq={}, failed_step=None, message=None, total_sec=48.3,
            bu_rows={"NORTH": 5200, "SOUTH": 4100, "EAST": 1900, "WEST": 1250}, shared_lines=60,
            steps=[dict(step_no=1, step_name="login", status="ok", duration_sec=1.2, rows_count=None),
                   dict(step_no=2, step_name="export", status="ok", duration_sec=30.5, rows_count=None),
                   dict(step_no=3, step_name="load", status="ok", duration_sec=9.8, rows_count=12450)])
SCENARIOS = {
    "ok":      {},
    "review":  dict(new_reasons=["Patient travelled"], dq={"dq_leaked_no_reason": 4}),
    "action":  dict(new_bus=["XYZ"], unmapped=[dict(name="XYZ", is_new=True, lines=310)]),
    "stopped": dict(status="stopped", failed_step="guard",
                    message="Export returned 0 rows but SQL already holds 11,800 rows for this month. Nothing was changed."),
    "failed":  dict(status="failed", failed_step="login", rows=None, existing=None,
                    message="Login failed (401): invalid credentials"),
}

if __name__ == "__main__":
    name = sys.argv[1] if len(sys.argv) > 1 else "ok"
    if name not in SCENARIOS:
        sys.exit(f"Unknown scenario '{name}'. Use one of: {', '.join(SCENARIOS)}")
    notify.send_run_report({**BASE, **SCENARIOS[name]})
    print(f"Done: sample '{name}' report. The log lines above show whether Teams accepted it.")
