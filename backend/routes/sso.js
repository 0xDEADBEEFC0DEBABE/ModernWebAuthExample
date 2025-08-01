const express = require('express');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const GitHubStrategy = require('passport-github2').Strategy;
const router = express.Router();

// In-memory user store (use database in production)
const users = new Map();

// Passport configuration
passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID || 'your-google-client-id',
  clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'your-google-client-secret',
  callbackURL: "/api/auth/google/callback"
}, async (accessToken, refreshToken, profile, done) => {
  try {
    console.log('Google OAuth Profile:', {
      id: profile.id,
      displayName: profile.displayName,
      emails: profile.emails
    });

    const user = {
      id: profile.id,
      provider: 'google',
      name: profile.displayName,
      email: profile.emails?.[0]?.value,
      photo: profile.photos?.[0]?.value,
      accessToken: accessToken
    };

    users.set(profile.id, user);
    return done(null, user);
  } catch (error) {
    return done(error, null);
  }
}));

passport.use(new GitHubStrategy({
  clientID: process.env.GITHUB_CLIENT_ID || 'your-github-client-id',
  clientSecret: process.env.GITHUB_CLIENT_SECRET || 'your-github-client-secret',
  callbackURL: "/api/auth/github/callback"
}, async (accessToken, refreshToken, profile, done) => {
  try {
    console.log('GitHub OAuth Profile:', {
      id: profile.id,
      username: profile.username,
      displayName: profile.displayName,
      emails: profile.emails
    });

    const user = {
      id: profile.id,
      provider: 'github',
      name: profile.displayName || profile.username,
      email: profile.emails?.[0]?.value,
      photo: profile.photos?.[0]?.value,
      username: profile.username,
      accessToken: accessToken
    };

    users.set(profile.id, user);
    return done(null, user);
  } catch (error) {
    return done(error, null);
  }
}));

// Serialize user for session
passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser((id, done) => {
  const user = users.get(id);
  done(null, user);
});

// Check if OAuth providers are configured
const isConfigured = (provider) => {
  switch (provider) {
    case 'google':
      return process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET;
    case 'github':
      return process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET;
    case 'microsoft':
      return process.env.MICROSOFT_CLIENT_ID && process.env.MICROSOFT_CLIENT_SECRET;
    case 'facebook':
      return process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_SECRET;
    default:
      return false;
  }
};

// OAuth Routes
router.get('/google', (req, res, next) => {
  if (!isConfigured('google')) {
    return res.json({
      error: 'Google OAuth not configured',
      message: 'Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in your .env file',
      setupInstructions: {
        step1: 'Go to https://console.cloud.google.com/',
        step2: 'Create a new project or select existing one',
        step3: 'Enable Google+ API',
        step4: 'Create OAuth 2.0 credentials',
        step5: 'Add authorized redirect URI: ' + req.protocol + '://' + req.get('host') + '/api/auth/google/callback',
        step6: 'Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env file'
      }
    });
  }
  
  passport.authenticate('google', { 
    scope: ['profile', 'email'],
    state: JSON.stringify({ returnUrl: req.query.returnUrl || '/' })
  })(req, res, next);
});

router.get('/github', (req, res, next) => {
  if (!isConfigured('github')) {
    return res.json({
      error: 'GitHub OAuth not configured',
      message: 'Please set GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET in your .env file',
      setupInstructions: {
        step1: 'Go to https://github.com/settings/developers',
        step2: 'Create a new OAuth App',
        step3: 'Set Authorization callback URL: ' + req.protocol + '://' + req.get('host') + '/api/auth/github/callback',
        step4: 'Add GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET to .env file'
      }
    });
  }
  
  passport.authenticate('github', { 
    scope: ['user:email'],
    state: JSON.stringify({ returnUrl: req.query.returnUrl || '/' })
  })(req, res, next);
});

