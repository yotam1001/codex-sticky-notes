Set WshShell = CreateObject("WScript.Shell")
Set Env = WshShell.Environment("PROCESS")

AppPath = Env("CODEX_STICKY_APP")
If AppPath = "" Then
  MsgBox "Set CODEX_STICKY_APP to the patched Codex.exe path.", vbExclamation, "Codex Sticky Notes"
  WScript.Quit 1
End If

UserData = Env("CODEX_STICKY_USER_DATA")
If UserData = "" Then UserData = WshShell.ExpandEnvironmentStrings("%LOCALAPPDATA%") & "\codex-sticky-notes\user-data"

Profile = Env("CODEX_STICKY_PROFILE")
If Profile = "" Then Profile = WshShell.ExpandEnvironmentStrings("%LOCALAPPDATA%") & "\codex-sticky-notes\chromium-profile"

Env("CODEX_ELECTRON_USER_DATA_PATH") = UserData
WshShell.Run """" & AppPath & """ --user-data-dir=""" & Profile & """", 1, False
