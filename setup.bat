@echo off
echo ========================================
echo YouTube Downloader Pro Setup
echo ========================================

echo.
echo Checking if pnpm is installed...
pnpm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo pnpm is not installed. Installing pnpm globally...
    npm install -g pnpm
) else (
    echo pnpm is already installed!
)

echo.
echo Installing dependencies with pnpm...
pnpm install

echo.
echo Building Docker image...
docker-compose build

echo.
echo Starting the application...
docker-compose up -d

echo.
echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Your YouTube Downloader is now running at:
echo http://localhost:3000
echo.
echo IMPORTANT: Make sure to update your username in docker-compose.yml
echo Edit the line with: C:/Users/YourUsername/Downloads
echo Replace 'YourUsername' with your actual Windows username
echo.
echo To stop the application, run:
echo docker-compose down
echo.
echo To view logs, run:
echo docker-compose logs -f
echo.
echo Downloads will be saved to your Downloads folder.
echo ========================================

pause