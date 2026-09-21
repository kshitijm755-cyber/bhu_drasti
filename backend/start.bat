@echo off
setlocal
title Bhu-Drishti AI - All Integrated SIH Prototype
color 0A

echo ================================================================
echo   BHU-DRISHTI AI - Next-Gen GeoAI Land Governance
echo   Flask API + React/Vite + RBAC + MongoDB-ready persistence
echo ================================================================
echo.

echo [1/4] Installing/checking backend Python packages...
cd /d "%~dp0"
python -m pip install -r requirements.txt
if errorlevel 1 (
  echo [ERROR] Backend dependencies could not be installed.
  pause
  exit /b 1
)

echo [2/4] Installing/checking frontend packages...
cd /d "%~dp0..\frontend"
if not exist "node_modules" (
  npm install
  if errorlevel 1 (
    echo [ERROR] Frontend dependencies could not be installed.
    pause
    exit /b 1
  )
)

echo [3/4] Starting Flask backend on http://127.0.0.1:8000 ...
start "Bhu-Drishti Backend" cmd /k "cd /d ""%~dp0"" && python app.py"

timeout /t 2 /nobreak >nul

echo [4/4] Starting React/Vite frontend on http://localhost:5173 ...
start "Bhu-Drishti Frontend" cmd /k "cd /d ""%~dp0..\frontend"" && npm run dev"

timeout /t 5 /nobreak >nul
start "" "http://localhost:5173"

echo.
echo ================================================================
echo   Login page: http://localhost:5173
echo   Backend   : http://127.0.0.1:8000/api/health
echo   Demo password for all roles: demo123
echo ================================================================
echo.
echo Keep both terminal windows open while using the application.
pause
endlocal
