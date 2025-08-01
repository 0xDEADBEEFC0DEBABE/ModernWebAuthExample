"use client";

import { useState } from "react";
import { API_ENDPOINTS } from "@/config/api";
import SimulatedNotifications, { addSimulatedNotification } from './SimulatedNotifications';

export default function OTPAuth() {
  const [contact, setContact] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [status, setStatus] = useState("");
  const [method, setMethod] = useState<"sms" | "email">("sms");
  const [showNotifications, setShowNotifications] = useState(false);
  const [remainingAttempts, setRemainingAttempts] = useState(5);

  const handleSendOTP = async () => {
    try {
      setStatus("Sending OTP...");
      
      const resp = await fetch(API_ENDPOINTS.otp.send, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contact, method }),
      });
      
      const result = await resp.json();
      
      if (result.success && result.otp) {
        setOtpSent(true);
        setRemainingAttempts(5); // Reset attempts for new OTP
        
        if (method === 'sms') {
          // Create simulated SMS
          const smsContent = `Your Auth Showcase verification code is: ${result.otp}\n\nThis code will expire in 5 minutes. Do not share this code with anyone.\n\n- Auth Showcase Team`;
          
          addSimulatedNotification({
            type: 'sms',
            to: contact,
            from: 'Auth Showcase',
            content: smsContent,
            otp: result.otp
          });
        } else {
          // Create simulated email
          const emailContent = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Your OTP Code - Auth Showcase</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
    <div style="background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 28px;">🔐 Your Verification Code</h1>
        <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">Secure one-time password</p>
    </div>
    
    <div style="background: white; padding: 30px; border: 1px solid #ddd; border-top: none; border-radius: 0 0 10px 10px;">
        <h2 style="color: #333; margin-top: 0;">Almost there!</h2>
        
        <p>You requested a verification code for <strong>Auth Showcase</strong>. Use the code below to complete your authentication:</p>
        
        <div style="text-align: center; margin: 30px 0;">
            <div style="background: #f8f9fa; 
                        border: 3px dashed #6366f1; 
                        border-radius: 15px; 
                        padding: 20px; 
                        display: inline-block;
                        min-width: 200px;">
                <p style="margin: 0 0 10px 0; font-size: 14px; color: #666; text-transform: uppercase; letter-spacing: 1px;">Your Code</p>
                <div style="font-family: 'Courier New', monospace; 
                           font-size: 36px; 
                           font-weight: bold; 
                           color: #4f46e5;
                           letter-spacing: 8px;
                           margin: 0;">${result.otp}</div>
            </div>
        </div>
        
        <div style="background: #fef3c7; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b;">
            <h3 style="margin-top: 0; color: #92400e;">⚠️ Important Security Notes</h3>
            <ul style="margin: 0; padding-left: 20px; color: #92400e;">
                <li>This code expires in <strong>5 minutes</strong></li>
                <li>Only use this code on the Auth Showcase website</li>
                <li>Never share this code with anyone</li>
                <li>Sent to: <strong>${contact}</strong></li>
                <li>Generated at: <strong>${new Date().toLocaleString()}</strong></li>
            </ul>
        </div>
        
        <p style="font-size: 14px; color: #666; border-top: 1px solid #eee; padding-top: 20px; margin-top: 30px;">
            If you didn't request this code, please ignore this email or contact our support team.
        </p>
        
        <div style="text-align: center; margin-top: 20px; font-size: 12px; color: #999;">
            © 2024 Auth Showcase Demo - Secure OTP Authentication
        </div>
    </div>
</body>
</html>`;
          
          addSimulatedNotification({
            type: 'email',
            to: contact,
            from: 'security@authshowcase.demo',
            subject: `🔐 Your verification code: ${result.otp}`,
            content: emailContent,
            otp: result.otp
          });
        }
        
        setStatus(`OTP sent to your ${method === "sms" ? "phone" : "email"}! Check the simulated ${method === "sms" ? "SMS" : "email"}.`);
        setShowNotifications(true);
      } else {
        setStatus("Failed to send OTP. Please try again.");
      }
    } catch (error) {
      setStatus(`Error: ${error}`);
    }
  };

  const handleOTPExtract = (extractedOtp: string) => {
    setOtp(extractedOtp);
    setShowNotifications(false);
  };

  const handleVerifyOTP = async () => {
    try {
      setStatus("Verifying OTP...");
      
      const resp = await fetch(API_ENDPOINTS.otp.verify, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contact, otp, method }),
      });
      
      const result = await resp.json();
      
      if (result.success) {
        setStatus("🎉 Authentication successful!");
        setOtpSent(false);
        setContact("");
        setOtp("");
        setRemainingAttempts(5);
      } else {
        if (result.maxAttemptsReached) {
          setStatus("❌ Too many failed attempts. Please request a new OTP.");
          setOtpSent(false);
          setOtp("");
          setRemainingAttempts(5);
        } else if (result.invalidOtp) {
          setRemainingAttempts(result.remainingAttempts || 0);
          setStatus(`❌ ${result.error}`);
          setOtp(""); // Clear the wrong OTP
        } else {
          setStatus(`❌ ${result.error || 'Verification failed. Please try again.'}`);
        }
      }
    } catch (error) {
      setStatus(`❌ Error: ${error}`);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-4">One-Time Password (OTP)</h2>
        <p className="text-gray-600 mb-6">
          OTP authentication sends a temporary code to your phone or email. 
          Enter the code to verify your identity and sign in.
        </p>
      </div>

      <div className="space-y-4">
        <div className="flex gap-4 mb-4">
          <button
            onClick={() => setMethod("sms")}
            className={`flex-1 px-4 py-2 rounded-lg border-2 ${
              method === "sms" 
                ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20" 
                : "border-gray-300"
            }`}
          >
            SMS
          </button>
          <button
            onClick={() => setMethod("email")}
            className={`flex-1 px-4 py-2 rounded-lg border-2 ${
              method === "email" 
                ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20" 
                : "border-gray-300"
            }`}
          >
            Email
          </button>
        </div>

        {!otpSent ? (
          <>
            <div>
              <label className="block text-sm font-medium mb-2">
                {method === "sms" ? "Phone Number" : "Email Address"}
              </label>
              <input
                type={method === "sms" ? "tel" : "email"}
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder={method === "sms" ? "+1234567890" : "user@example.com"}
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleSendOTP}
                disabled={!contact}
                className="flex-1 bg-indigo-500 text-white px-6 py-3 rounded-lg hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Send OTP
              </button>
              
              <button
                onClick={() => setShowNotifications(true)}
                className="px-4 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600"
                title={`View simulated ${method === 'sms' ? 'SMS' : 'emails'}`}
              >
                {method === 'sms' ? '📱' : '📧'}
              </button>
            </div>
          </>
        ) : (
          <>
            <div>
              <label className="block text-sm font-medium mb-2">Enter OTP Code</label>
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                className="w-full px-4 py-2 border rounded-lg text-center text-2xl tracking-widest focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="123456"
                maxLength={6}
              />
            </div>

            <div className="flex gap-4">
              <button
                onClick={handleVerifyOTP}
                disabled={otp.length !== 6}
                className="flex-1 bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Verify OTP
              </button>
              <button
                onClick={() => {
                  setOtpSent(false);
                  setOtp("");
                  setStatus("");
                  setRemainingAttempts(5);
                }}
                className="flex-1 bg-gray-500 text-white px-6 py-3 rounded-lg hover:bg-gray-600"
              >
                Cancel
              </button>
            </div>

            <div className="text-center space-y-2">
              {remainingAttempts < 5 && (
                <p className="text-sm text-orange-600 dark:text-orange-400">
                  ⚠️ Remaining attempts: {remainingAttempts}
                </p>
              )}
              <button
                onClick={handleSendOTP}
                className="w-full text-blue-500 hover:text-blue-600 text-sm"
              >
                Resend OTP
              </button>
            </div>
          </>
        )}

        {status && (
          <div className={`p-4 rounded-lg ${
            status.includes("successful") || status.includes("sent") ? "bg-green-100 text-green-800" : 
            status.includes("Error") || status.includes("Invalid") || status.includes("Failed") ? "bg-red-100 text-red-800" : 
            "bg-blue-100 text-blue-800"
          }`}>
            {status}
          </div>
        )}
      </div>

      <div className="mt-6 p-4 bg-gray-100 dark:bg-gray-700 rounded-lg">
        <h3 className="font-semibold mb-2">How OTP works:</h3>
        <ol className="list-decimal list-inside space-y-1 text-sm text-gray-600 dark:text-gray-300">
          <li>Enter your phone number or email</li>
          <li>We send a 6-digit code</li>
          <li>Enter the code within 5 minutes</li>
          <li>Code can only be used once</li>
          <li>New code generated for each login</li>
        </ol>
      </div>
      
      <SimulatedNotifications
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
        onOTPExtract={handleOTPExtract}
      />
    </div>
  );
}