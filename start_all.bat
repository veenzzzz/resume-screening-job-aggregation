@echo off
REM Change to the script's directory to ensure paths work correctly
cd /d "%~dp0"

echo ========================================
echo Resume Screening System - Startup
echo ========================================
echo.
echo This will start both the API server and frontend.
echo Make sure you have installed all dependencies first!
echo.
echo Press any key to continue or Ctrl+C to cancel...
pause >nul

echo.
echo Starting API Server in a new window...
start "Resume Screening API Server" cmd /k "cd /d %~dp0 && start_api_server.bat"

echo Waiting 5 seconds for API server to start...
timeout /t 5 /nobreak >nul

echo.
echo Starting Frontend in a new window...
start "Resume Screening Frontend" cmd /k "cd /d %~dp0 && start_frontend.bat"

echo.
echo ========================================
echo Both servers are starting!
echo ========================================
echo API Server: http://localhost:8002
echo Frontend: http://localhost:5173
echo.
echo Check the API health at: http://localhost:8002/api/health
echo.
pause


