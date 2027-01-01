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

rem Store weights outside the project so extracting an update does not wipe them.
if not exist "launch.py" goto standalone
py -3 -c "import sys;sys.exit(sys.version_info < (3,8))" >nul 2>&1
if not errorlevel 1 goto python_launcher
python -c "import sys;sys.exit(sys.version_info < (3,8))" >nul 2>&1
if not errorlevel 1 goto python_direct
goto standalone

:python_launcher
py -3 "launch.py"
if errorlevel 1 goto startup_error
goto done

:python_direct
python "launch.py"
if errorlevel 1 goto startup_error
goto done

:startup_error
echo Could not open the local model store. Check the message above.
echo Open Open-Transformer.html to use separate browser storage.
pause
goto done

:standalone
rem Without Python the same UI saves the model in the browser profile.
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
