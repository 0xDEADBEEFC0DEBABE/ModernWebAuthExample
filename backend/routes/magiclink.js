const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

// Ensure JWT_SECRET is determined when module loads and print it out
const JWT_SECRET = process.env.JWT_SECRET || 'your-jwt-secret-here';
console.log('Magic Link module loaded with JWT_SECRET:', JWT_SECRET);
const magicLinks = new Map();

router.post('/send', async (req, res) => {
  const { email, allowMultipleUse } = req.body;

  console.log('=== MAGIC LINK SEND ===');
  console.log('Email:', email);
  console.log('Allow multiple use:', allowMultipleUse);
  console.log('JWT_SECRET being used:', JWT_SECRET);

  try {
    const tokenPayload = { email, id: uuidv4() };
    const token = jwt.sign(
      tokenPayload,
      JWT_SECRET,
      { expiresIn: '15m' }
    );

    console.log('Token payload:', tokenPayload);
    console.log('Generated token (first 50 chars):', token.substring(0, 50) + '...');

    // Dynamically build magic link URL
    const origin = req.get('origin') || 'http://localhost:3000';
    const magicLink = `${origin}/auth/verify?token=${token}`;
    
    magicLinks.set(token, {
      email,
      createdAt: Date.now(),
      used: false,
      accessCount: 0,
      accessHistory: [],
      allowMultipleUse: allowMultipleUse || false
    });

    console.log(`Magic link for ${email}: ${magicLink}`);
    console.log('Magic link stored in memory. Total links:', magicLinks.size);

    res.json({ 
      success: true,
      message: 'Magic link sent to your email',
      magicLink: magicLink
    });
  } catch (error) {
    console.log('ERROR in magic link generation:', error.message);
    res.status(400).json({ error: error.message });
  }
});

router.get('/verify', async (req, res) => {
  const { token } = req.query;

  console.log('=== MAGIC LINK VERIFY ===');
  console.log('Token received:', token ? token.substring(0, 50) + '...' : 'NO TOKEN');
  console.log('JWT_SECRET being used for verification:', JWT_SECRET);
  console.log('Available magic links:', Array.from(magicLinks.keys()).map(t => t.substring(0, 20) + '...'));

  try {
    if (!token) {
      console.log('ERROR: No token provided');
      return res.status(400).json({ error: 'No token provided' });
    }

    // First try to decode without verification to see the payload
    try {
      const decodedWithoutVerify = jwt.decode(token);
      console.log('Token payload (without verification):', decodedWithoutVerify);
    } catch (e) {
      console.log('Cannot decode token payload:', e.message);
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    console.log('JWT decoded successfully:', { email: decoded.email, id: decoded.id });
    
    const linkData = magicLinks.get(token);
    
    if (linkData) {
      linkData.accessCount++;
      linkData.accessHistory.push({
        timestamp: Date.now(),
        userAgent: req.get('user-agent'),
        ip: req.ip || req.connection.remoteAddress
      });
      magicLinks.set(token, linkData);
    }
    
    console.log('Link data found:', linkData ? { 
      email: linkData.email, 
      used: linkData.used, 
      accessCount: linkData.accessCount,
      accessHistory: linkData.accessHistory.map(h => ({ 
        timestamp: new Date(h.timestamp).toISOString(),
        userAgent: h.userAgent?.substring(0, 50),
        ip: h.ip 
      }))
    } : 'NOT FOUND');

    if (!linkData) {
      console.log('ERROR: Link data not found in memory');
      return res.status(400).json({ error: 'Magic link not found or has expired' });
    }

    if (linkData.used) {
      if (linkData.allowMultipleUse) {
        console.log('INFO: Link already used, but multiple use is enabled - allowing access');
        console.log('Access history:', linkData.accessHistory.map(h => 
          `${new Date(h.timestamp).toISOString()} - ${h.userAgent?.substring(0, 50)} - ${h.ip}`
        ));
        
        // Reset used status to allow reuse
        linkData.used = false;
        magicLinks.set(token, linkData);
      } else {
        console.log('ERROR: Link already used and multiple use is disabled');
        console.log('Access history:', linkData.accessHistory.map(h => 
          `${new Date(h.timestamp).toISOString()} - ${h.userAgent?.substring(0, 50)} - ${h.ip}`
        ));
        return res.status(400).json({ 
          error: 'Magic link has already been used',
          accessCount: linkData.accessCount,
          firstUsed: linkData.accessHistory[0] ? new Date(linkData.accessHistory[0].timestamp).toISOString() : null,
          hint: 'Enable "Demo Mode" when generating the link to allow multiple uses'
        });
      }
    }

    // Check if link is expired (15 minutes)
    const now = Date.now();
    const linkAge = now - linkData.createdAt;
    const maxAge = 15 * 60 * 1000; // 15 minutes
    
    if (linkAge > maxAge) {
      console.log('ERROR: Link expired', { age: linkAge, maxAge });
      magicLinks.delete(token);
      return res.status(400).json({ error: 'Magic link has expired' });
    }

    linkData.used = true;
    magicLinks.set(token, linkData);

    req.session.user = { email: decoded.email };

    console.log('SUCCESS: Authentication successful for', decoded.email);
    res.json({ 
      success: true,
      email: decoded.email,
      message: 'Successfully authenticated'
    });
  } catch (error) {
    console.log('ERROR: JWT verification failed:', error.message);
    if (error.name === 'TokenExpiredError') {
      res.status(400).json({ error: 'Magic link has expired' });
    } else if (error.name === 'JsonWebTokenError') {
      res.status(400).json({ error: 'Invalid magic link format' });
    } else {
      res.status(400).json({ error: 'Invalid or expired link' });
    }
  }
});

setInterval(() => {
  const now = Date.now();
  for (const [token, data] of magicLinks.entries()) {
    if (now - data.createdAt > 15 * 60 * 1000) {
      magicLinks.delete(token);
    }
  }
}, 60000);

// Test route - for debugging JWT issues
router.get('/test-jwt', (req, res) => {
  const testPayload = { test: 'data', timestamp: Date.now() };
  
  console.log('=== JWT TEST ===');
  console.log('JWT_SECRET:', JWT_SECRET);
  console.log('Test payload:', testPayload);
  
  try {
    const token = jwt.sign(testPayload, JWT_SECRET, { expiresIn: '1h' });
    console.log('Generated token:', token.substring(0, 50) + '...');
    
    const verified = jwt.verify(token, JWT_SECRET);
    console.log('Verified payload:', verified);
    
    res.json({
      success: true,
      message: 'JWT test passed',
      token: token.substring(0, 50) + '...',
      verified: verified
    });
  } catch (error) {
    console.log('JWT test failed:', error.message);
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;