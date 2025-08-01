#!/bin/bash

echo "==============================================="
echo "  Authentication Demo - Complete Setup"
echo "==============================================="
echo ""
echo "This will set up your entire development environment"
echo "including dependencies, configuration, and startup scripts."
echo ""

if [ $# -eq 0 ]; then
    echo "Setting up for LOCAL DEVELOPMENT..."
    echo ""
    echo "For cross-device testing (iPhone + PC), run:"
    echo "  ./setup.sh https://your-ngrok-url.ngrok-free.app"
    echo ""
    node setup.js
else
    echo "Setting up for CROSS-DEVICE with ngrok: $1"
    echo ""
    node setup.js "$1"
fi

if [ $? -eq 0 ]; then
    echo ""
    echo "==============================================="
    echo "  Setup completed successfully!"
    echo "==============================================="
    echo ""
    echo "Would you like to start the development servers now? [y/N]"
    read -r startServers
    
    if [[ $startServers =~ ^[Yy]$ ]]; then
        echo ""
        echo "Starting development servers..."
        ./start-dev.sh
    else
        echo ""
        echo "To start servers later, run: ./start-dev.sh"
        echo "Access your app at: http://localhost:3000"
        if [ ! -z "$1" ]; then
            echo "Or at: $1"
        fi
    fi
else
    echo ""
    echo "Setup failed. Please check the errors above."
    exit 1
fi