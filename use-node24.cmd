@echo off
setlocal
set "nodeHome=%LOCALAPPDATA%\Programs\node-v24.24.0-win-x64"
if exist "%nodeHome%\node.exe" if exist "%nodeHome%\npm.cmd" (
    for /f "tokens=1 delims=;" %%D in ("%PATH%") do (
        if /i not "%%D"=="%nodeHome%" set "PATH=%nodeHome%;%PATH%"
    )
)

node --version 2>nul | "%SystemRoot%\System32\findstr.exe" /b /l /c:"v24." >nul
if errorlevel 1 (
    echo Node.js 24 was not found. Install Node.js 24 and see README.md.
    exit /b 1
)
where.exe npm.cmd >nul 2>nul
if errorlevel 1 (
    echo npm.cmd was not found. Install Node.js 24 with npm.
    exit /b 1
)

rem Keep the updated PATH in the CMD session that called this script.
endlocal & set "PATH=%PATH%"
exit /b 0
