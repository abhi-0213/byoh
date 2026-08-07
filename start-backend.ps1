# BYOH Backend startup script for Windows
$ErrorActionPreference = "Stop"
$BackendDir = Join-Path $PSScriptRoot "backend"
Set-Location $BackendDir

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  BYOH Backend Setup (Windows)" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

function Find-Python {
    $candidates = @(
        (Get-Command python -ErrorAction SilentlyContinue)?.Source,
        "$env:LOCALAPPDATA\Programs\Python\Python313\python.exe",
        "$env:LOCALAPPDATA\Programs\Python\Python312\python.exe",
        "$env:LOCALAPPDATA\Programs\Python\Python311\python.exe"
    ) | Where-Object { $_ -and (Test-Path $_) -and $_ -notmatch "WindowsApps" }

    return $candidates | Select-Object -First 1
}

$python = Find-Python

if (-not $python) {
    Write-Host "[ERROR] Python is not installed." -ForegroundColor Red
    Write-Host ""
    Write-Host "Install Python 3.12+ from: https://www.python.org/downloads/" -ForegroundColor Yellow
    Write-Host 'IMPORTANT: Check "Add python.exe to PATH" during install.' -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Or run:" -ForegroundColor Yellow
    Write-Host "  winget install Python.Python.3.12" -ForegroundColor White
    Write-Host ""
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "Using Python: $python" -ForegroundColor Green
& $python --version
Write-Host ""

$venvPython = Join-Path $BackendDir "venv\Scripts\python.exe"

if (-not (Test-Path $venvPython)) {
    Write-Host "Creating virtual environment..."
    & $python -m venv venv
}

Write-Host "Installing dependencies..."
& $venvPython -m pip install --upgrade pip -q
& $venvPython -m pip install -r requirements.txt -q

Write-Host ""
Write-Host "Seeding database..."
& $venvPython scripts\seed.py

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  Starting BYOH API on port 8000" -ForegroundColor Green
Write-Host "  Docs: http://localhost:8000/docs" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "NOTE: PostgreSQL must be running on localhost:5432" -ForegroundColor Yellow
Write-Host "      Database: byoh_db  User: byoh  Password: byoh_secret" -ForegroundColor Yellow
Write-Host ""
Write-Host "Press Ctrl+C to stop." -ForegroundColor Gray
Write-Host ""

& $venvPython -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
