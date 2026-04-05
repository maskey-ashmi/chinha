#!/bin/bash

# Chinha-Verify - Setup Script
# This script automates initial project setup

echo "🚀 Chinha-Verify Setup Script"
echo "=============================="
echo ""

# Check Node.js
echo "✓ Checking Node.js..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 16+"
    exit 1
fi
echo "✓ Node.js $(node --version) is installed"

# Check npm
echo "✓ Checking npm..."
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed"
    exit 1
fi
echo "✓ npm $(npm --version) is installed"

# Check Expo CLI
echo "✓ Checking Expo CLI..."
if ! command -v expo &> /dev/null; then
    echo "⚠️  Expo CLI not found. Installing globally..."
    npm install -g expo-cli
fi
echo "✓ Expo CLI is available"

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
npm install

# Create .env file if it doesn't exist
echo ""
echo "🔑 Setting up environment..."
if [ ! -f ".env" ]; then
    echo "⚠️  .env file not found. Creating from template..."
    cp .env.example .env
    echo "✓ .env created - Please edit with your API keys"
else
    echo "✓ .env file already exists"
fi

# Verification
echo ""
echo "✅ Setup Complete!"
echo ""
echo "Next steps:"
echo "1. Edit .env with your Firebase and Gemini API keys"
echo "2. Create Firestore collections and sample data (see SETUP.md)"
echo "3. Run: npm start"
echo "4. Scan QR code with Expo Go app"
echo ""
echo "For detailed instructions, see SETUP.md"
