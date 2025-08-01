"use client";

import { useState, useEffect } from "react";
import { startAuthentication, startRegistration } from "@simplewebauthn/browser";
import { API_ENDPOINTS } from "@/config/api";

export default function PasskeyAuth() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [browserInfo, setBrowserInfo] = useState<string>("");
  const [authenticatorType, setAuthenticatorType] = useState<"any" | "platform" | "cross-platform">("any");

  useEffect(() => {
    const checkBrowser = async () => {
      const ua = navigator.userAgent;
      const isIOS = /iPhone|iPad|iPod/.test(ua);
      const isChrome = /CriOS/.test(ua);
      const isSafari = /Safari/.test(ua) && !/Chrome/.test(ua);
      const isMac = /Mac/.test(ua);
      
      console.log('Browser check:', { ua, isIOS, isChrome, isSafari, isMac });
      console.log('Secure context:', window.isSecureContext);
      console.log('PublicKeyCredential:', !!window.PublicKeyCredential);
      
      if (isIOS && isChrome) {
        setBrowserInfo("iOS Chrome detected - Please use Safari for Passkey support");
        return;
      } else if (isIOS && !isSafari) {
        setBrowserInfo("Please use Safari on iOS for Passkey support");
        return;
      }
      
      // Check WebAuthn support
      if (!window.PublicKeyCredential) {
        setBrowserInfo("WebAuthn is not supported in this browser");
        return;
      }
      
      // Check secure context
      if (!window.isSecureContext) {
        const hostname = window.location.hostname;
        if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
          setBrowserInfo("WebAuthn requires HTTPS when using IP addresses. Please use localhost or HTTPS.");
        } else {
          setBrowserInfo("WebAuthn requires a secure context (HTTPS or localhost)");
        }
        return;
      }
      
      // Check if platform authenticator is available
      try {
        if (window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable) {
          const available = await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
          console.log('Platform authenticator available:', available);
          
          if (!available) {
            setBrowserInfo("No platform authenticator (Touch ID/Face ID) available");
            return;
          }
        }
      } catch (error) {
        console.error('Error checking platform authenticator:', error);
      }
      
      // If we get here, everything should be supported
      console.log('WebAuthn should be supported');
    };
    
    checkBrowser();
  }, []);

  const handleRegister = async () => {
    try {
      console.log('=== STARTING REGISTRATION ===');
      console.log('Email:', email);
      console.log('Authenticator type:', authenticatorType);
      console.log('API endpoint:', API_ENDPOINTS.passkey.registerStart);
      
      setStatus("Starting registration...");
      
      const resp = await fetch(API_ENDPOINTS.passkey.registerStart, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, authenticatorType }),
      });
      
      console.log('Fetch response status:', resp.status);
      console.log('Fetch response ok:', resp.ok);
      
      if (!resp.ok) {
        const error = await resp.json();
        console.log('Server error response:', error);
        throw new Error(error.error || `HTTP error! status: ${resp.status}`);
      }
      
      const options = await resp.json();
      console.log('=== WebAuthn options received from server ===');
      console.log('Full options object:', JSON.stringify(options, null, 2));
      console.log('About to call startRegistration with authenticatorType:', authenticatorType);
      console.log('WebAuthn options received from server:', JSON.stringify(options, null, 2));
      console.log('AuthenticatorSelection:', options.authenticatorSelection);
      
      setStatus("Calling WebAuthn API...");
      
      // Pass options directly to startRegistration without modification
      const attResp = await startRegistration(options);
      console.log('=== startRegistration completed successfully ===');
      console.log('Registration response:', attResp);
      console.log('Response transports:', attResp.response?.transports);
      
      const verifyResp = await fetch(API_ENDPOINTS.passkey.registerVerify, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, credential: attResp }),
      });
      
      const verifyResult = await verifyResp.json();
      setStatus(verifyResult.success ? "Registration successful!" : "Registration failed");
    } catch (error: any) {
      console.error('Registration error details:', {
        error,
        message: error.message,
        name: error.name,
        stack: error.stack,
        authenticatorType,
        email
      });
      
      console.log('WebAuthn options that were sent to browser:', {
        timestamp: new Date().toISOString()
      });
      
      if (error.message.includes('Failed to fetch')) {
        setStatus(`Cannot connect to backend. Make sure the backend server is running on ${API_ENDPOINTS.passkey.registerStart}`);
      } else if (error.name === 'NotAllowedError') {
        setStatus('Registration cancelled or not allowed by user');
      } else if (error.name === 'InvalidStateError') {
        setStatus('A passkey already exists for this account');
      } else if (error.name === 'NotSupportedError') {
        setStatus('Your device does not support passkeys');
      } else if (error.name === 'NetworkError') {
        setStatus('Network error - check your connection');
      } else if (error.message.includes('could not be completed')) {
        setStatus('WebAuthn operation failed - this may be a cross-device communication issue');
      } else {
        setStatus(`Error: ${error.name}: ${error.message || error}`);
      }
    }
  };

  const handleAuthenticate = async () => {
    try {
      setStatus("Starting authentication...");
      
      const resp = await fetch(API_ENDPOINTS.passkey.authenticateStart, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, authenticatorType }),
      });
      
      const options = await resp.json();
      const attResp = await startAuthentication(options);
      
      const verifyResp = await fetch(API_ENDPOINTS.passkey.authenticateVerify, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, credential: attResp }),
      });
      
      const verifyResult = await verifyResp.json();
      setStatus(verifyResult.success ? "Authentication successful!" : "Authentication failed");
    } catch (error: any) {
      console.error('Authentication error:', error);
      if (error.name === 'NotAllowedError') {
        setStatus('Authentication cancelled or not allowed');
      } else if (error.name === 'InvalidStateError') {
        setStatus('Invalid authentication state');
      } else if (error.name === 'NotSupportedError') {
        setStatus('Your device does not support passkeys');
      } else {
        setStatus(`Error: ${error.message || error}`);
      }
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-4">Passkey Authentication (WebAuthn)</h2>
        <p className="text-gray-600 mb-6">
          Passkeys use cryptographic keys stored on your device (like Face ID, Touch ID, or Windows Hello) 
          for secure, passwordless authentication.
        </p>
      </div>

      <div className="space-y-4">
        {browserInfo && (
          <div className={`p-4 rounded-lg border ${
            browserInfo.includes("✅") 
              ? "bg-green-100 text-green-800 border-green-300" 
              : browserInfo.includes("⚠️") 
                ? "bg-yellow-100 text-yellow-800 border-yellow-300" 
                : "bg-red-100 text-red-800 border-red-300"
          }`}>
            <div className="flex items-center gap-2">
              <span className="text-lg">{browserInfo.includes("✅") ? "✅" : browserInfo.includes("⚠️") ? "⚠️" : "❌"}</span>
              <span className="font-medium">{browserInfo.replace(/[✅⚠️❌]/g, '').trim()}</span>
            </div>
            {browserInfo.includes("HTTPS") && (
              <p className="text-sm mt-2">For production use, deploy to a server with a valid HTTPS certificate.</p>
            )}
          </div>
        )}
        
        <div>
          <label className="block text-sm font-medium mb-2">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="user@example.com"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Authenticator Type</label>
          <div className="space-y-2">
            <label className="flex items-center">
              <input
                type="radio"
                name="authenticatorType"
                value="any"
                checked={authenticatorType === "any"}
                onChange={(e) => setAuthenticatorType(e.target.value as any)}
                className="mr-2"
              />
              <span className="text-sm">
                <strong>Any Authenticator</strong> - Let me choose (Platform or Security Key)
              </span>
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                name="authenticatorType"
                value="platform"
                checked={authenticatorType === "platform"}
                onChange={(e) => setAuthenticatorType(e.target.value as any)}
                className="mr-2"
              />
              <span className="text-sm">
                <strong>This Device</strong> - Windows Hello, Touch ID, Face ID
              </span>
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                name="authenticatorType"
                value="cross-platform"
                checked={authenticatorType === "cross-platform"}
                onChange={(e) => setAuthenticatorType(e.target.value as any)}
                className="mr-2"
              />
              <span className="text-sm">
                <strong>External Device</strong> - iPhone, Android, USB Security Key
              </span>
            </label>
          </div>
        </div>

        <div className="flex gap-4">
          <button
            onClick={() => {
              setIsRegistering(true);
              handleRegister();
            }}
            disabled={!email}
            className="flex-1 bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Register Passkey
          </button>
          <button
            onClick={() => {
              setIsRegistering(false);
              handleAuthenticate();
            }}
            disabled={!email}
            className="flex-1 bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Sign In with Passkey
          </button>
        </div>

        {status && (
          <div className={`p-4 rounded-lg ${
            status.includes("successful") ? "bg-green-100 text-green-800" : 
            status.includes("Error") || status.includes("failed") ? "bg-red-100 text-red-800" : 
            "bg-blue-100 text-blue-800"
          }`}>
            {status}
          </div>
        )}
      </div>

      <div className="mt-6 space-y-4">
        <div className="p-4 bg-gray-100 dark:bg-gray-700 rounded-lg">
          <h3 className="font-semibold mb-2">How it works:</h3>
          <ol className="list-decimal list-inside space-y-1 text-sm text-gray-600 dark:text-gray-300">
            <li>Register: Creates a public/private key pair on your device</li>
            <li>Authenticate: Uses your device's biometric or PIN to unlock the private key</li>
            <li>No passwords are sent over the network</li>
            <li>Each website gets a unique key pair</li>
          </ol>
        </div>

        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <h3 className="font-semibold mb-2 text-blue-800 dark:text-blue-200">Authenticator Types:</h3>
          <div className="space-y-2 text-sm text-blue-700 dark:text-blue-300">
            <div><strong>Platform:</strong> Built into this device (Windows Hello, Touch ID, Face ID)</div>
            <div><strong>Cross-platform:</strong> External devices like phones, tablets, or USB keys</div>
            <div><strong>Any:</strong> Shows all available options - choose iPhone for keychain sync!</div>
          </div>
        </div>

        <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
          <h3 className="font-semibold mb-2 text-green-800 dark:text-green-200">💡 Usage Guide:</h3>
          <div className="text-sm text-green-700 dark:text-green-300 space-y-1">
            <p><strong>✅ Platform:</strong> Windows Hello, Face ID, Touch ID on same device</p>
            <p><strong>✅ Cross-platform:</strong> External devices including iPhone via QR code</p>
            <p><strong>✅ Any:</strong> Shows all available options - recommended for testing</p>
            <p className="font-medium">Cross-device authentication should now work properly!</p>
          </div>
        </div>
      </div>
    </div>
  );
}