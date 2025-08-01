@echo off
title Authentication Demo - Complete Setup

echo ===============================================
echo   Authentication Demo - Complete Setup
echo ===============================================
echo.
echo This will set up your entire development environment
echo including dependencies, configuration, and startup scripts.
echo.

if "%1"=="" (
    echo Setting up for LOCAL DEVELOPMENT...
    echo.
    echo For cross-device testing ^(iPhone + PC^), run:
    echo   setup.bat https://your-ngrok-url.ngrok-free.app
    echo.
    node setup.js
) else (
    echo Setting up for CROSS-DEVICE with ngrok: %1
    echo.
    node setup.js "%1"
)

if %errorlevel% equ 0 (
    echo.
    echo ===============================================
    echo   Setup completed successfully!
    echo ===============================================
    echo.
    echo Would you like to start the development servers now? [Y/N]
    set /p startServers="Enter your choice: "
    
    if /i "%startServers%"=="Y" (
        echo.
        echo Starting development servers...
        start-dev.bat
    ) else (
        echo.
        echo To start servers later, run: start-dev.bat
        echo Access your app at: http://localhost:3000
        if not "%1"=="" echo Or at: %1
    )
) else (
    echo.
    echo Setup failed. Please check the errors above.
)

echo.
pause