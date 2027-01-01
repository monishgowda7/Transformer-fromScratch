@echo off
setlocal EnableExtensions DisableDelayedExpansion
title Transformer Lab - Owner setup
pushd "%~dp0"
if errorlevel 1 goto missing
if not exist "launch.py" goto missing
echo Set or change the owner password for this Windows account.
echo Changes require the current password. Your model stays unchanged.
echo What you type will stay hidden.
py -3 -c "import sys;sys.exit(sys.version_info < (3,8))" >nul 2>&1
if not errorlevel 1 (
    py -3 "launch.py" --setup-owner
    goto done
)
python -c "import sys;sys.exit(sys.version_info < (3,8))" >nul 2>&1
if errorlevel 1 goto missing
python "launch.py" --setup-owner
goto done
:missing
echo Extract the full project and check that Python 3.8 or later is installed.
:done
pause
popd
endlocal
