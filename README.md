# Modern Authentication Methods Showcase

This project demonstrates various passwordless and modern authentication methods commonly used in web applications.

## Screenshots

![Passkey Authentication](./screenshots/ss1.png)
*Passkey Authentication*

![SSO Authentication](./screenshots/ss2.png)
*SSO Authentication*

![Magic Link](./screenshots/ss3.png)
*Magic Link*

![OTP](./screenshots/ss4.png)
*OTP*

## Authentication Methods Included

1. **Passkey (WebAuthn)** - Biometric and device-based authentication
   - Cross-device support (iPhone TouchID on PC browser)
   - Platform/cross-platform authenticator selection
   - Real ngrok tunnel setup for HTTPS requirements

2. **Magic Link** - Email-based passwordless authentication
   - **Demo Mode Toggle** - Allow multiple uses for testing
   - **Realistic Email Simulation** - Beautiful HTML email templates
   - Direct link clicking from simulated email

3. **OTP** - One-Time Password via SMS or Email
   - **Realistic SMS/Email Simulation** - Chat bubble SMS interface
   - **Auto-fill functionality** - Click to auto-fill codes
   - Attempt tracking with user-friendly error messages

4. **QR Code** - Mobile-to-desktop authentication
   - **Complete Mobile Scanner Simulation** - Realistic iPhone interface
   - Multi-stage scanning process (camera → scanning → confirmation)
   - User profile and device information display

5. **Biometric** - Device biometric authentication demo
   - **⚠️ Demo Mode**: 5-second simulation with automatic success
   - **Production**: Use **Passkey** method for real biometric authentication
   - Educational demonstration of biometric UI patterns

6. **SSO (OAuth2)** - Single Sign-On with Google, GitHub, Microsoft, Facebook
   - **Real OAuth2 Authentication** - Full implementation with Passport.js
   - **Multi-provider Support** - Google, GitHub, Microsoft, Facebook
   - **Configuration Detection** - Shows which providers are configured
   - **User Session Management** - Secure session handling and logout
   - **Profile Information Display** - Shows user data from OAuth providers

## Project Structure

```
PassKey_WebSite/
├── frontend/          # Next.js frontend application
│   ├── src/
│   │   ├── app/      # Next.js app directory
│   │   └── components/ # Authentication component demos
│   └── package.json
├── backend/           # Express.js backend API
│   ├── routes/       # API routes for each auth method
│   ├── server.js     # Main server file
│   └── package.json
└── README.md
```

## Quick Start

### ⚡ Automated Setup (Recommended)

Run the complete setup script to configure everything automatically:

**Windows:**
```cmd
setup.bat
```

**Linux/macOS:**
```bash
./setup.sh
```

**With ngrok for cross-device testing:**
```cmd
# Windows
setup.bat https://your-ngrok-url.ngrok-free.app

# Linux/macOS  
./setup.sh https://your-ngrok-url.ngrok-free.app
```

This will:
- ✅ Install all dependencies
- ✅ Create environment files
- ✅ Generate startup scripts
- ✅ Optionally start development servers

### 🔧 Manual Setup (Alternative)

1. **Backend Setup**:
   ```bash
   cd backend
   npm install
   npm start
   ```

2. **Frontend Setup**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

3. **Access**: Open `http://localhost:3000`

### Cross-Device Setup (iPhone + PC)

For testing WebAuthn passkeys across devices (e.g., iPhone TouchID on PC browser):

