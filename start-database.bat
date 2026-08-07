@echo off
echo.
echo ========================================
echo   BYOH PostgreSQL (Docker)
echo ========================================
echo.
docker compose up postgres -d
if %ERRORLEVEL% neq 0 (
  echo.
  echo [ERROR] Docker is not running.
  echo Start Docker Desktop, then run this script again.
  echo.
  echo OR install PostgreSQL manually from:
  echo https://www.postgresql.org/download/windows/
  echo.
  pause
  exit /b 1
)
echo.
echo PostgreSQL is running on localhost:5432
echo Database: byoh_db  User: byoh  Password: byoh_secret
echo.
pause
