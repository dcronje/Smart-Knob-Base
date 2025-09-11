#!/bin/bash

echo "🚀 Setting up SmartKnob Web Test Application..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first:"
    echo "   https://nodejs.org/"
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18 or higher is required. Current version: $(node --version)"
    exit 1
fi

echo "✅ Node.js $(node --version) detected"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -eq 0 ]; then
    echo "✅ Dependencies installed successfully"
else
    echo "❌ Failed to install dependencies"
    exit 1
fi

# Make the script executable
chmod +x index.js

echo ""
echo "🎉 Setup complete!"
echo ""
echo "Next steps:"
echo "1. Connect your FTDI programmer to the ESP32-S3:"
echo "   - FTDI TX → ESP32-S3 GPIO 16 (RX)"
echo "   - FTDI RX → ESP32-S3 GPIO 17 (TX)"
echo "   - FTDI GND → ESP32-S3 GND"
echo ""
echo "2. Flash the ESP32-S3 firmware:"
echo "   cd .. && source ~/esp/esp-idf/export.sh && idf.py flash"
echo ""
echo "3. Find your serial port:"
echo "   npm start list-ports"
echo ""
echo "4. Test the connection:"
echo "   npm start connect /dev/cu.usbserial-XXXX"
echo ""
echo "For more information, see README.md"
