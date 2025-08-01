"use client";

import { useState } from "react";
import PasskeyAuth from "@/components/PasskeyAuth";
import SSOAuth from "@/components/SSOAuth";
import MagicLinkAuth from "@/components/MagicLinkAuth";
import OTPAuth from "@/components/OTPAuth";
import BiometricAuth from "@/components/BiometricAuth";
import QRCodeAuth from "@/components/QRCodeAuth";

const authMethods = [
  { id: "passkey", name: "Passkey (WebAuthn)", component: PasskeyAuth },
  { id: "sso", name: "SSO (OAuth2)", component: SSOAuth },
  { id: "magiclink", name: "Magic Link", component: MagicLinkAuth },
  { id: "otp", name: "OTP (SMS/Email)", component: OTPAuth },
  { id: "biometric", name: "Biometric", component: BiometricAuth },
  { id: "qrcode", name: "QR Code", component: QRCodeAuth },
];

export default function Home() {
  const [selectedMethod, setSelectedMethod] = useState("passkey");

  const SelectedComponent = authMethods.find(m => m.id === selectedMethod)?.component || PasskeyAuth;

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-2">
          Modern Authentication Methods
        </h1>
        <p className="text-gray-600 text-center mb-8">
          Explore various passwordless authentication methods
        </p>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          {authMethods.map((method) => (
            <button
              key={method.id}
              onClick={() => setSelectedMethod(method.id)}
              className={`p-4 rounded-lg border-2 transition-all ${
                selectedMethod === method.id
                  ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                  : "border-gray-300 hover:border-gray-400"
              }`}
            >
              <span className="text-sm font-medium">{method.name}</span>
            </button>
          ))}
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
          <SelectedComponent />
        </div>
      </div>
    </main>
  );
}