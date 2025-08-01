"use client";

import { useState, useEffect } from "react";
import QRCode from "react-qr-code";
import { API_ENDPOINTS, API_BASE_URL } from "@/config/api";
import SimulatedMobileScanner from './SimulatedMobileScanner';

export default function QRCodeAuth() {
  const [sessionId, setSessionId] = useState("");
  const [status, setStatus] = useState("");
  const [isPolling, setIsPolling] = useState(false);
  const [showMobileScanner, setShowMobileScanner] = useState(false);

  const generateSession = async () => {
    try {
      setStatus("Generating QR code...");
      console.log('=== QR CODE FRONTEND REQUEST ===');
      console.log('API endpoint:', API_ENDPOINTS.qrcode.session);
      
      const resp = await fetch(API_ENDPOINTS.qrcode.session, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        }
      });
      
      console.log('Response status:', resp.status);
      console.log('Response headers:', Object.fromEntries(resp.headers.entries()));
      
      if (!resp.ok) {
        const errorText = await resp.text();
        console.error('Response error:', errorText);
        throw new Error(`HTTP ${resp.status}: ${errorText}`);
      }
      
      const data = await resp.json();
      console.log('Response data:', data);
      
      setSessionId(data.sessionId);
      setStatus("Scan QR code with your mobile app");
      setIsPolling(true);
    } catch (error) {
      console.error('QR Code generation error:', error);
      setStatus(`Error: ${error.message || error}`);
    }
  };

  useEffect(() => {
    if (!sessionId) {
      generateSession();
    }
  }, []);

  useEffect(() => {
    if (!isPolling || !sessionId) return;

    const interval = setInterval(async () => {
      try {
        const resp = await fetch(API_ENDPOINTS.qrcode.status(sessionId));
        const data = await resp.json();
        
        if (data.authenticated) {
          setStatus("Authentication successful!");
          setIsPolling(false);
        }
      } catch (error) {
        console.error("Polling error:", error);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [isPolling, sessionId]);

  const qrData = JSON.stringify({
    action: "authenticate",
    sessionId: sessionId,
    timestamp: Date.now(),
    server: API_BASE_URL
  });

  const handleMobileScan = async (scannedSessionId: string) => {
    try {
      const resp = await fetch(API_ENDPOINTS.qrcode.authenticate, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          sessionId: scannedSessionId, 
          userId: 'demo-user-zhang-san' 
        })
      });
      
      const result = await resp.json();
      if (result.success) {
        setStatus('🎉 Mobile authentication successful!');
        setIsPolling(false);
      }
    } catch (error) {
      console.error('Mobile authentication error:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-4">QR Code Authentication</h2>
        <p className="text-gray-600 mb-6">
          Scan the QR code with your authenticated mobile device to sign in instantly. 
          Perfect for desktop login using your mobile device.
        </p>
      </div>

      <div className="flex flex-col items-center space-y-6">
        {sessionId && (
          <div className="p-8 bg-white rounded-xl shadow-lg">
            <QRCode value={qrData} size={256} />
          </div>
        )}

        <div className="flex gap-4">
          <button
            onClick={generateSession}
            className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600"
          >
            Generate New QR Code
          </button>
          
          <button
            onClick={() => setShowMobileScanner(true)}
            disabled={!sessionId}
            className="bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            📱 Simulate Mobile Scan
          </button>
        </div>

        {status && (
          <div className={`p-4 rounded-lg ${
            status.includes("successful") ? "bg-green-100 text-green-800" : 
            status.includes("Error") ? "bg-red-100 text-red-800" : 
            "bg-blue-100 text-blue-800"
          }`}>
            {status}
          </div>
        )}
      </div>

      <div className="mt-6 p-4 bg-gray-100 dark:bg-gray-700 rounded-lg">
        <h3 className="font-semibold mb-2">How QR Code Authentication works:</h3>
        <ol className="list-decimal list-inside space-y-1 text-sm text-gray-600 dark:text-gray-300">
          <li>QR code contains a unique session identifier</li>
          <li>Scan with an authenticated mobile app</li>
          <li>Mobile app confirms your identity</li>
          <li>Desktop browser automatically signs in</li>
          <li>Session expires after 5 minutes for security</li>
        </ol>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
          <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">Common Use Cases:</h4>
          <ul className="list-disc list-inside text-sm text-blue-700 dark:text-blue-300">
            <li>WhatsApp Web login</li>
            <li>Discord desktop login</li>
            <li>Banking apps</li>
            <li>Cryptocurrency wallets</li>
          </ul>
        </div>
        
        <div className="p-4 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
          <h4 className="font-semibold text-purple-800 dark:text-purple-200 mb-2">Security Features:</h4>
          <ul className="list-disc list-inside text-sm text-purple-700 dark:text-purple-300">
            <li>Time-limited sessions</li>
            <li>Encrypted data in QR code</li>
            <li>One-time use only</li>
            <li>Device verification required</li>
          </ul>
        </div>
      </div>
      
      <SimulatedMobileScanner
        isOpen={showMobileScanner}
        onClose={() => setShowMobileScanner(false)}
        qrData={qrData}
        onScanComplete={handleMobileScan}
      />
    </div>
  );
}