"use client";

import { useState, useEffect } from "react";
import QRCode from "react-qr-code";

interface SimulatedMobileScannerProps {
  isOpen: boolean;
  onClose: () => void;
  qrData: string;
  onScanComplete: (sessionId: string) => void;
}

interface QRData {
  action: string;
  sessionId: string;
  timestamp: number;
  server: string;
}

export default function SimulatedMobileScanner({
  isOpen,
  onClose,
  qrData,
  onScanComplete
}: SimulatedMobileScannerProps) {
  const [scanStage, setScanStage] = useState<'camera' | 'scanning' | 'confirming' | 'success'>('camera');
  const [parsedData, setParsedData] = useState<QRData | null>(null);
  const [userInfo] = useState({
    name: "John Doe",
    avatar: "👤",
    deviceName: "iPhone 15 Pro"
  });

  useEffect(() => {
    if (isOpen) {
      setScanStage('camera');
      setParsedData(null);
    }
  }, [isOpen]);

  const handleScan = () => {
    setScanStage('scanning');
    
    // Simulate scanning delay
    setTimeout(() => {
      try {
        const data = JSON.parse(qrData) as QRData;
        setParsedData(data);
        setScanStage('confirming');
      } catch {
        setScanStage('camera');
      }
    }, 2000);
  };

  const handleConfirm = async () => {
    if (!parsedData) return;
    
    setScanStage('success');
    
    // Simulate authentication API call
    setTimeout(() => {
      onScanComplete(parsedData.sessionId);
      onClose();
    }, 1500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-sm mx-4 overflow-hidden">
        {/* Phone Status Bar */}
        <div className="bg-black text-white text-xs px-4 py-2 flex justify-between items-center rounded-t-3xl">
          <span>📶 Carrier</span>
          <span>{new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
          <span>🔋 87%</span>
        </div>

        {/* App Header */}
        <div className="bg-blue-600 text-white p-4 flex items-center gap-3">
          <button 
            onClick={onClose}
            className="text-white text-xl"
          >
            ←
          </button>
          <div className="flex-1 text-center">
            <h1 className="font-semibold">Auth Showcase</h1>
            <p className="text-sm opacity-90">QR Scanner</p>
          </div>
          <div className="w-6"></div>
        </div>

        {/* Scanner Content */}
        <div className="p-4 min-h-[500px] flex flex-col">
          {scanStage === 'camera' && (
            <div className="flex-1 flex flex-col items-center justify-center">
              <div className="relative mb-6">
                <div className="w-64 h-64 border-2 border-blue-500 rounded-2xl bg-gray-100 dark:bg-gray-700 flex items-center justify-center overflow-hidden">
                  {qrData && (
                    <div className="scale-75">
                      <QRCode value={qrData} size={200} />
                    </div>
                  )}
                  <div className="absolute inset-0 border-4 border-blue-500 rounded-2xl opacity-50"></div>
                  <div className="absolute top-4 left-4 w-6 h-6 border-t-4 border-l-4 border-blue-500 rounded-tl-lg"></div>
                  <div className="absolute top-4 right-4 w-6 h-6 border-t-4 border-r-4 border-blue-500 rounded-tr-lg"></div>
                  <div className="absolute bottom-4 left-4 w-6 h-6 border-b-4 border-l-4 border-blue-500 rounded-bl-lg"></div>
                  <div className="absolute bottom-4 right-4 w-6 h-6 border-b-4 border-r-4 border-blue-500 rounded-br-lg"></div>
                </div>
              </div>
              
              <p className="text-center text-gray-600 dark:text-gray-400 mb-4">
                Place QR code within the frame for automatic scanning
              </p>
              
              <button
                onClick={handleScan}
                className="bg-blue-600 text-white px-8 py-3 rounded-full font-semibold hover:bg-blue-700"
              >
                Simulate Scan
              </button>
            </div>
          )}

          {scanStage === 'scanning' && (
            <div className="flex-1 flex flex-col items-center justify-center">
              <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-6"></div>
              <p className="text-lg font-semibold mb-2">Scanning...</p>
              <p className="text-gray-600 dark:text-gray-400 text-center">
                Keep QR code clearly visible
              </p>
            </div>
          )}

          {scanStage === 'confirming' && parsedData && (
            <div className="flex-1 flex flex-col">
              <div className="text-center mb-6">
                <div className="text-4xl mb-4">✅</div>
                <h2 className="text-xl font-semibold mb-2">Scan Successful</h2>
                <p className="text-gray-600 dark:text-gray-400">
                  Confirm login to Auth Showcase
                </p>
              </div>

              <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4 mb-6">
                <h3 className="font-semibold mb-3">Login Information</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Website:</span>
                    <span>Auth Showcase Demo</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Time:</span>
                    <span>{new Date(parsedData.timestamp).toLocaleString('en-US')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Device:</span>
                    <span>{userInfo.deviceName}</span>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 mb-6">
                <div className="flex items-center gap-3">
                  <div className="text-2xl">{userInfo.avatar}</div>
                  <div>
                    <p className="font-semibold">{userInfo.name}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Will login as this user</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-auto">
                <button
                  onClick={() => setScanStage('camera')}
                  className="flex-1 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 py-3 rounded-full font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirm}
                  className="flex-1 bg-blue-600 text-white py-3 rounded-full font-semibold hover:bg-blue-700"
                >
                  Confirm Login
                </button>
              </div>
            </div>
          )}

          {scanStage === 'success' && (
            <div className="flex-1 flex flex-col items-center justify-center">
              <div className="text-6xl mb-6">🎉</div>
              <h2 className="text-2xl font-semibold mb-4">Login Successful!</h2>
              <p className="text-center text-gray-600 dark:text-gray-400">
                You have successfully logged in to the desktop
              </p>
              <div className="mt-6 flex items-center gap-2 text-sm text-gray-500">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                Redirecting...
              </div>
            </div>
          )}
        </div>

        {/* Bottom Safe Area */}
        <div className="h-8 bg-white dark:bg-gray-800 rounded-b-3xl"></div>
      </div>
    </div>
  );
}