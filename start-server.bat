@echo off
cd /d "%~dp0"
echo Starting To-Do List Server...
echo.
echo Your app will be available at: http://localhost:8081
echo.
echo Press Ctrl+C to stop the server
echo.
py -m http.server 8081
pause
