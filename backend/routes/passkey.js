const express = require('express');
const router = express.Router();
const {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
} = require('@simplewebauthn/server');

const users = new Map();
const challenges = new Map();

const rpName = 'Auth Showcase';

// Dynamically get RP ID and Origin from request headers
function getRpConfig(req) {
  const host = req.get('host') || 'localhost:3001';
  const origin = req.get('origin') || 'http://localhost:3000';
  const forwardedHost = req.get('x-forwarded-host');
  const userAgent = req.get('user-agent') || '';
  
  // Extract hostname from origin
  let rpID;
  try {
    const url = new URL(origin);
    rpID = url.hostname;
    
    // Special handling: cross-device access (iPhone scanning PC website)
    // iPhone access origin might be PC's IP, but needs to match
    console.log('Request details:', {
      origin,
      host,
      forwardedHost,
      userAgent: userAgent.substring(0, 100),
      isIOS: /iPhone|iPad|iPod/.test(userAgent)
    });
    
  } catch {
    rpID = 'localhost';
  }
  
  console.log('RP Config:', { rpID, origin, host });
  return { rpID, origin };
}

router.post('/register/start', async (req, res) => {
  const { email, authenticatorType } = req.body;
  const { rpID, origin } = getRpConfig(req);
  
  console.log('Register start request:', { email, authenticatorType, rpID, origin });

  try {
    const userID = Buffer.from(email);
    const user = {
      id: userID,
      email,
      credentials: [],
    };

    // Configure options based on authenticator type
    let authenticatorSelection = {};

    // Different configurations for different authenticator types
    if (authenticatorType === 'platform') {
      authenticatorSelection = {
        authenticatorAttachment: 'platform',
        residentKey: 'discouraged',
        userVerification: 'preferred',
        requireResidentKey: false,
      };
    } else if (authenticatorType === 'cross-platform') {
      authenticatorSelection = {
        authenticatorAttachment: 'cross-platform',
        residentKey: 'preferred', // Key change: use 'preferred' not 'required'
        userVerification: 'preferred', // Key change: use 'preferred' not 'required'
        requireResidentKey: false, // Key change: set to false for better compatibility
      };
    } else {
      // For 'any' type, don't specify authenticatorAttachment to allow all types
      authenticatorSelection = {
        residentKey: 'preferred',
        userVerification: 'preferred',
        requireResidentKey: false,
      };
    }

    const options = await generateRegistrationOptions({
      rpName,
      rpID,
      userID,
      userName: email,
      userDisplayName: email,
      attestationType: 'none',
      authenticatorSelection,
      timeout: 300000, // 5 minutes for cross-device operations
      excludeCredentials: user.credentials.map(cred => ({
        id: cred.credentialID,
        type: 'public-key',
        transports: cred.transports || ['internal', 'hybrid', 'usb', 'nfc', 'ble'],
      })),
      supportedAlgorithmIDs: [-7, -8, -257], // ES256, EdDSA, RS256
    });

    challenges.set(email, options.challenge);
    users.set(email, user);
    
    // Store registration configuration for subsequent verification
    const registrationKey = `${email}_registration`;
    challenges.set(registrationKey, { rpID, origin });
    console.log('Stored registration config:', { rpID, origin });

    console.log('=== SENDING OPTIONS TO FRONTEND ===');
    console.log('Options:', JSON.stringify(options, null, 2));
    res.json(options);
  } catch (error) {
    console.error('=== REGISTER START ERROR ===');
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    res.status(500).json({ error: error.message, name: error.name });
  }
});

