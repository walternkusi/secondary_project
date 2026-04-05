@echo off
REM Install dependencies
echo Installing dependencies...
call npm install

REM Start backend server in background
echo Starting backend server...
start "Backend" cmd /k "npm run server"

REM Wait a moment for backend to start
timeout /t 3 /nobreak

REM Start frontend dev server
echo Starting frontend dev server...
npm run dev
