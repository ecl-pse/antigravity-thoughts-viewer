@echo off
cd /d "%~dp0"
where pythonw >nul 2>nul
if %errorlevel%==0 (
    start "" pythonw "%~dp0app.py" --minimal %*
) else (
    start "" python "%~dp0app.py" --minimal %*
)
