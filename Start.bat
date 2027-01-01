@echo off
setlocal EnableExtensions DisableDelayedExpansion
title Transformer Lab
echo Opening Transformer Lab...
pushd "%~dp0"
if errorlevel 1 goto missing
if not exist "Open-Transformer.html" goto missing

rem Open the project folder in VS Code or File Explorer.
set "EDITOR_EXE="
if exist "%ProgramFiles%\Microsoft VS Code\Code.exe" set "EDITOR_EXE=%ProgramFiles%\Microsoft VS Code\Code.exe"
if exist "%ProgramFiles(x86)%\Microsoft VS Code\Code.exe" set "EDITOR_EXE=%ProgramFiles(x86)%\Microsoft VS Code\Code.exe"
if exist "%LOCALAPPDATA%\Programs\Microsoft VS Code\Code.exe" set "EDITOR_EXE=%LOCALAPPDATA%\Programs\Microsoft VS Code\Code.exe"
if defined EDITOR_EXE start "" "%EDITOR_EXE%" "%CD%"
if not defined EDITOR_EXE start "" "%SystemRoot%\explorer.exe" "%CD%"

rem Open the complete translator directly. No Python, server or port is required.
set "BROWSER_EXE="
if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" set "BROWSER_EXE=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" set "BROWSER_EXE=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" set "BROWSER_EXE=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" set "BROWSER_EXE=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if exist "%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe" set "BROWSER_EXE=%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe"
if not defined BROWSER_EXE goto default_browser
start "" "%BROWSER_EXE%" "%CD%\Open-Transformer.html"
if not errorlevel 1 goto done

:default_browser
start "" "%CD%\Open-Transformer.html"
if not errorlevel 1 goto done
echo Windows could not start your browser.
echo Right-click Open-Transformer.html and choose Open with, then Chrome or Edge.
pause
exit /b 1

:missing
echo Open-Transformer.html is missing. Choose Extract All on the project ZIP.
echo Open the extracted folder and double-click Open-Transformer.html.
pause
exit /b 1

:done
popd
exit /b 0
