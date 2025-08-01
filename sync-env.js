#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

/**
 * Sync Environment Configuration Script
 * Updates both backend and frontend .env files with the same ngrok URL
 */

const BACKEND_ENV_PATH = path.join(__dirname, 'backend', '.env');
const FRONTEND_ENV_PATH = path.join(__dirname, 'frontend', '.env.local');

function getCurrentEnvValues() {
  const envContent = fs.readFileSync(BACKEND_ENV_PATH, 'utf8');
  const values = {};
  
  envContent.split('\n').forEach(line => {
    const [key, value] = line.split('=');
    if (key && value) {
      values[key.trim()] = value.trim();
    }
  });
  
  return values;
}

function updateBackendEnv(ngrokUrl) {
  const ngrokDomain = ngrokUrl.replace('https://', '').replace('http://', '');
  
  const envContent = `# Ngrok configuration - auto-synced
RP_ID=${ngrokDomain}
FRONTEND_URL=https://${ngrokDomain}

# Other configurations
PORT=3001
SESSION_SECRET=your-session-secret-here
JWT_SECRET=your-jwt-secret-here
`;

  fs.writeFileSync(BACKEND_ENV_PATH, envContent);
  console.log(`✅ Updated backend/.env with ngrok URL: https://${ngrokDomain}`);
}

function updateFrontendEnv(ngrokUrl) {
  const envContent = `# Use same domain, proxy to backend through Next.js
# Auto-synced with backend configuration
NEXT_PUBLIC_API_URL=${ngrokUrl}
`;

  fs.writeFileSync(FRONTEND_ENV_PATH, envContent);
  console.log(`✅ Updated frontend/.env.local with API URL: ${ngrokUrl}`);
}

function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log('🔧 Environment Configuration Sync Tool\n');
    console.log('Usage:');
    console.log('  node sync-env.js <ngrok-url>');
    console.log('');
    console.log('Examples:');
    console.log('  node sync-env.js https://abc123.ngrok-free.app');
    console.log('  node sync-env.js abc123.ngrok-free.app');
    console.log('');
    console.log('This will update both backend/.env and frontend/.env.local files');
    process.exit(1);
  }
  
  let ngrokUrl = args[0];
  
  // Normalize URL format
  if (!ngrokUrl.startsWith('http')) {
    ngrokUrl = `https://${ngrokUrl}`;
  }
  
  // Validate ngrok URL format
  if (!ngrokUrl.includes('ngrok')) {
    console.error('❌ Error: Please provide a valid ngrok URL');
    console.error('   Example: https://abc123.ngrok-free.app');
    process.exit(1);
  }
  
  console.log(`🚀 Syncing environment configuration...`);
  console.log(`📍 Ngrok URL: ${ngrokUrl}`);
  console.log('');
  
  try {
    updateBackendEnv(ngrokUrl);
    updateFrontendEnv(ngrokUrl);
    
    console.log('');
    console.log('🎉 Environment sync completed successfully!');
    console.log('');
    console.log('Next steps:');
    console.log('1. Restart your backend server: cd backend && npm start');
    console.log('2. Restart your frontend server: cd frontend && npm run dev');
    console.log('3. Access your app at:', ngrokUrl);
    
  } catch (error) {
    console.error('❌ Error updating environment files:', error.message);
    process.exit(1);
  }
}

main();