router.post('/register/verify', async (req, res) => {
  const { email, credential } = req.body;
  const { rpID, origin } = getRpConfig(req);
  
  console.log('=== REGISTER VERIFY REQUEST ===');
  console.log('Email:', email);
  console.log('Current rpID:', rpID);
  console.log('Current origin:', origin);
  
  // Create stored configuration for cross-device access
  const registrationKey = `${email}_registration`;
  let storedConfig = challenges.get(registrationKey);
  
  // If no stored config, use current request config
  if (!storedConfig) {
    storedConfig = { rpID, origin };
    console.log('No stored config, using current:', storedConfig);
  } else {
    console.log('Using stored config:', storedConfig);
  }

  try {
    const user = users.get(email);
    const expectedChallenge = challenges.get(email);

    if (!user || !expectedChallenge) {
      return res.status(400).json({ error: 'User not found' });
    }

    // Use registration config for verification, support multiple possible origins
    const possibleOrigins = [
      storedConfig.origin,
      origin,
      'http://localhost:3000',
      `http://${rpID}:3000`
    ].filter((o, i, arr) => arr.indexOf(o) === i); // Remove duplicates

    console.log('Attempting verification with origins:', possibleOrigins);
    
    let verification = null;
    let lastError = null;
    
    // Try different origin configurations
    for (const tryOrigin of possibleOrigins) {
      try {
        verification = await verifyRegistrationResponse({
          response: credential,
          expectedChallenge,
          expectedOrigin: tryOrigin,
          expectedRPID: storedConfig.rpID,
        });
        
        if (verification.verified) {
          console.log('Verification successful with origin:', tryOrigin);
          break;
        }
      } catch (error) {
        console.log(`Verification failed with origin ${tryOrigin}:`, error.message);
        lastError = error;
        continue;
      }
    }
    
    if (!verification || !verification.verified) {
      console.log('All verification attempts failed');
      throw lastError || new Error('Verification failed');
    }

    if (verification.verified && verification.registrationInfo) {
      const { credentialPublicKey, credentialID, counter } = verification.registrationInfo;
      
      // Extract transport information from the credential response
      // This is crucial for cross-device authentication
      const transports = credential.response?.transports || 
        (credential.response?.getTransports ? credential.response.getTransports() : null) ||
        ['internal', 'hybrid', 'usb', 'nfc', 'ble']; // Fallback to all transports
      
      console.log('Credential transports detected:', transports);
      
      user.credentials.push({
        credentialID,
        credentialPublicKey,
        counter,
        transports, // Store transport methods for cross-device authentication
      });

      users.set(email, user);
      challenges.delete(email);
      challenges.delete(registrationKey); // Clean up stored configuration

      res.json({ success: true });
    } else {
      res.status(400).json({ success: false, error: 'Verification failed' });
    }
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.post('/authenticate/start', async (req, res) => {
  const { email, authenticatorType } = req.body;
  const { rpID, origin } = getRpConfig(req);

  try {
    const user = users.get(email);
    
    if (!user) {
      return res.status(400).json({ error: 'User not found' });
    }

    // Configure authentication options based on available credentials
    const allowCredentials = user.credentials.map(cred => ({
      id: cred.credentialID,
      type: 'public-key',
      // Add transports for better cross-device support
      transports: cred.transports || ['internal', 'hybrid', 'usb', 'nfc', 'ble'],
    }));

    const options = await generateAuthenticationOptions({
      rpID,
      allowCredentials,
      userVerification: 'preferred',
      timeout: 120000, // Increase timeout for cross-device authentication
    });

    challenges.set(email, options.challenge);
    res.json(options);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.post('/authenticate/verify', async (req, res) => {
  const { email, credential } = req.body;
  const { rpID, origin } = getRpConfig(req);

  try {
    const user = users.get(email);
    const expectedChallenge = challenges.get(email);

    if (!user || !expectedChallenge) {
      return res.status(400).json({ error: 'User not found' });
    }

    const credentialRecord = user.credentials.find(
      cred => cred.credentialID === credential.id
    );

    if (!credentialRecord) {
      return res.status(400).json({ error: 'Credential not found' });
    }

    // Try multiple origins like in registration verification
    const possibleOrigins = [
      origin,
      'http://localhost:3000',
      `http://${rpID}:3000`,
      `https://${rpID}`
    ].filter((o, i, arr) => arr.indexOf(o) === i); // Remove duplicates

    let verification = null;
    let lastError = null;
    
    // Try different origin configurations
    for (const tryOrigin of possibleOrigins) {
      try {
        verification = await verifyAuthenticationResponse({
          response: credential,
          expectedChallenge,
          expectedOrigin: tryOrigin,
          expectedRPID: rpID,
          authenticator: credentialRecord,
        });
        
        if (verification.verified) {
          console.log('Authentication verification successful with origin:', tryOrigin);
          break;
        }
      } catch (error) {
        console.log(`Authentication verification failed with origin ${tryOrigin}:`, error.message);
        lastError = error;
        continue;
      }
    }
    
    if (!verification || !verification.verified) {
      console.log('All authentication verification attempts failed');
      throw lastError || new Error('Authentication verification failed');
    }

    if (verification.verified) {
      credentialRecord.counter = verification.authenticationInfo.newCounter;
      challenges.delete(email);
      res.json({ success: true });
    } else {
      res.status(400).json({ success: false, error: 'Verification failed' });
    }
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;