"""
Run reports for the leakage job, posted as a card to a Teams group chat.

Every run posts one organised card:

  Headline                                  When
  ----------------------------------------  ------------------------------------------------------
  OK (green)                                loaded, nothing to look at
  OK - please review (amber)                loaded, but something worth knowing
                                            (new reason, missing values, rows dropped, --force ...)
  OK - ACTION NEEDED (red)                  loaded, but someone must act
                                            (new BU without a prefix, BU still unmapped, bad prefix)
  STOPPED (safety guard) (red)              export looked wrong, SQL left unchanged
  FAILED (red)                              an error stopped the run, SQL left unchanged
                                            (sign-in, download, file layout, SQL, tables out of date)

Each card has the same sections: Summary, Action needed, Please review, For information,
What happened / What to do (failures only) and Steps (timings).

Settings in .env:
    TEAMS_WEBHOOK_URL   URL of the Teams Workflows flow "Send webhook alerts to a chat"
                        (the group chat that receives the reports). Treat it like a password:
                        anyone with it can post to the chat.
    ALERT_ON_SUCCESS    1 = post every run (default); 0 = only failures, stops and warnings

Cards never contain patient data: only counts, timings, reason / BU names and error messages.
"""

import settings  # loads .env first
import os

import requests

from job_log import setup_logging

log = setup_logging()

DQ_LABELS = {
    "dq_missing_visit_id":     "lines without a Visit ID (no episode key)",
    "dq_missing_status":       "lines without a Status",
    "dq_missing_service_date": "lines without a Service Date (not shown on date pages)",
    "dq_leaked_no_reason":     "Leaked lines without a Reason",
    # dq_unmapped_location is reported under "Action needed" with the BU names
    # dq_missing_location is normal (NORTH ambulatory lines have no Location in the source):
    # shown in the summary only, never a warning
}

# What to do when a run fails, by the step that failed
FAIL_ADVICE = {
    "connect": "SQL Server could not be reached. Check that SQL-SERVER is up, the network to it works, "
               "and the account running the job has access to LeakageDB (SQL_CONN_STR in .env).",
    "schema":  "The SQL tables do not match the script (a table or column is missing or of an old design). "
               "Rebuild with drop_all.sql then schema.sql, or add the missing columns.",
    "login":   "Sign-in to Leakage Tracking failed. Check LEAKAGE_USER / LEAKAGE_PASSWORD in .env "
               "(expired or changed password, locked account), or the leakage system is down.",
    "export":  "The download failed for one of the business units. The leakage system may be down or slow, or the "
               "account lost access to a business unit. Try opening the Leakage Tracking page and exporting by hand.",
    "read":    "The export file layout changed (a column was renamed or removed). The message lists the "
               "headers found: add the new name to COLUMNS in columns.py.",
    "guard":   "The new export was empty or much smaller than the data already loaded, so nothing was changed. "
               "Check the leakage system. If the drop is real, run: run_leakage_job.bat --force",
}
SQL_ADVICE = ("A SQL error happened while saving; everything was rolled back. Check SQL Server SQL-SERVER "
              "(disk space, permissions of the account running the job) and the message above.")

FOOTER = "Details: leak.run_log in LeakageDB, and logs\\leakage_job.log on the job machine."


# ---------------------------------------------------------------- what the report says
def classify(r: dict) -> tuple[list[str], list[str], list[str]]:
    """
    Sort what happened in a successful run into three lists.

    Input:
        r           the run report built by load_to_sql.main().
    Process:
        Action needed   - BU first seen in this run, with no prefix yet
                        - BU still without a prefix from earlier runs (reminder every run)
                        - prefix not written like "10_"
        Please review   - data-quality counts above zero
                        - fewer rows than the previous run (but above the safety guard)
                        - 0 rows on a day that is not the 1st
                        - --force was used (safety guard skipped)
        For information - new leakage reasons (their reason_group is empty)
                        - episode keys set or corrected on earlier lines (a prefix was added / changed)
    Output:
        (action, review, info) lists of sentences.
    Validation:
        Only called for successful runs; failed / stopped runs show the error instead.
    """
    action, review, info = [], [], []
    for u in r["unmapped"]:
        what = "New BU found" if u["is_new"] else "BU still without a prefix"
        action.append(f"{what}: '{u['name']}' ({u['lines']:,} lines have no episode key). Add its prefix: "
                      f"UPDATE LeakageDB.leak.bu_prefix_map SET bu_prefix = 'NN_' WHERE location_norm = '{u['name'].upper()}';"
                      " The next run fixes all its lines.")
    for b in r["bad_prefixes"]:
        action.append(f"Prefix looks wrong (expected digits + '_', e.g. 10_): {b}. Correct it in leak.bu_prefix_map.")

    for col, label in DQ_LABELS.items():
        n = r["dq"].get(col, 0)
        if n:
            review.append(f"{n:,} {label}.")
    rows, existing = r["rows"] or 0, r["existing"] or 0
    if existing and rows < existing:
        review.append(f"The export has fewer rows than the previous run ({rows:,} vs {existing:,}). "
                      "Records may have been deleted in the leakage system.")
    if rows == 0 and r["date_to"].day != 1:
        review.append("The export returned 0 rows for this month.")
    if r["forced"]:
        review.append("Run with --force: the safety guard was skipped.")
    empty_bus = [bu for bu, n in (r.get("bu_rows") or {}).items() if n == 0]
    if empty_bus and r["date_to"].day != 1:
        review.append(f"No lines this month for: {', '.join(empty_bus)}. Check the account still has access to "
                      "these business units in Leakage Tracking.")

    if r["new_reasons"]:
        info.append(f"{len(r['new_reasons'])} new leakage reason(s) added: {', '.join(r['new_reasons'])}. "
                    "Fill reason_group in leak.leakage_reason if you group reasons.")
    if r["keys_updated"]:
        info.append(f"Episode keys were set or corrected on {r['keys_updated']:,} earlier lines "
                    "(a BU prefix was added or changed).")
    return action, review, info


