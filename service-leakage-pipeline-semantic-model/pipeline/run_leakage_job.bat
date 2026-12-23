@echo off
REM ---------------------------------------------------------------------------
REM  Leakage daily load - launcher used by Windows Task Scheduler.
REM
REM  Input:   nothing (all settings come from .env next to this file)
REM  Process: go to this folder, run load_to_sql.py with the project's Python (.venv),
REM           append everything printed on screen to logs\task_console.log
REM  Output:  exit code 0 = ok, 1 = failed / stopped (Task Scheduler shows it as "Last Run Result")
REM  Validation: stops with code 2 if the .venv Python is missing (install step not done)
REM ---------------------------------------------------------------------------
cd /d "%~dp0"

if not exist ".venv\Scripts\python.exe" (
    echo %date% %time% .venv not found in %~dp0 - run the install step first >> "logs\task_console.log"
    exit /b 2
)

if not exist "logs" mkdir "logs"
".venv\Scripts\python.exe" load_to_sql.py %* >> "logs\task_console.log" 2>&1
exit /b %ERRORLEVEL%
