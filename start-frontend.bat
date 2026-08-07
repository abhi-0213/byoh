@echo off
echo.
echo ========================================
echo   BYOH Frontend
echo ========================================
echo.
cd /d "%~dp0frontend"
if not exist node_modules (
  echo Installing npm packages...
  call npm install
)
echo Starting frontend on http://localhost:3000
echo.
call npm run dev
pause
