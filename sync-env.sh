#!/bin/bash

echo "====================================="
echo "  Environment Configuration Sync"
echo "====================================="
echo ""

if [ $# -eq 0 ]; then
    echo "Usage: ./sync-env.sh <ngrok-url>"
    echo ""
    echo "Examples:"
    echo "  ./sync-env.sh https://abc123.ngrok-free.app"
    echo "  ./sync-env.sh abc123.ngrok-free.app"
    echo ""
    echo "This will update both backend/.env and frontend/.env.local files"
    exit 1
fi

echo "Syncing environment configuration..."
echo "Ngrok URL: $1"
echo ""

node sync-env.js "$1"

if [ $? -eq 0 ]; then
    echo ""
    echo "========================================"
    echo "  Configuration updated successfully!"
    echo "========================================"
    echo ""
    echo "Would you like to restart the servers now? [y/N]"
    read -r restart
    
    if [[ $restart =~ ^[Yy]$ ]]; then
        echo ""
        echo "Starting backend server..."
        cd backend && npm start &
        BACKEND_PID=$!
        
        sleep 3
        
        echo "Starting frontend server..."
        cd ../frontend && npm run dev &
        FRONTEND_PID=$!
        
        echo ""
        echo "Both servers are starting..."
        echo "Backend PID: $BACKEND_PID"
        echo "Frontend PID: $FRONTEND_PID"
        echo "Access your app at: $1"
        echo ""
        echo "Press Ctrl+C to stop both servers"
        
        # Wait for user to stop servers
        trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT
        wait
    fi
else
    echo ""
    echo "Failed to sync configuration. Please check the error above."
    exit 1
fi