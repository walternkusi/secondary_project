@echo off
REM ========================================================
REM UMUSARE Application Startup Script for Windows
REM ========================================================

echo.
echo ╔════════════════════════════════════════════╗
echo ║  🚀 UMUSARE APPLICATION STARTUP SYSTEM 🚀  ║
echo ╚════════════════════════════════════════════╝
echo.

REM Check if node_modules exists
if not exist "node_modules" (
    echo 📦 Installing dependencies...
    echo.
    call npm install
    if errorlevel 1 (
        echo.
        echo ❌ Failed to install dependencies
        echo.
        echo Troubleshooting:
        echo - Ensure Node.js and npm are installed
        echo - Try: npm cache clean --force
        echo - Try: npm install --legacy-peer-deps
        pause
        exit /b 1
    )
    echo.
    echo ✅ Dependencies installed successfully!
    echo.
) else (
    echo ✅ Dependencies already installed
    echo.
)

echo 🔄 Starting Backend and Frontend Servers...
echo    Backend:  http://localhost:5000
echo    Frontend: http://localhost:5173
echo.
echo Press Ctrl+C to stop the servers
echo.

REM Start both servers
npm run dev:all

REM Pause at the end to see any error messages
if errorlevel 1 (
    echo.
    echo ❌ Error occurred during startup
    pause
    exit /b 1
)
