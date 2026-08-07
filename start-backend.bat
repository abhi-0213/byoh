@echo off
setlocal enabledelayedexpansion

echo.
echo ========================================
echo   BYOH Backend Setup (Windows)
echo ========================================
echo.

cd /d "%~dp0backend"

REM --- Find Python ---
set PYTHON=
where python >nul 2>&1
if %ERRORLEVEL%==0 (
  for /f "delims=" %%i in ('where python') do (
    echo %%i | findstr /i "WindowsApps" >nul
    if !ERRORLEVEL! neq 0 set PYTHON=python
  )
)

if not defined PYTHON (
  if exist "%LOCALAPPDATA%\Programs\Python\Python312\python.exe" (
    set PYTHON=%LOCALAPPDATA%\Programs\Python\Python312\python.exe
  ) else if exist "%LOCALAPPDATA%\Programs\Python\Python313\python.exe" (
    set PYTHON=%LOCALAPPDATA%\Programs\Python\Python313\python.exe
  )
)

if not defined PYTHON (
  echo [ERROR] Python is not installed.
  echo.
  echo Install Python 3.12+ from: https://www.python.org/downloads/
  echo IMPORTANT: Check "Add python.exe to PATH" during install.
  echo.
  echo Or run in PowerShell:
  echo   winget install Python.Python.3.12
  echo.
  pause
  exit /b 1
)

echo Using Python: %PYTHON%
%PYTHON% --version
echo.

REM --- Virtual environment ---
if not exist "venv\Scripts\python.exe" (
  echo Creating virtual environment...
  %PYTHON% -m venv venv
  if %ERRORLEVEL% neq 0 (
    echo [ERROR] Failed to create venv.
    pause
    exit /b 1
  )
)

echo Installing dependencies...
venv\Scripts\python.exe -m pip install --upgrade pip -q
venv\Scripts\python.exe -m pip install -r requirements.txt -q
if %ERRORLEVEL% neq 0 (
  echo [ERROR] Failed to install dependencies.
  pause
  exit /b 1
)

echo.
echo Dependencies installed.
echo.

REM --- Seed data ---
echo Seeding database (categories + vendors)...
venv\Scripts\python.exe scripts\seed.py
echo.

echo ========================================
echo   Starting BYOH API on port 8000
echo   Docs: http://localhost:8000/docs
echo ========================================
echo.
echo NOTE: Using SQLite by default (see backend/.env). Ollama optional for live AI.
echo.

REM --- Preload Ollama model (background) so first AI request is fast ---
where ollama >nul 2>&1
if %ERRORLEVEL%==0 (
  echo Preloading Ollama model qwen2.5:1.5b in background...
  start "Ollama Warmup" /MIN cmd /c "ollama run qwen2.5:1.5b OK --keepalive 30m >nul 2>&1"
) else (
  echo [INFO] Ollama not in PATH — skip model preload. Install from https://ollama.com
)

echo Press Ctrl+C to stop.
echo.

venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

pause
