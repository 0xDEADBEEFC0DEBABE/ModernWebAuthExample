require('dotenv').config();
const express = require('express');
const cors = require('cors');
const session = require('express-session');
const passport = require('passport');
const { Server } = require('socket.io');
const http = require('http');

const app = express();
const server = http.createServer(app);

// Dynamic CORS configuration
const corsOptions = {
  origin: function (origin, callback) {
    // List of allowed origins
    const allowedOrigins = [
      'http://localhost:3000',
      'https://localhost:3000',
      process.env.FRONTEND_URL,
      // Add ngrok URL pattern matching
      /^https:\/\/.*\.ngrok-free\.app$/,
    ].filter(Boolean); // Remove undefined values
    
    // If IP address is configured, also add to allowed list
    if (process.env.RP_ID && process.env.RP_ID !== 'localhost') {
      allowedOrigins.push(`http://${process.env.RP_ID}:3000`);
      allowedOrigins.push(`https://${process.env.RP_ID}:3000`);
    }
    
    // Allow requests without origin in development (e.g., Postman)
    if (!origin) return callback(null, true);
    
    // Check if origin is allowed
    const isAllowed = allowedOrigins.some(allowedOrigin => {
      if (typeof allowedOrigin === 'string') {
        return origin === allowedOrigin;
      } else if (allowedOrigin instanceof RegExp) {
        return allowedOrigin.test(origin);
      }
      return false;
    });
    
    if (isAllowed) {
      callback(null, true);
    } else {
      console.log('CORS blocked origin:', origin);
      console.log('Allowed origins:', allowedOrigins);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
};

const io = new Server(server, {
  cors: corsOptions
});

app.use(cors(corsOptions));
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key-here',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false }
}));

// Initialize Passport
app.use(passport.initialize());
app.use(passport.session());

const passkeyRoutes = require('./routes/passkey');
const ssoRoutes = require('./routes/sso');
const magicLinkRoutes = require('./routes/magiclink');
const otpRoutes = require('./routes/otp');
const qrcodeRoutes = require('./routes/qrcode');

app.use('/api/passkey', passkeyRoutes);
app.use('/api/auth', ssoRoutes);
app.use('/api/magiclink', magicLinkRoutes);
app.use('/api/otp', otpRoutes);
app.use('/api/qrcode', qrcodeRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Auth showcase backend is running' });
});

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log('Environment variables loaded:');
  console.log('- RP_ID:', process.env.RP_ID || 'NOT SET');
  console.log('- FRONTEND_URL:', process.env.FRONTEND_URL || 'NOT SET');
  console.log('- JWT_SECRET:', process.env.JWT_SECRET || 'NOT SET');
  console.log('- SESSION_SECRET:', process.env.SESSION_SECRET || 'NOT SET');
});