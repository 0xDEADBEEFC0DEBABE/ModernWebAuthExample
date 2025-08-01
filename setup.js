#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

/**
 * Complete Environment Setup Script
 * Sets up the entire authentication demo project
 */

const BACKEND_DIR = path.join(__dirname, 'backend');
const FRONTEND_DIR = path.join(__dirname, 'frontend');
const BACKEND_ENV_PATH = path.join(BACKEND_DIR, '.env');
const FRONTEND_ENV_PATH = path.join(FRONTEND_DIR, '.env.local');

function printHeader() {
  console.log('\n🚀 Authentication Demo - Complete Setup\n');
  console.log('=====================================');
  console.log('This script will set up your entire development environment\n');
}

function checkNodeVersion() {
  try {
    const version = process.version;
    const majorVersion = parseInt(version.slice(1).split('.')[0]);
    
    if (majorVersion < 16) {
      console.error('❌ Node.js version 16 or higher is required');
      console.error(`   Current version: ${version}`);
      console.error('   Please upgrade Node.js: https://nodejs.org/');
      process.exit(1);
    }
    
    console.log(`✅ Node.js version: ${version}`);
  } catch (error) {
    console.error('❌ Could not check Node.js version');
    process.exit(1);
  }
}

function installDependencies() {
  console.log('\n📦 Installing Dependencies...\n');
  
  // Install backend dependencies
  console.log('Installing backend dependencies...');
  try {
    execSync('npm install', { cwd: BACKEND_DIR, stdio: 'inherit' });
    console.log('✅ Backend dependencies installed');
  } catch (error) {
    console.error('❌ Failed to install backend dependencies');
    process.exit(1);
  }
  
  // Install frontend dependencies
  console.log('\nInstalling frontend dependencies...');
  try {
    execSync('npm install', { cwd: FRONTEND_DIR, stdio: 'inherit' });
    console.log('✅ Frontend dependencies installed');
  } catch (error) {
    console.error('❌ Failed to install frontend dependencies');
    process.exit(1);
  }
}

