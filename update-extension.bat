@echo off
cd /d "%~dp0"
echo ============================================
echo   Super Mark - GitHub Auto Updater
echo ============================================
echo.
echo [1/3] Pulling latest changes from GitHub...
git pull origin main
if %errorlevel% neq 0 (
    echo Failed to pull from GitHub. Make sure Git is installed and internet is connected.
    pause
    exit /b 1
)
echo.
echo [2/3] Checking dependencies...
call npm install
echo.
echo [3/3] Building extension...
call npm run build
if %errorlevel% neq 0 (
    echo Build failed!
    pause
    exit /b 1
)
echo.
echo Update complete! Now reload Super Mark in chrome://extensions
pause
