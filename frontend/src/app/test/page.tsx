"use client";

import { useState } from "react";
import { API_BASE_URL } from "@/config/api";

export default function TestPage() {
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string>("");

  const testBackend = async () => {
    try {
      setError("");
      setResult(null);
      
      // Test 1: Basic connection
      const healthResp = await fetch(`${API_BASE_URL}/api/health`);
      const healthData = await healthResp.json();
      
      // Test 2: WebAuthn support
      const webauthnSupport = {
        isSecureContext: window.isSecureContext,
        hasCredentials: 'credentials' in navigator,
        hasPublicKeyCredential: 'PublicKeyCredential' in window,
        platformAuthenticator: false
      };
      
      if (window.PublicKeyCredential) {
        webauthnSupport.platformAuthenticator = 
          await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
      }
      
      setResult({
        backend: healthData,
        webauthn: webauthnSupport,
        apiUrl: API_BASE_URL,
        origin: window.location.origin,
        userAgent: navigator.userAgent
      });
      
    } catch (err: any) {
      setError(err.message || 'Unknown error');
      console.error('Test error:', err);
    }
  };

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Debug Page</h1>
        
        <button
          onClick={testBackend}
          className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 mb-6"
        >
          Test Connection & WebAuthn Support
        </button>
        
        {error && (
          <div className="p-4 bg-red-100 text-red-800 rounded-lg mb-6">
            <strong>Error:</strong> {error}
          </div>
        )}
        
        {result && (
          <div className="space-y-6">
            <div className="p-4 bg-gray-100 rounded-lg">
              <h2 className="font-bold mb-2">Backend Connection:</h2>
              <pre className="text-sm">{JSON.stringify(result.backend, null, 2)}</pre>
            </div>
            
            <div className="p-4 bg-gray-100 rounded-lg">
              <h2 className="font-bold mb-2">WebAuthn Support:</h2>
              <pre className="text-sm">{JSON.stringify(result.webauthn, null, 2)}</pre>
            </div>
            
            <div className="p-4 bg-gray-100 rounded-lg">
              <h2 className="font-bold mb-2">Configuration:</h2>
              <p>API URL: {result.apiUrl}</p>
              <p>Origin: {result.origin}</p>
              <p>User Agent: {result.userAgent}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}