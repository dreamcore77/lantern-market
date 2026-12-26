@echo off
setlocal
set "GAME=%~dp0desktop\build\Lantern Market\Lantern Market.exe"
if exist "%GAME%" (
    start "" "%GAME%"
    exit /b
)
echo Build the desktop game with desktop\build.ps1 first. See desktop\README.md.
pause