// Microsoft OAuth (manual implementation since passport-microsoft is outdated)
router.get('/microsoft', (req, res) => {
  if (!isConfigured('microsoft')) {
    return res.json({
      error: 'Microsoft OAuth not configured',
      message: 'Please set MICROSOFT_CLIENT_ID and MICROSOFT_CLIENT_SECRET in your .env file',
      setupInstructions: {
        step1: 'Go to https://portal.azure.com/#blade/Microsoft_AAD_RegisteredApps/ApplicationsListBlade',
        step2: 'Create a new app registration',
        step3: 'Add redirect URI: ' + req.protocol + '://' + req.get('host') + '/api/auth/microsoft/callback',
        step4: 'Add MICROSOFT_CLIENT_ID and MICROSOFT_CLIENT_SECRET to .env file'
      }
    });
  }

  const authUrl = `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?` +
    `client_id=${process.env.MICROSOFT_CLIENT_ID}&` +
    `response_type=code&` +
    `redirect_uri=${encodeURIComponent(req.protocol + '://' + req.get('host') + '/api/auth/microsoft/callback')}&` +
    `scope=openid profile email&` +
    `state=${encodeURIComponent(JSON.stringify({ returnUrl: req.query.returnUrl || '/' }))}`;

  res.redirect(authUrl);
});

// Facebook OAuth (manual implementation)
router.get('/facebook', (req, res) => {
  if (!isConfigured('facebook')) {
    return res.json({
      error: 'Facebook OAuth not configured',
      message: 'Please set FACEBOOK_APP_ID and FACEBOOK_APP_SECRET in your .env file',
      setupInstructions: {
        step1: 'Go to https://developers.facebook.com/apps/',
        step2: 'Create a new app',
        step3: 'Add Facebook Login product',
        step4: 'Add valid OAuth redirect URI: ' + req.protocol + '://' + req.get('host') + '/api/auth/facebook/callback',
        step5: 'Add FACEBOOK_APP_ID and FACEBOOK_APP_SECRET to .env file'
      }
    });
  }

  const authUrl = `https://www.facebook.com/v18.0/dialog/oauth?` +
    `client_id=${process.env.FACEBOOK_APP_ID}&` +
    `redirect_uri=${encodeURIComponent(req.protocol + '://' + req.get('host') + '/api/auth/facebook/callback')}&` +
    `scope=email&` +
    `state=${encodeURIComponent(JSON.stringify({ returnUrl: req.query.returnUrl || '/' }))}`;

  res.redirect(authUrl);
});

// OAuth Callbacks
router.get('/google/callback', 
  passport.authenticate('google', { failureRedirect: '/?error=google_auth_failed' }),
  (req, res) => {
    const user = req.user;
    console.log('Google authentication successful:', user.name);
    
    // Store user in session
    req.session.user = user;
    
    const returnUrl = req.query.state ? JSON.parse(req.query.state).returnUrl : '/';
    res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}${returnUrl}?auth=success&provider=google&user=${encodeURIComponent(user.name)}`);
  }
);

router.get('/github/callback',
  passport.authenticate('github', { failureRedirect: '/?error=github_auth_failed' }),
  (req, res) => {
    const user = req.user;
    console.log('GitHub authentication successful:', user.name);
    
    // Store user in session
    req.session.user = user;
    
    const returnUrl = req.query.state ? JSON.parse(req.query.state).returnUrl : '/';
    res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}${returnUrl}?auth=success&provider=github&user=${encodeURIComponent(user.name)}`);
  }
);