1. **Install ngrok**: Download from [ngrok.com](https://ngrok.com/) or use the included `ngrok.exe`

2. **Start ngrok tunnel**:
   ```bash
   # Option 1: Use included batch file (Windows)
   start-ngrok.bat
   
   # Option 2: Manual command
   ngrok http 3000
   ```

3. **Sync configuration automatically** (recommended):
   ```bash
   # Windows
   sync-env.bat https://abc123.ngrok-free.app
   
   # Linux/macOS
   ./sync-env.sh https://abc123.ngrok-free.app
   
   # Or use Node.js directly
   node sync-env.js https://abc123.ngrok-free.app
   ```
   
   This automatically updates both backend and frontend configuration files and optionally restarts servers.

4. **Access on any device**: Use the ngrok HTTPS URL on both PC and mobile devices

### Manual Configuration (Alternative)

If you prefer manual setup, copy the ngrok URL (e.g., `https://abc123.ngrok-free.app`) and update:
- `backend/.env`: Set `RP_ID` and `FRONTEND_URL` to your ngrok domain
- Restart backend server

## Environment Configuration

### Backend (.env)
```env
# Ngrok configuration - update with your current ngrok URL
RP_ID=your-ngrok-domain.ngrok-free.app
FRONTEND_URL=https://your-ngrok-domain.ngrok-free.app

# Other configurations
PORT=3001
SESSION_SECRET=your-session-secret-here
JWT_SECRET=your-jwt-secret-here
```

### Frontend (.env.local)
```env
# Use same domain, proxy to backend through Next.js
# Leave empty to let frontend auto-detect and use same domain's /api path
```

## Production Deployment

### 🚨 HTTPS Requirements

**⚠️ CRITICAL:** WebAuthn (Passkeys) **REQUIRES HTTPS** in production. This is a browser security requirement and cannot be bypassed.

**Development:**
- ✅ `localhost` and `127.0.0.1` work without HTTPS
- ✅ Use ngrok for testing across devices

**Production:**
- ✅ Must have valid SSL certificate
- ✅ Deploy to platforms like Vercel, Netlify, Heroku, AWS, etc.
- ✅ Use Let's Encrypt for free SSL certificates

### 🔧 Configuration Requirements

1. **HTTPS Certificate** (Required for Passkeys)
   - Deploy to platforms with automatic SSL (Vercel, Netlify)
   - Use cloud providers (AWS, Google Cloud, Azure)
   - Set up Let's Encrypt for self-hosted servers
   - Configure reverse proxy (nginx, Apache) with SSL

2. **OAuth Providers** (Optional - for SSO):
   - [Google Cloud Console](https://console.cloud.google.com/)
   - [GitHub OAuth Apps](https://github.com/settings/developers)
   - [Microsoft Azure Portal](https://portal.azure.com/)
   - [Facebook Developers](https://developers.facebook.com/)
   
   **OAuth Configuration Steps:**
   
   **Google OAuth:**
   1. Go to [Google Cloud Console](https://console.cloud.google.com/)
   2. Create a new project or select existing one
   3. Enable Google+ API (deprecated) or Google People API
   4. Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client IDs"
   5. Set Application type to "Web application"
   6. Add Authorized redirect URI: `https://your-domain.com/api/auth/google/callback`
   7. Copy Client ID and Client Secret to `.env` file
   
   **GitHub OAuth:**
   1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
   2. Click "New OAuth App"
   3. Set Authorization callback URL: `https://your-domain.com/api/auth/github/callback`
   4. Copy Client ID and Client Secret to `.env` file
   
   **Microsoft OAuth:**
   1. Go to [Microsoft Azure Portal](https://portal.azure.com/#blade/Microsoft_AAD_RegisteredApps/ApplicationsListBlade)
   2. Click "New registration"
   3. Set Redirect URI (Web): `https://your-domain.com/api/auth/microsoft/callback`
   4. Go to "Certificates & secrets" → "New client secret"
   5. Copy Application (client) ID and client secret to `.env` file
   
   **Facebook OAuth:**
   1. Go to [Facebook Developers](https://developers.facebook.com/apps/)
   2. Create a new app
   3. Add "Facebook Login" product
   4. Set Valid OAuth Redirect URI: `https://your-domain.com/api/auth/facebook/callback`
   5. Copy App ID and App Secret to `.env` file

3. **Email/SMS Services** (Optional - for production):
   - Email: SendGrid, AWS SES, Gmail
   - SMS: Twilio, AWS SNS
   - Note: Demo includes simulated email/SMS for testing

4. **Environment Variables**:
   ```env
   # Basic Configuration
   RP_ID=your-domain.com
   FRONTEND_URL=https://your-domain.com
   SESSION_SECRET=secure-random-string
   JWT_SECRET=secure-random-string
   
   # OAuth2 SSO Configuration (Optional)
   GOOGLE_CLIENT_ID=your-google-client-id
   GOOGLE_CLIENT_SECRET=your-google-client-secret
   GITHUB_CLIENT_ID=your-github-client-id
   GITHUB_CLIENT_SECRET=your-github-client-secret
   MICROSOFT_CLIENT_ID=your-microsoft-client-id
   MICROSOFT_CLIENT_SECRET=your-microsoft-client-secret
   FACEBOOK_APP_ID=your-facebook-app-id
   FACEBOOK_APP_SECRET=your-facebook-app-secret
   ```

## Technologies Used

### Frontend
- Next.js 14
- React 18
- TypeScript
- Tailwind CSS
- @simplewebauthn/browser

### Backend
- Node.js
- Express.js
- @simplewebauthn/server
- Passport.js (for OAuth)
- Socket.io (for real-time updates)
- JWT (for magic links)

## Troubleshooting

### WebAuthn/Passkey Issues

**"WebAuthn is not supported in this browser"**
- Ensure you're using HTTPS (required for WebAuthn)
- Use the ngrok setup for cross-device testing
- Check browser compatibility (Chrome, Safari, Firefox supported)

**"Invalid domain" errors**
- Update `RP_ID` in `backend/.env` to match your ngrok domain
- Restart the backend server after changing configuration
- Ensure frontend and backend use the same domain

**Cross-device WebAuthn authentication fails (PC → iPhone QR scanning)**
- ⚠️ **Known limitation**: Cross-device WebAuthn has compatibility issues between browsers/devices
- ✅ **Workaround**: Use iPhone Safari directly to access the website instead of QR scanning
- ✅ **Alternative**: Use Windows Hello on PC for same-device authentication
- Both devices must access the same ngrok HTTPS URL when testing
- This is a WebAuthn standard implementation issue, not a code bug

### Magic Link Issues

**"Magic link has already been used"**
- Enable "Demo Mode" checkbox when generating the link
- This allows multiple uses for testing purposes
- In production, links should only work once for security

### General Issues

**CORS errors**
- Ensure frontend and backend are using compatible URLs  
- Check CORS configuration in `backend/server.js`
- For ngrok: use the same domain for both frontend and backend

**"Cannot find module" errors**
- Run `npm install` in both frontend and backend directories
- Delete `node_modules` and reinstall if issues persist
- Use the provided cleanup scripts: `cleanup.bat` (Windows) or `cleanup.sh` (Linux/macOS)

**Cross-origin and deprecation warnings**
- ✅ **Fixed**: Next.js cross-origin warnings for ngrok development
- ✅ **Fixed**: Node.js util._extend deprecation warnings
- Use `npm run dev` (clean output) or `npm run dev:verbose` (full output)
- Alternative: Use `start-dev.bat` (Windows) or `start-dev.sh` (Linux/macOS)

## Security Considerations

- All authentication methods follow industry best practices
- Tokens and sessions expire after appropriate timeouts
- Rate limiting should be implemented in production
- HTTPS is required for WebAuthn and OAuth
- Sensitive data is never logged or exposed
- Demo modes are for testing only - disable in production


## Contributing

This is an educational demonstration project. Feel free to:
- Report issues or suggest improvements
- Fork and create your own variations
- Use as a learning resource for modern authentication methods

## License

This is a demonstration project for educational purposes.