def report_content(r: dict) -> dict:
    """
    Decide everything the card says.

    Input:
        r           the run report built by load_to_sql.main().
    Process:
        1. Headline and level: OK (good) / OK - please review (warning) / OK - ACTION NEEDED,
           STOPPED, FAILED (attention).
        2. Summary pairs: window, rows (before -> now), new reasons / BUs, duration, machine.
        3. Sections: What happened + What to do (failures), Action needed / Please review /
           For information (successful runs, from classify).
        4. Step timings.
    Output:
        dict with tag, level, headline, subject, summary, sections, steps, has_warnings.
    Validation:
        Values not known yet (e.g. rows when sign-in failed) are shown as "-".
    """
    dash = lambda v: "-" if v is None else (f"{v:,}" if isinstance(v, int) else str(v))
    status = r["status"]
    action, review, info = classify(r) if status == "ok" else ([], [], [])

    if status == "ok":
        tag = "OK - ACTION NEEDED" if action else ("OK - please review" if (review or info) else "OK")
        level = "attention" if action else ("warning" if (review or info) else "good")
        headline = ("Loaded successfully, but something needs action." if action else
                    "Loaded successfully. A few points to review." if (review or info) else
                    "Loaded successfully. Nothing needs attention.")
    elif status == "stopped":
        tag, level, headline = "STOPPED (safety guard)", "attention", "Stopped by the safety guard. The data in SQL was not changed."
    else:
        tag, level = "FAILED", "attention"
        headline = f"Failed at step '{r['failed_step'] or 'start'}'. The data in SQL was not changed."

    rows = r["rows"]
    subject = f"[Leakage job] {tag} - {r['date_to']:%d %b %Y}" + (f" - {rows:,} rows" if status == "ok" and rows is not None else "")

    change = ""
    if rows is not None and r["existing"] is not None:
        d = rows - r["existing"]
        change = f" ({'+' if d >= 0 else ''}{d:,} vs previous run)"
    summary = [("Status", tag), ("Run id", dash(r["run_id"])),
               ("Month window", f"{r['date_from']} -> {r['date_to']}"), ("Rows loaded", dash(rows) + change)]
    if r.get("bu_rows"):
        summary.append(("By business unit", " · ".join(f"{k} {v:,}" for k, v in r["bu_rows"].items())
                        + (f" ({r['shared_lines']:,} shared)" if r.get("shared_lines") else "")))
    if status == "ok":
        summary += [("New reasons", dash(len(r["new_reasons"]))), ("New BUs", dash(len(r["new_bus"]))),
                    ("BUs without prefix", dash(len(r["unmapped"]))),
                    ("Lines without Location", dash(r["dq"].get("dq_missing_location")))]
    summary += [("Duration", f"{r['total_sec']} s"), ("Machine", r["host"])]

    sections = []
    if status != "ok":
        advice = FAIL_ADVICE.get(r["failed_step"], SQL_ADVICE if r["failed_step"] else "Check logs\\leakage_job.log.")
        sections.append(("What happened", "attention", [r["message"] or "-"]))
        sections.append(("What to do", "default", [advice, "The next scheduled run tries again automatically."]))
    sections += [(t, lvl, items) for t, lvl, items in (("Action needed", "attention", action),
                                                       ("Please review", "warning", review),
                                                       ("For information", "accent", info)) if items]
    steps = [f"{s['step_no']}. {s['step_name']:<8} {s['status']:<8} {s['duration_sec']:>7}s"
             + (f"  {s['rows_count']:,}" if s.get("rows_count") is not None else "") for s in r["steps"]]
    return {"tag": tag, "level": level, "headline": headline, "subject": subject, "summary": summary,
            "sections": sections, "steps": steps, "has_warnings": bool(action or review or info)}