function createEnvironmentFiles(ngrokUrl = null) {
  console.log('\n⚙️  Creating Environment Files...\n');
  
  // Backend .env
  const backendEnv = ngrokUrl ? 
    `# Ngrok configuration - auto-generated
RP_ID=${ngrokUrl.replace('https://', '').replace('http://', '')}
FRONTEND_URL=${ngrokUrl.startsWith('http') ? ngrokUrl : `https://${ngrokUrl}`}

# Other configurations
PORT=3001
SESSION_SECRET=auth-demo-session-secret-${Math.random().toString(36).substring(2, 15)}
JWT_SECRET=auth-demo-jwt-secret-${Math.random().toString(36).substring(2, 15)}

# OAuth2 SSO Configuration (Optional - for real SSO authentication)
# Google OAuth - Get from: https://console.cloud.google.com/
# GOOGLE_CLIENT_ID=your-google-client-id
# GOOGLE_CLIENT_SECRET=your-google-client-secret

# GitHub OAuth - Get from: https://github.com/settings/developers
# GITHUB_CLIENT_ID=your-github-client-id
# GITHUB_CLIENT_SECRET=your-github-client-secret

# Microsoft OAuth - Get from: https://portal.azure.com/
# MICROSOFT_CLIENT_ID=your-microsoft-client-id
# MICROSOFT_CLIENT_SECRET=your-microsoft-client-secret

# Facebook OAuth - Get from: https://developers.facebook.com/
# FACEBOOK_APP_ID=your-facebook-app-id
# FACEBOOK_APP_SECRET=your-facebook-app-secret
` : 
    `# Local development configuration
RP_ID=localhost
FRONTEND_URL=http://localhost:3000

# Other configurations
PORT=3001
SESSION_SECRET=auth-demo-session-secret-${Math.random().toString(36).substring(2, 15)}
JWT_SECRET=auth-demo-jwt-secret-${Math.random().toString(36).substring(2, 15)}

# OAuth2 SSO Configuration (Optional - for real SSO authentication)
# Google OAuth - Get from: https://console.cloud.google.com/
# GOOGLE_CLIENT_ID=your-google-client-id
# GOOGLE_CLIENT_SECRET=your-google-client-secret

# GitHub OAuth - Get from: https://github.com/settings/developers
# GITHUB_CLIENT_ID=your-github-client-id
# GITHUB_CLIENT_SECRET=your-github-client-secret

# Microsoft OAuth - Get from: https://portal.azure.com/
# MICROSOFT_CLIENT_ID=your-microsoft-client-id
# MICROSOFT_CLIENT_SECRET=your-microsoft-client-secret

# Facebook OAuth - Get from: https://developers.facebook.com/
# FACEBOOK_APP_ID=your-facebook-app-id
# FACEBOOK_APP_SECRET=your-facebook-app-secret
`;

  fs.writeFileSync(BACKEND_ENV_PATH, backendEnv);
  console.log('✅ Created backend/.env');
  
  // Frontend .env.local
  const frontendEnv = ngrokUrl ?
    `# Use same domain, proxy to backend through Next.js
# Auto-generated for ngrok setup
NEXT_PUBLIC_API_URL=${ngrokUrl.startsWith('http') ? ngrokUrl : `https://${ngrokUrl}`}
` :
    `# Use same domain, proxy to backend through Next.js
# Leave empty to let frontend auto-detect and use same domain's /api path
`;

  fs.writeFileSync(FRONTEND_ENV_PATH, frontendEnv);
  console.log('✅ Created frontend/.env.local');
}

function createStartupScripts() {
  console.log('\n📝 Creating Startup Scripts...\n');
  
  // Windows start script
  const windowsScript = `@echo off
title Auth Demo - Development Servers

echo Starting Authentication Demo...
echo ================================
echo.

echo Starting backend server...
start "Backend Server" cmd /k "cd backend && npm start"

timeout /t 3 /nobreak >nul

echo Starting frontend server...  
start "Frontend Server" cmd /k "cd frontend && npm run dev"

echo.
echo ================================
echo   Servers are starting up...
echo ================================
echo.
echo Backend:  http://localhost:3001
echo Frontend: http://localhost:3000
echo.
echo Both servers will open in separate windows.
echo Close this window when done.
echo.
pause
`;
  
  fs.writeFileSync(path.join(__dirname, 'start-dev.bat'), windowsScript);
  console.log('✅ Created start-dev.bat (Windows)');
  
  // Unix start script
  const unixScript = `#!/bin/bash

echo "Starting Authentication Demo..."
echo "================================"
echo ""

echo "Starting backend server..."
cd backend && npm start &
BACKEND_PID=$!

sleep 3

echo "Starting frontend server..."
cd ../frontend && npm run dev &
FRONTEND_PID=$!

echo ""
echo "================================"
echo "   Servers are running!"
echo "================================"
echo ""
echo "Backend:  http://localhost:3001"
echo "Frontend: http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop both servers"
echo ""

# Handle shutdown
trap "echo 'Stopping servers...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT

wait
`;
  
  fs.writeFileSync(path.join(__dirname, 'start-dev.sh'), unixScript);
  execSync(`chmod +x "${path.join(__dirname, 'start-dev.sh')}"`);
  console.log('✅ Created start-dev.sh (Linux/macOS)');
}

function printCompletionMessage(ngrokUrl = null) {
  console.log('\n🎉 Setup Complete!\n');
  console.log('=====================================');
  
  if (ngrokUrl) {
    console.log(`✅ Configured for ngrok: ${ngrokUrl}`);
    console.log('✅ Cross-device testing ready');
  } else {
    console.log('✅ Configured for local development');
  }
  
  console.log('✅ All dependencies installed');
  console.log('✅ Environment files created');
  console.log('✅ Startup scripts created');
  
  console.log('\n📚 Next Steps:\n');
  
  if (process.platform === 'win32') {
    console.log('1. Run: start-dev.bat');
  } else {
    console.log('1. Run: ./start-dev.sh');
  }
  
  console.log('2. Open your browser to:');
  console.log(`   ${ngrokUrl || 'http://localhost:3000'}`);
  
  if (!ngrokUrl) {
    console.log('\n🌐 For Cross-Device Testing:\n');
    console.log('1. Install ngrok: https://ngrok.com/');
    console.log('2. Run: ngrok http 3000');
    console.log('3. Re-run setup with your ngrok URL:');
    console.log('   node setup.js https://your-url.ngrok-free.app');
  }
  
  console.log('\n📖 Documentation: README.md');
  console.log('🛠️  Configuration: backend/.env and frontend/.env.local');
}

function main() {
  const args = process.argv.slice(2);
  let ngrokUrl = null;
  
  printHeader();
  
  // Parse arguments
  if (args.length > 0) {
    ngrokUrl = args[0];
    
    // Validate ngrok URL
    if (!ngrokUrl.includes('ngrok') && !ngrokUrl.includes('localhost')) {
      console.error('❌ Invalid URL format');
      console.error('   Expected: https://abc123.ngrok-free.app or localhost');
      process.exit(1);
    }
    
    console.log(`🌐 Setting up for: ${ngrokUrl}`);
  } else {
    console.log('🏠 Setting up for local development');
    console.log('   (Pass ngrok URL as argument for cross-device setup)');
  }
  
  checkNodeVersion();
  installDependencies();
  createEnvironmentFiles(ngrokUrl);
  createStartupScripts();
  printCompletionMessage(ngrokUrl);
}

main();