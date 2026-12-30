# Checks the hub every 15 minutes and posts approved aretifi videos to YouTube (publish-approved.mjs --go).
# Runs only while this laptop is on and signed in; YouTube itself makes the videos public at their time.
# Output goes to output\shorts\poster.log. Remove with: Unregister-ScheduledTask -TaskName "Aretifi poster" -Confirm:$false
$dir = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$action = New-ScheduledTaskAction -Execute "conhost.exe" -Argument "--headless cmd.exe /c node scripts\shorts\publish-approved.mjs --go > output\shorts\poster.log 2>&1" -WorkingDirectory $dir
$trigger = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) -RepetitionInterval (New-TimeSpan -Minutes 15)
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -MultipleInstances IgnoreNew -ExecutionTimeLimit (New-TimeSpan -Minutes 10)
Register-ScheduledTask -TaskName "Aretifi poster" -Action $action -Trigger $trigger -Settings $settings -Description "Posts approved aretifi videos to YouTube." -Force | Out-Null
Get-ScheduledTask -TaskName "Aretifi poster" | Get-ScheduledTaskInfo | Select-Object TaskName, NextRunTime
