const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');

const qrSessions = new Map();

router.post('/session', (req, res) => {
  try {
    console.log('=== QR CODE SESSION REQUEST ===');
    console.log('Request body:', req.body);
    console.log('Request headers:', req.headers);
    
    const sessionId = uuidv4();
    const session = {
      id: sessionId,
      createdAt: Date.now(),
      authenticated: false,
      user: null
    };

    qrSessions.set(sessionId, session);
    
    console.log('Created QR session:', { sessionId, session });
    console.log('Total QR sessions:', qrSessions.size);

    res.json({ 
      sessionId,
      expiresIn: 300
    });
  } catch (error) {
    console.error('=== QR CODE SESSION ERROR ===');
    console.error('Error:', error);
    res.status(500).json({ error: error.message });
  }
});

router.get('/status/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  const session = qrSessions.get(sessionId);

  if (!session) {
    return res.status(404).json({ error: 'Session not found' });
  }

  if (Date.now() - session.createdAt > 5 * 60 * 1000) {
    qrSessions.delete(sessionId);
    return res.status(410).json({ error: 'Session expired' });
  }

  res.json({
    authenticated: session.authenticated,
    user: session.user
  });
});

router.post('/authenticate', (req, res) => {
  const { sessionId, userId } = req.body;
  const session = qrSessions.get(sessionId);

  if (!session) {
    return res.status(404).json({ error: 'Session not found' });
  }

  session.authenticated = true;
  session.user = { id: userId, authenticatedAt: Date.now() };
  qrSessions.set(sessionId, session);

  res.json({ 
    success: true,
    message: 'Session authenticated'
  });
});

setInterval(() => {
  const now = Date.now();
  for (const [sessionId, session] of qrSessions.entries()) {
    if (now - session.createdAt > 5 * 60 * 1000) {
      qrSessions.delete(sessionId);
    }
  }
}, 60000);

module.exports = router;