// Microsoft callback (manual)
router.get('/microsoft/callback', async (req, res) => {
  const { code, error, state } = req.query;
  
  if (error) {
    return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/?error=microsoft_auth_failed&details=${error}`);
  }

  try {
    // Exchange code for access token
    const tokenResponse = await fetch('https://login.microsoftonline.com/common/oauth2/v2.0/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: process.env.MICROSOFT_CLIENT_ID,
        client_secret: process.env.MICROSOFT_CLIENT_SECRET,
        code: code,
        grant_type: 'authorization_code',
        redirect_uri: req.protocol + '://' + req.get('host') + '/api/auth/microsoft/callback'
      })
    });

    const tokenData = await tokenResponse.json();

    if (tokenData.error) {
      throw new Error(tokenData.error_description);
    }

    // Get user profile
    const profileResponse = await fetch('https://graph.microsoft.com/v1.0/me', {
      headers: {
        'Authorization': `Bearer ${tokenData.access_token}`
      }
    });

    const profile = await profileResponse.json();

    const user = {
      id: profile.id,
      provider: 'microsoft',
      name: profile.displayName,
      email: profile.userPrincipalName || profile.mail,
      accessToken: tokenData.access_token
    };

    users.set(profile.id, user);
    req.session.user = user;

    console.log('Microsoft authentication successful:', user.name);

    const returnUrl = state ? JSON.parse(state).returnUrl : '/';
    res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}${returnUrl}?auth=success&provider=microsoft&user=${encodeURIComponent(user.name)}`);
  } catch (error) {
    console.error('Microsoft OAuth error:', error);
    res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/?error=microsoft_auth_failed&details=${error.message}`);
  }
});

// Facebook callback (manual)
router.get('/facebook/callback', async (req, res) => {
  const { code, error, state } = req.query;
  
  if (error) {
    return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/?error=facebook_auth_failed&details=${error}`);
  }

  try {
    // Exchange code for access token
    const tokenResponse = await fetch(`https://graph.facebook.com/v18.0/oauth/access_token?` +
      `client_id=${process.env.FACEBOOK_APP_ID}&` +
      `client_secret=${process.env.FACEBOOK_APP_SECRET}&` +
      `code=${code}&` +
      `redirect_uri=${encodeURIComponent(req.protocol + '://' + req.get('host') + '/api/auth/facebook/callback')}`
    );

    const tokenData = await tokenResponse.json();

    if (tokenData.error) {
      throw new Error(tokenData.error.message);
    }

    // Get user profile
    const profileResponse = await fetch(`https://graph.facebook.com/me?fields=id,name,email,picture&access_token=${tokenData.access_token}`);
    const profile = await profileResponse.json();

    const user = {
      id: profile.id,
      provider: 'facebook',
      name: profile.name,
      email: profile.email,
      photo: profile.picture?.data?.url,
      accessToken: tokenData.access_token
    };

    users.set(profile.id, user);
    req.session.user = user;

    console.log('Facebook authentication successful:', user.name);

    const returnUrl = state ? JSON.parse(state).returnUrl : '/';
    res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}${returnUrl}?auth=success&provider=facebook&user=${encodeURIComponent(user.name)}`);
  } catch (error) {
    console.error('Facebook OAuth error:', error);
    res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/?error=facebook_auth_failed&details=${error.message}`);
  }
});

// Get current user info
router.get('/user', (req, res) => {
  if (req.session.user) {
    res.json({
      authenticated: true,
      user: {
        id: req.session.user.id,
        name: req.session.user.name,
        email: req.session.user.email,
        provider: req.session.user.provider,
        photo: req.session.user.photo
      }
    });
  } else {
    res.json({ authenticated: false });
  }
});

// Logout
router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: 'Could not log out' });
    }
    res.clearCookie('connect.sid');
    res.json({ success: true, message: 'Logged out successfully' });
  });
});

// Get OAuth configuration status
router.get('/config', (req, res) => {
  res.json({
    providers: {
      google: {
        configured: isConfigured('google'),
        clientId: process.env.GOOGLE_CLIENT_ID ? 'Set' : 'Not set'
      },
      github: {
        configured: isConfigured('github'),
        clientId: process.env.GITHUB_CLIENT_ID ? 'Set' : 'Not set'
      },
      microsoft: {
        configured: isConfigured('microsoft'),
        clientId: process.env.MICROSOFT_CLIENT_ID ? 'Set' : 'Not set'
      },
      facebook: {
        configured: isConfigured('facebook'),
        appId: process.env.FACEBOOK_APP_ID ? 'Set' : 'Not set'
      }
    }
  });
});

module.exports = router;