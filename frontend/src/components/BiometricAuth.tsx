"use client";

import { useState, useEffect } from "react";

export default function BiometricAuth() {
  const [status, setStatus] = useState("");
  const [isSupported, setIsSupported] = useState(false);
  const [username, setUsername] = useState("");

  useEffect(() => {
    if (window.PublicKeyCredential) {
      setIsSupported(true);
    }
  }, []);

  const handleBiometricAuth = async () => {
    if (!isSupported) {
      setStatus("Biometric authentication not supported on this device");
      return;
    }

    try {
      setStatus("Initializing biometric authentication...");
      
      const available = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
      
      if (!available) {
        setStatus("No biometric authenticator available on this device");
        return;
      }

      setStatus("Demo: Simulating biometric authentication...");
      
      // Simulate 5-second biometric authentication process
      let countdown = 5;
      const countdownInterval = setInterval(() => {
        setStatus(`Demo: Authenticating... (${countdown}s remaining)`);
        countdown--;
        
        if (countdown < 0) {
          clearInterval(countdownInterval);
          setStatus(`✅ Demo authentication successful! (User: ${username})`);
        }
      }, 1000);
      
    } catch (error) {
      setStatus(`Error: ${error}`);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-4">Biometric Authentication</h2>
        <div className="mb-6">
          <p className="text-gray-600 mb-4">
            Use your device's built-in biometric sensors (fingerprint, face recognition, etc.) 
            for quick and secure authentication without passwords.
          </p>
          <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
            <div className="flex items-start gap-3">
              <span className="text-yellow-600 text-xl">⚠️</span>
              <div>
                <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200 mb-1">
                  Demo Mode: This is a simulated biometric authentication
                </p>
                <p className="text-xs text-yellow-700 dark:text-yellow-300">
                  This demo waits 5 seconds and automatically passes. For real biometric authentication, 
                  use the <strong>Passkey</strong> method which supports actual device biometrics.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Username</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter username"
          />
        </div>

        <button
          onClick={handleBiometricAuth}
          disabled={!username}
          className="w-full bg-teal-500 text-white px-6 py-3 rounded-lg hover:bg-teal-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.39-2.823 1.07-4" />
          </svg>
          Authenticate with Biometric
        </button>

        {status && (
          <div className={`p-4 rounded-lg ${
            status.includes("successful") ? "bg-green-100 text-green-800" : 
            status.includes("Error") || status.includes("not supported") || status.includes("No biometric") ? "bg-red-100 text-red-800" : 
            "bg-blue-100 text-blue-800"
          }`}>
            {status}
          </div>
        )}

        {!isSupported && (
          <div className="p-4 rounded-lg bg-yellow-100 text-yellow-800">
            Your browser doesn't support Web Authentication API required for biometric authentication.
          </div>
        )}
      </div>

      <div className="mt-6 p-4 bg-gray-100 dark:bg-gray-700 rounded-lg">
        <h3 className="font-semibold mb-2">Supported Biometric Methods:</h3>
        <div className="grid grid-cols-2 gap-4 mt-3">
          <div className="flex items-center gap-2">
            <span className="text-2xl">👆</span>
            <span className="text-sm">Touch ID / Fingerprint</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">😊</span>
            <span className="text-sm">Face ID / Face Recognition</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">👁️</span>
            <span className="text-sm">Iris Scan</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">🔢</span>
            <span className="text-sm">Device PIN/Pattern</span>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="p-4 bg-green-100 dark:bg-green-900/20 rounded-lg">
          <h4 className="font-semibold text-green-800 dark:text-green-200 mb-1">Security Benefits:</h4>
          <ul className="list-disc list-inside text-sm text-green-700 dark:text-green-300">
            <li>Biometric data never leaves your device</li>
            <li>Cannot be stolen or guessed like passwords</li>
            <li>Quick and convenient authentication</li>
            <li>Unique to each individual</li>
          </ul>
        </div>
      </div>
    </div>
  );
}