# Jednorazovo: vytvorí v Plánovači úloh denné spúšťanie o 03:17.
# Ak je počítač o 03:17 vypnutý, úloha sa spustí hneď po najbližšom zapnutí.
$script = Join-Path $PSScriptRoot 'aktualizuj.ps1'
$action  = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$script`""
$trigger = New-ScheduledTaskTrigger -Daily -At 3:17am
$set     = New-ScheduledTaskSettingsSet -StartWhenAvailable -RunOnlyIfNetworkAvailable -ExecutionTimeLimit (New-TimeSpan -Hours 1)
Register-ScheduledTask -TaskName 'Kataster Inovce - nocna aktualizacia' -Action $action -Trigger $trigger -Settings $set -Force | Out-Null
Write-Host 'Hotovo: uloha "Kataster Inovce - nocna aktualizacia" bude bezat kazdy den o 03:17.'
