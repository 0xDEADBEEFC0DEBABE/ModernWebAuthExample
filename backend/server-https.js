require('dotenv').config();
const express = require('express');
const https = require('https');
const fs = require('fs');
const cors = require('cors');
const session = require('express-session');
const { Server } = require('socket.io');

const app = express();

const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = [
      'http://localhost:3000',
      'https://localhost:3000',
      process.env.FRONTEND_URL,
    ];
    
    if (process.env.RP_ID && process.env.RP_ID !== 'localhost') {
      allowedOrigins.push(`http://${process.env.RP_ID}:3000`);
      allowedOrigins.push(`https://${process.env.RP_ID}:3000`);
    }
    
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      console.log('CORS blocked origin:', origin);
      console.log('Allowed origins:', allowedOrigins);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
};

let server;
try {
  const options = {
    key: fs.readFileSync('./ssl/key.pem'),
    cert: fs.readFileSync('./ssl/cert.pem')
  };
  server = https.createServer(options, app);
  console.log('HTTPS server enabled');
} catch (error) {
  console.log('SSL certificates not found, creating HTTP server');
  console.log('To enable HTTPS, create SSL certificates in ./ssl/ directory');
  server = require('http').createServer(app);
}

const io = new Server(server, {
  cors: corsOptions
});

app.use(cors(corsOptions));
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key-here',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false } // Set to false in development environment
}));

// Routes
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
  res.json({ 
    status: 'OK', 
    message: 'Auth showcase backend is running',
    https: req.secure || req.headers['x-forwarded-proto'] === 'https'
  });
});

// Add detailed request logging middleware
app.use((req, res, next) => {
  if (req.url.includes('/api/passkey')) {
    console.log(`\n=== ${req.method} ${req.url} ===`);
    console.log('Headers:', JSON.stringify(req.headers, null, 2));
    console.log('Body:', req.body);
    console.log('Query:', req.query);
  }
  next();
});

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, '0.0.0.0', () => {
  const protocol = server instanceof https.Server ? 'https' : 'http';
  console.log(`Server running on ${protocol}://passkey.local:${PORT}`);
  console.log(`Also available on ${protocol}://localhost:${PORT}`);
  console.log(`Make sure to add "192.168.0.98 passkey.local" to your hosts file`);
});