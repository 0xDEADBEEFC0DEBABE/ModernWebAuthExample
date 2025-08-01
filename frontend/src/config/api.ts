// API configuration - intelligent access method detection
function getApiBaseUrl() {
  // Use environment variable if set
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL;
  }
  
  // When running on client side, intelligently choose based on current domain
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    const protocol = window.location.protocol;
    
    // If ngrok domain (contains .ngrok), use same domain (via Next.js proxy)
    if (hostname.includes('.ngrok')) {
      return `${protocol}//${hostname}`;
    }
    
    // If localhost access, use localhost API
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return `${protocol}//localhost:3001`;
    }
    
    // If IP address access, use same IP's API
    return `${protocol}//${hostname}:3001`;
  }
  
  // Default value for server-side rendering
  return 'http://localhost:3001';
}

export const API_BASE_URL = getApiBaseUrl();

export const API_ENDPOINTS = {
  passkey: {
    registerStart: `${API_BASE_URL}/api/passkey/register/start`,
    registerVerify: `${API_BASE_URL}/api/passkey/register/verify`,
    authenticateStart: `${API_BASE_URL}/api/passkey/authenticate/start`,
    authenticateVerify: `${API_BASE_URL}/api/passkey/authenticate/verify`,
  },
  magiclink: {
    send: `${API_BASE_URL}/api/magiclink/send`,
    verify: `${API_BASE_URL}/api/magiclink/verify`,
  },
  otp: {
    send: `${API_BASE_URL}/api/otp/send`,
    verify: `${API_BASE_URL}/api/otp/verify`,
  },
  qrcode: {
    session: `${API_BASE_URL}/api/qrcode/session`,
    status: (sessionId: string) => `${API_BASE_URL}/api/qrcode/status/${sessionId}`,
    authenticate: `${API_BASE_URL}/api/qrcode/authenticate`,
  },
  auth: {
    google: `${API_BASE_URL}/api/auth/google`,
    github: `${API_BASE_URL}/api/auth/github`,
    microsoft: `${API_BASE_URL}/api/auth/microsoft`,
    facebook: `${API_BASE_URL}/api/auth/facebook`,
    user: `${API_BASE_URL}/api/auth/user`,
    logout: `${API_BASE_URL}/api/auth/logout`,
    config: `${API_BASE_URL}/api/auth/config`,
  },
};