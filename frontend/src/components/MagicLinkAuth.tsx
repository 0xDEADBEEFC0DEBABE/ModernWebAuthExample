"use client";

import { useState } from "react";
import { API_ENDPOINTS } from "@/config/api";
import SimulatedNotifications, { addSimulatedNotification } from './SimulatedNotifications';

export default function MagicLinkAuth() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [allowMultipleUse, setAllowMultipleUse] = useState(false);

  const handleSendMagicLink = async () => {
    try {
      setIsLoading(true);
      setStatus("Sending magic link...");
      
      const resp = await fetch(API_ENDPOINTS.magiclink.send, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, allowMultipleUse }),
      });
      
      const result = await resp.json();
      
      if (result.success && result.magicLink) {
        // Create simulated email
        const emailContent = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Magic Link - Auth Showcase</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 28px;">🔐 Your Magic Link</h1>
        <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">Secure passwordless login</p>
    </div>
    
    <div style="background: white; padding: 30px; border: 1px solid #ddd; border-top: none; border-radius: 0 0 10px 10px;">
        <h2 style="color: #333; margin-top: 0;">Welcome back!</h2>
        
        <p>You requested a magic link to sign in to <strong>Auth Showcase</strong>. Click the button below to authenticate instantly:</p>
        
        <div style="text-align: center; margin: 30px 0;">
            <a href="${result.magicLink}" 
               style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                      color: white; 
                      padding: 15px 30px; 
                      text-decoration: none; 
                      border-radius: 25px; 
                      font-weight: bold;
                      display: inline-block;
                      box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);">
                🪄 Authenticate with Magic Link
            </a>
        </div>
        
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #495057;">🔒 Security Information</h3>
            <ul style="margin: 0; padding-left: 20px; color: #6c757d;">
                <li>This link is valid for <strong>15 minutes</strong></li>
                <li>It can only be used <strong>once</strong></li>
                <li>This email was sent to: <strong>${email}</strong></li>
                <li>Generated at: <strong>${new Date().toLocaleString()}</strong></li>
            </ul>
        </div>
        
        <p style="font-size: 14px; color: #666; border-top: 1px solid #eee; padding-top: 20px; margin-top: 30px;">
            If you didn't request this magic link, please ignore this email. The link will expire automatically.
        </p>
        
        <div style="text-align: center; margin-top: 20px; font-size: 12px; color: #999;">
            © 2024 Auth Showcase Demo - Powered by Magic Links
        </div>
    </div>
</body>
</html>`;

        addSimulatedNotification({
          type: 'email',
          to: email,
          from: 'noreply@authshowcase.demo',
          subject: '🔐 Your Magic Link - Auth Showcase',
          content: emailContent,
          magicLink: result.magicLink
        });
        
        setStatus("Magic link sent! Check the simulated email to sign in.");
        setShowNotifications(true);
        setEmail("");
      } else {
        setStatus("Failed to send magic link. Please try again.");
      }
    } catch (error) {
      setStatus(`Error: ${error}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMagicLinkClick = async (magicLink: string) => {
    try {
      const url = new URL(magicLink);
      const token = url.searchParams.get('token');
      
      if (!token) {
        setStatus('Invalid magic link');
        return;
      }

      const resp = await fetch(`/api/magiclink/verify?token=${token}`);
      const result = await resp.json();
      
      if (result.success) {
        setStatus(`🎉 Successfully authenticated as ${result.email}!`);
        setShowNotifications(false);
      } else {
        setStatus('Magic link authentication failed');
      }
    } catch (error) {
      setStatus(`Authentication error: ${error}`);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-4">Magic Link Authentication</h2>
        <p className="text-gray-600 mb-6">
          Magic links provide passwordless authentication by sending a secure, 
          time-limited link to your email. Click the link to instantly sign in.
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="user@example.com"
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
            <input
              type="checkbox"
              id="allowMultipleUse"
              checked={allowMultipleUse}
              onChange={(e) => setAllowMultipleUse(e.target.checked)}
              className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
            />
            <label htmlFor="allowMultipleUse" className="text-sm text-yellow-700 dark:text-yellow-300">
              <strong>Demo Mode:</strong> Allow multiple uses of magic link
              <br />
              <span className="text-xs opacity-75">
                ⚠️ Enable this if you want to manually copy and test the link multiple times
              </span>
            </label>
          </div>
          
          <div className="flex gap-3">
            <button
              onClick={handleSendMagicLink}
              disabled={!email || isLoading}
              className="flex-1 bg-purple-500 text-white px-6 py-3 rounded-lg hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "Sending..." : "Send Magic Link"}
            </button>
            
            <button
              onClick={() => setShowNotifications(true)}
              className="px-4 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600"
              title="View simulated emails"
            >
              📧
            </button>
          </div>
        </div>

        {status && (
          <div className={`p-4 rounded-lg ${
            status.includes("sent") ? "bg-green-100 text-green-800" : 
            status.includes("Error") || status.includes("Failed") ? "bg-red-100 text-red-800" : 
            "bg-blue-100 text-blue-800"
          }`}>
            {status}
          </div>
        )}
      </div>

      <div className="mt-6 p-4 bg-gray-100 dark:bg-gray-700 rounded-lg">
        <h3 className="font-semibold mb-2">How Magic Links work:</h3>
        <ol className="list-decimal list-inside space-y-1 text-sm text-gray-600 dark:text-gray-300">
          <li>Enter your email address</li>
          <li>We generate a unique, secure token</li>
          <li>The token is sent to your email as a link</li>
          <li>Click the link to verify your email and sign in</li>
          <li>Links expire after 15 minutes for security</li>
        </ol>
      </div>

      <div className="space-y-3">
        <div className="p-4 bg-green-100 dark:bg-green-900/20 rounded-lg">
          <h4 className="font-semibold text-green-800 dark:text-green-200 mb-1">Advantages:</h4>
          <ul className="list-disc list-inside text-sm text-green-700 dark:text-green-300">
            <li>No passwords to remember</li>
            <li>Built-in email verification</li>
            <li>Works on any device with email access</li>
          </ul>
        </div>
        
        <div className="p-4 bg-orange-100 dark:bg-orange-900/20 rounded-lg">
          <h4 className="font-semibold text-orange-800 dark:text-orange-200 mb-1">Considerations:</h4>
          <ul className="list-disc list-inside text-sm text-orange-700 dark:text-orange-300">
            <li>Requires email access</li>
            <li>Can be slower than other methods</li>
            <li>Email delivery delays possible</li>
          </ul>
        </div>
      </div>
      
      <SimulatedNotifications
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
        onMagicLinkClick={handleMagicLinkClick}
      />
    </div>
  );
}