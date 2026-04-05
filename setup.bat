@echo off
REM Chinha-Verify - Setup Script for Windows
REM This script automates initial project setup

echo ======================================
echo  Chinha-Verify Setup Script (Windows)
echo ======================================
echo.

REM Check Node.js
echo Checking Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo Error: Node.js is not installed. Please install Node.js 16+
    pause
    exit /b 1
)
node --version
echo [OK] Node.js is installed

REM Check npm
echo.
echo Checking npm...
npm --version >nul 2>&1
if errorlevel 1 (
    echo Error: npm is not installed
    pause
    exit /b 1
)
npm --version
echo [OK] npm is installed

REM Check Expo CLI
echo.
echo Checking Expo CLI...
expo --version >nul 2>&1
if errorlevel 1 (
    echo Warning: Expo CLI not found. Installing globally...
    call npm install -g expo-cli
)
echo [OK] Expo CLI is available

REM Install dependencies
echo.
echo Installing dependencies...
call npm install

REM Create .env file
echo.
echo Setting up environment...
if not exist ".env" (
    echo Warning: .env file not found. Creating from template...
    copy .env.example .env
    echo [Created] .env file - Please edit with your API keys
) else (
    echo [OK] .env file already exists
)

REM Verification
echo.
echo ======================================
echo  Setup Complete!
echo ======================================
echo.
echo Next steps:
echo.
echo 1. Edit .env with your Firebase and Gemini API keys
echo 2. Create Firestore collections and sample data (see SETUP.md)
echo 3. Run: npm start
echo 4. Scan QR code with Expo Go app
echo.
echo For detailed instructions, see SETUP.md
echo.
pause
