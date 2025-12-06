@echo off
REM Change to the script's directory to ensure paths work correctly
cd /d "%~dp0"

echo Starting Resume Screening API Server...
echo.
echo Make sure you have:
echo 1. Python installed
echo 2. Virtual environment activated (if using one)
echo 3. Dependencies installed (pip install -r requirements.txt)
echo.
echo Starting server on http://localhost:8002
echo Press Ctrl+C to stop the server
echo.

python -m uvicorn api_server:app --reload --port 8002 --host 0.0.0.0

pause
