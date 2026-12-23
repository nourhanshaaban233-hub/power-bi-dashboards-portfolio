<#
  Registers the daily Windows scheduled task for the leakage load.

  Input:
      -RunAs     Windows account that runs the job (a service account is best, e.g. DOMAIN\svc_leakage).
                 Its password is asked for securely by Windows; it is never stored in this script.
      -At        time of day, default 08:00 (server local time - check the server time zone).
  Process:
      Creates task "Leakage\Leakage Daily Load" that runs run_leakage_job.bat every day,
      whether anyone is logged on or not, with a 2-hour time limit and one retry after 15 minutes.
  Output:
      The task, visible in Task Scheduler under the "Leakage" folder.
  Validation:
      - Stops if run_leakage_job.bat is not in the same folder as this script.
      - Run from an elevated PowerShell (Run as administrator).

  Usage (in this folder, PowerShell as administrator):
      powershell -ExecutionPolicy Bypass -File .\register_task.ps1 -RunAs "DOMAIN\svc_leakage"
#>
param(
    [Parameter(Mandatory = $true)][string]$RunAs,
    [string]$At = "08:00"
)

$folder = Split-Path -Parent $MyInvocation.MyCommand.Path
$bat = Join-Path $folder "run_leakage_job.bat"
if (-not (Test-Path $bat)) { throw "run_leakage_job.bat not found in $folder" }

$cred = Get-Credential -UserName $RunAs -Message "Password of the account that will run the leakage job"

$action   = New-ScheduledTaskAction -Execute $bat -WorkingDirectory $folder
$trigger  = New-ScheduledTaskTrigger -Daily -At $At
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable `
                -ExecutionTimeLimit (New-TimeSpan -Hours 2) `
                -RestartCount 1 -RestartInterval (New-TimeSpan -Minutes 15) `
                -MultipleInstances IgnoreNew

Register-ScheduledTask -TaskPath "\Leakage\" -TaskName "Leakage Daily Load" `
    -Action $action -Trigger $trigger -Settings $settings `
    -User $cred.UserName -Password $cred.GetNetworkCredential().Password `
    -RunLevel Limited -Description "Exports month-to-date service leakage and loads it into LeakageDB. See README.md" `
    -Force | Out-Null

Write-Host "Task registered: \Leakage\Leakage Daily Load, daily at $At, runs as $RunAs"
Get-ScheduledTask -TaskPath "\Leakage\" -TaskName "Leakage Daily Load" | Get-ScheduledTaskInfo | Select-Object NextRunTime
