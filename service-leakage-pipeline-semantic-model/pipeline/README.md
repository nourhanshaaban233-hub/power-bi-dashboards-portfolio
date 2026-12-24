# 🐍 The Daily Python Job

This is the code that loads the service leakage data every morning. It signs in to the tracking system, downloads the month so far, checks it, saves it in SQL Server and posts a report to Teams.

- **Problem:** Someone had to open the tracking system and export the Excel file by hand.
- **What I did:** Built a job that runs by itself, refuses bad data and explains every problem in plain words.
- **Result:** Fresh data every day, no duplicate rows, and good data is never replaced by an empty file.

**[Main script](load_to_sql.py)** · **[Technical guide](../TECHNICAL.md)** · **[Database tables](schema.sql)** · **[Try it with made-up data](#try-it-on-your-computer)**

*Python, pandas, SQL Server, Teams, Windows Task Scheduler*

> **Work project.** The logic is the real job. Company names, business units, codes and system addresses were changed. The demo server and its data were made for this public version. No patient data is included.

---

## What happens in one run

```mermaid
flowchart LR
    A[Sign in] --> B[Export each<br/>business unit]
    B -->|server error| B
    B --> C[Keep 11 columns<br/>no patient names]
    C --> D{Enough rows?}
    D -->|no| S[Stop<br/>data unchanged]
    D -->|yes| E[Replace the month<br/>reasons · units · keys]
    E --> F[Count missing values]
    F --> G[Save everything<br/>together]
    G --> T[Report in Teams]
    S --> T
    classDef a fill:#D7F2EE,stroke:#0A7D70,color:#053B35
    classDef b fill:#E4E1FA,stroke:#5A48C2,color:#2A1F72
    classDef c fill:#FCE3DA,stroke:#E07A5F,color:#6B2A17
    classDef d fill:#FDF1D2,stroke:#C98A0B,color:#5C3E00
    class A,B,C a
    class E,F,G b
    class S c
    class D,T d
```

## What it protects against

| Risk | What the job does |
|---|---|
| The tracking system answers with an error | Waits and tries again, up to 4 times |
| The export is empty or much too small | Stops and changes nothing |
| Something fails halfway | Undoes the whole run, so the old data stays |
| The job runs twice | Replaces the month, so there are no duplicate rows |
| A new business unit or reason appears | Adds it by itself, and asks in Teams if it needs a code |
| The export contains patient names and phones | Cuts the file to 11 columns at once and deletes it after reading |
| A column is renamed | Stops and lists the column names it found |
| The source adds a new status | Loads it, and warns in the log that a rule is missing |

## Files

| File | What it does |
|---|---|
| [`load_to_sql.py`](load_to_sql.py) | The daily job, from export to report |
| [`export_leakage.py`](export_leakage.py) | Signs in with an encrypted password and downloads the export |
| [`columns.py`](columns.py) | Finds and keeps the 11 needed columns |
| [`notify.py`](notify.py) | Writes the Teams report and says what to do next |
| [`job_log.py`](job_log.py) | Log files and the time of each step |
| [`settings.py`](settings.py) | Reads settings and the password from `.env` |
| [`schema.sql`](schema.sql) · [`drop_all.sql`](drop_all.sql) | Create or remove the 4 tables |
| [`run_leakage_job.bat`](run_leakage_job.bat) · [`register_task.ps1`](register_task.ps1) | Run it every day at 08:00 |
| [`demo_server.py`](demo_server.py) | A pretend tracking system with made-up data |
| [`preview_report.py`](preview_report.py) | Sends a sample report card |
| [`test_queries.sql`](test_queries.sql) | Checks the tables after a run: keys, reasons, copies, speed |

## Try it on your computer

You need Windows, Python 3.10 or newer, SQL Server LocalDB and the Microsoft ODBC driver 17 or 18.

**1. Install and create the tables**

```powershell
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
copy .env.example .env
sqlcmd -S "(localdb)\MSSQLLocalDB" -E -i schema.sql
```

**2. Start the pretend tracking system and leave it open**

```powershell
.venv\Scripts\python.exe demo_server.py
```

**3. Run the job in a second window**

```powershell
.venv\Scripts\python.exe load_to_sql.py
```

The report card appears in the first window. It asks for the code of a new unit called `LAKE`, which is there on purpose.

**See the safety checks work:** restart the demo server with `--fail-once` to see a retry, or with `--empty` to see the job refuse an empty file.

## Tested with made-up data

| Test | Result |
|---|---|
| Normal run | 3,358 rows loaded in 5 seconds |
| Run again after a server error | Tried again after 30 seconds, still 3,358 rows |
| Empty export | Stopped, data unchanged |
| Load a past month | 4,380 rows added, current month unchanged |
| Code added for the new unit | All its older rows were corrected |
| Wrong password | Failed with a clear message, data unchanged |

---

[← Back to the Service Leakage project](../README.md) · **Nourhan Aly El-Deweek**
