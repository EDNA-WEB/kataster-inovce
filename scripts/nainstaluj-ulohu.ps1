# Jednorazovo: vytvorí v Plánovači úloh denné spúšťanie o 21:07 (kontrola beží ~10 h, do rána).
# Ak je počítač o 21:07 vypnutý, úloha sa spustí hneď po najbližšom zapnutí.
$script = Join-Path $PSScriptRoot 'aktualizuj.ps1'
$action  = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$script`""
$trigger = New-ScheduledTaskTrigger -Daily -At 9:07pm
$set     = New-ScheduledTaskSettingsSet -StartWhenAvailable -RunOnlyIfNetworkAvailable -ExecutionTimeLimit (New-TimeSpan -Hours 12) -DontStopIfGoingOnBatteries -AllowStartIfOnBatteries -WakeToRun
Register-ScheduledTask -TaskName 'Kataster Inovce - nocna aktualizacia' -Action $action -Trigger $trigger -Settings $set -Force | Out-Null
Write-Host 'Hotovo: uloha "Kataster Inovce - nocna aktualizacia" sa spusti kazdy den o 21:07 a pobezi pomaly cca 10 hodin.'
