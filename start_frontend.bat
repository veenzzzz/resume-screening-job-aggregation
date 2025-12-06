@echo off
REM Change to the script's directory to ensure paths work correctly
cd /d "%~dp0"

echo Starting Frontend Development Server...
echo.
echo Make sure you have:
echo 1. Node.js and npm installed
echo 2. Dependencies installed (npm install)
echo 3. API server running on port 8002 (run start_api_server.bat first)
echo.
echo Starting frontend on http://localhost:5173
echo Press Ctrl+C to stop the server
echo.

cd frontend
if not exist "node_modules" (
    echo.
    echo WARNING: node_modules not found. Installing dependencies...
    echo.
    call npm install
    echo.
)

set "VITE_API_ENDPOINT=http://localhost:8002/api/process-resumes"
npm run dev

pause


