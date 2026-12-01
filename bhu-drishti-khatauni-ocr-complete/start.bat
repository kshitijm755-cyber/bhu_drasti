@echo off
echo =====================================================================
echo   BHU-DRISHTI AI (Bhu-Drishti AI) - Next-Gen GeoAI Land Governance
echo   Smart India Hackathon (SIH) Pilot Prototype Launcher
echo =====================================================================
echo.
echo [1/2] Starting Python Flask Backend on http://127.0.0.1:8000 ...
start "Bhu-Drishti Backend" cmd /k "cd /d %~dp0backend & where py >nul 2>nul && py app.py || python app.py"

echo [2/2] Starting React Vite Frontend on http://localhost:5173 ...
start "Bhu-Drishti Frontend" cmd /k "cd /d %~dp0frontend & npm.cmd run dev"

timeout /t 3 /nobreak >nul
echo Opening Bhu-Drishti in browser...
start http://localhost:5173

echo.
echo Both servers started! Leave the terminal windows open while testing.
echo =====================================================================
