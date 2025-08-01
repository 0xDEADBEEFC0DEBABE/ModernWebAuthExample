@echo off
title Environment Configuration Sync

echo =====================================
echo   Environment Configuration Sync
echo =====================================
echo.

if "%1"=="" (
    echo Usage: sync-env.bat ^<ngrok-url^>
    echo.
    echo Examples:
    echo   sync-env.bat https://abc123.ngrok-free.app
    echo   sync-env.bat abc123.ngrok-free.app
    echo.
    echo This will update both backend/.env and frontend/.env.local files
    pause
    exit /b 1
)

echo Syncing environment configuration...
echo Ngrok URL: %1
echo.

node sync-env.js %1

if %errorlevel% equ 0 (
    echo.
    echo ========================================
    echo   Configuration updated successfully!
    echo ========================================
    echo.
    echo Would you like to restart the servers now? [Y/N]
    set /p restart="Enter your choice: "
    
    if /i "%restart%"=="Y" (
        echo.
        echo Starting backend server...
        start "Backend Server" cmd /k "cd backend && npm start"
        
        timeout /t 3 /nobreak >nul
        
        echo Starting frontend server...
        start "Frontend Server" cmd /k "cd frontend && npm run dev"
        
        echo.
        echo Both servers are starting in separate windows...
        echo Access your app at: %1
    )
) else (
    echo.
    echo Failed to sync configuration. Please check the error above.
)

echo.
pause