# ---------------------------------------------------------------- Teams group chat
def build_card(c: dict) -> dict:
    """
    Turn the report content into a Teams Adaptive Card message.

    Input:
        c           output of report_content().
    Process:
        Coloured headline (green / amber / red), summary as a fact list, one block per section,
        step timings at the bottom in small text.
    Output:
        The JSON body the Teams Workflows webhook expects ("message" with one Adaptive Card).
    Validation:
        Adaptive Card 1.4, which Teams chats render; long text wraps.
    """
    colour = {"good": "Good", "warning": "Warning", "attention": "Attention"}[c["level"]]
    body = [
        {"type": "Container", "style": c["level"], "bleed": True, "items": [
            {"type": "TextBlock", "text": f"Leakage job · {c['tag']}", "weight": "Bolder", "size": "Medium",
             "color": colour, "wrap": True},
            {"type": "TextBlock", "text": c["headline"], "wrap": True, "spacing": "Small"}]},
        {"type": "FactSet", "facts": [{"title": k, "value": str(v)} for k, v in c["summary"]]},
    ]
    sec_colour = {"attention": "Attention", "warning": "Warning", "accent": "Accent", "default": "Default"}
    for title, lvl, items in c["sections"]:
        body.append({"type": "TextBlock", "text": title, "weight": "Bolder", "color": sec_colour[lvl],
                     "spacing": "Medium", "wrap": True})
        body += [{"type": "TextBlock", "text": f"• {i}", "wrap": True, "spacing": "Small"} for i in items]
    if c["steps"]:
        body.append({"type": "TextBlock", "text": "Steps", "weight": "Bolder", "isSubtle": True, "spacing": "Medium"})
        body.append({"type": "TextBlock", "text": "\n\n".join(c["steps"]), "fontType": "Monospace", "size": "Small",
                     "isSubtle": True, "wrap": True, "spacing": "Small"})
    body.append({"type": "TextBlock", "text": FOOTER, "size": "Small", "isSubtle": True, "wrap": True, "spacing": "Medium"})
    card = {"$schema": "http://adaptivecards.io/schemas/adaptive-card.json", "type": "AdaptiveCard",
            "version": "1.4", "msteams": {"width": "Full"}, "body": body}
    return {"type": "message",
            "attachments": [{"contentType": "application/vnd.microsoft.card.adaptive", "contentUrl": None, "content": card}]}


def send_teams(c: dict) -> bool:
    """
    Post the report card to the Teams group chat.

    Input:
        c           output of report_content(); TEAMS_WEBHOOK_URL in .env.
    Process:
        POST the Adaptive Card (build_card) to the Workflows webhook URL.
    Output:
        True if Teams accepted it (HTTP 200 / 202), False otherwise.
    Validation:
        - Empty TEAMS_WEBHOOK_URL -> warning, nothing posted (the run is still in leak.run_log).
        - Network error or another answer -> warning in the log; never stops the job.
        - The URL is never written to the log (it works like a password).
    """
    url = os.getenv("TEAMS_WEBHOOK_URL", "").strip().strip("'\"")
    if not url:
        log.warning("Teams report not sent: TEAMS_WEBHOOK_URL is empty in .env")
        return False
    try:
        resp = requests.post(url, json=build_card(c), timeout=30)
        if resp.status_code in (200, 202):
            log.info(f"Teams report posted: {c['tag']}")
            return True
        log.warning(f"Teams report not accepted ({resp.status_code}): {resp.text[:200]}")
    except Exception as e:
        log.warning(f"Teams report could not be posted: {type(e).__name__}")
    return False


# ---------------------------------------------------------------- entry point
def send_run_report(r: dict) -> bool:
    """
    Post the run report to Teams, following ALERT_ON_SUCCESS.

    Input:
        r           the run report built by load_to_sql.main().
    Process:
        failed / stopped, or ok with warnings -> always post;
        ok with nothing to report             -> post only if ALERT_ON_SUCCESS=1 (default).
    Output:
        True if the run had warnings (saved as leak.run_log.has_warnings), else False.
    Validation:
        Never raises: a reporting problem must not hide the real run result.
    """
    try:
        c = report_content(r)
    except Exception as e:
        log.warning(f"Could not build the run report: {e}")
        return False
    log.info(f"Report: {c['subject']}")
    if r["status"] == "ok" and not c["has_warnings"] and os.getenv("ALERT_ON_SUCCESS", "1") != "1":
        return c["has_warnings"]
    send_teams(c)
    return c["has_warnings"]
