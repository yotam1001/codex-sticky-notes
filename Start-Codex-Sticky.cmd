@echo off
setlocal

if "%CODEX_STICKY_APP%"=="" (
  echo Set CODEX_STICKY_APP to the patched Codex.exe path.
  exit /b 1
)

if "%CODEX_STICKY_USER_DATA%"=="" set "CODEX_STICKY_USER_DATA=%LOCALAPPDATA%\codex-sticky-notes\user-data"
if "%CODEX_STICKY_PROFILE%"=="" set "CODEX_STICKY_PROFILE=%LOCALAPPDATA%\codex-sticky-notes\chromium-profile"

set "CODEX_ELECTRON_USER_DATA_PATH=%CODEX_STICKY_USER_DATA%"
start "" "%CODEX_STICKY_APP%" --user-data-dir="%CODEX_STICKY_PROFILE%"
