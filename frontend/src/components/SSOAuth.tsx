"use client";

import { useState, useEffect } from "react";
import { API_ENDPOINTS } from "@/config/api";

interface User {
  id: string;
  name: string;
  email: string;
  provider: string;
  photo?: string;
}

interface OAuthConfig {
  configured: boolean;
  clientId: string;
}

interface ConfigResponse {
  providers: {
    google: OAuthConfig;
    github: OAuthConfig;
    microsoft: OAuthConfig;
    facebook: OAuthConfig;
  };
}

export default function SSOAuth() {
  const [status, setStatus] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [config, setConfig] = useState<ConfigResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuthStatus();
    loadOAuthConfig();
    handleAuthCallback();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const response = await fetch(API_ENDPOINTS.auth.user, {
        credentials: 'include'
      });
      const data = await response.json();
      // Only show SSO authentication status, not other auth methods
      if (data.authenticated && data.user.provider) {
        setUser(data.user);
        setStatus(`Welcome back, ${data.user.name}!`);
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadOAuthConfig = async () => {
    try {
      const response = await fetch(API_ENDPOINTS.auth.config);
      const data = await response.json();
      setConfig(data);
    } catch (error) {
      console.error('Error loading OAuth config:', error);
    }
  };

  const handleAuthCallback = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const authSuccess = urlParams.get('auth');
    const provider = urlParams.get('provider');
    const userName = urlParams.get('user');
    const error = urlParams.get('error');

    if (authSuccess === 'success' && provider && userName) {
      setStatus(`Successfully authenticated with ${provider}!`);
      checkAuthStatus();
      // Clean up URL
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (error) {
      setStatus(`Authentication failed: ${error}`);
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  };

  const handleSSOLogin = async (provider: string) => {
    try {
      setStatus(`Redirecting to ${provider}...`);
      window.location.href = API_ENDPOINTS.auth[provider as keyof typeof API_ENDPOINTS.auth];
    } catch (error) {
      setStatus(`Error: ${error}`);
    }
  };

  const handleLogout = async () => {
    try {
      const response = await fetch(API_ENDPOINTS.auth.logout, {
        method: 'POST',
        credentials: 'include'
      });
      
      if (response.ok) {
        setUser(null);
        setStatus('Logged out successfully');
      }
    } catch (error) {
      setStatus('Error logging out');
    }
  };

  const providers = [
    { id: "google", name: "Google", color: "bg-red-500 hover:bg-red-600", icon: "🔴" },
    { id: "github", name: "GitHub", color: "bg-gray-600 hover:bg-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600", icon: "⚫" },
    { id: "microsoft", name: "Microsoft", color: "bg-blue-600 hover:bg-blue-700", icon: "🔵" },
    { id: "facebook", name: "Facebook", color: "bg-blue-500 hover:bg-blue-600", icon: "🔵" },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-center items-center p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2">Loading...</span>
        </div>
      </div>
    );
  }

  if (user) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold mb-4">SSO Authentication</h2>
          <div className="bg-green-100 dark:bg-green-900/20 border border-green-300 dark:border-green-700 rounded-lg p-4">
            <div className="flex items-center space-x-4">
              {user.photo && (
                <img 
                  src={user.photo} 
                  alt="Profile" 
                  className="w-12 h-12 rounded-full"
                />
              )}
              <div>
                <h3 className="font-semibold text-green-800 dark:text-green-200">Authentication Successful!</h3>
                <p className="text-green-700 dark:text-green-300">Signed in as <strong>{user.name}</strong></p>
                <p className="text-sm text-green-600 dark:text-green-400">
                  Provider: {user.provider ? user.provider.charAt(0).toUpperCase() + user.provider.slice(1) : 'Unknown'}
                </p>
                {user.email && (
                  <p className="text-sm text-green-600 dark:text-green-400">Email: {user.email}</p>
                )}
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm"
            >
              Sign Out
            </button>
          </div>
        </div>

        <div className="mt-6 p-4 bg-gray-100 dark:bg-gray-700 rounded-lg">
          <h3 className="font-semibold mb-2">Authentication Details:</h3>
          <ul className="text-sm space-y-1 text-gray-600 dark:text-gray-300">
            <li>✅ OAuth2 flow completed successfully</li>
            <li>✅ User profile retrieved from {user.provider}</li>
            <li>✅ Session established and secured</li>
            <li>✅ No passwords stored or transmitted</li>
          </ul>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-4">Single Sign-On (SSO)</h2>
        <p className="text-gray-600 mb-6">
          SSO allows you to use your existing accounts from major providers to sign in. 
          No need to create new passwords - just use your Google, GitHub, or other accounts.
        </p>
      </div>

      <div className="space-y-3">
        {providers.map((provider) => {
          const isConfigured = config?.providers[provider.id as keyof typeof config.providers]?.configured;
          return (
            <div key={provider.id} className="relative">
              <button
                onClick={() => handleSSOLogin(provider.id)}
                disabled={!isConfigured}
                className={`w-full text-white px-6 py-3 rounded-lg flex items-center justify-center gap-3 ${
                  isConfigured 
                    ? provider.color
                    : 'bg-gray-400 cursor-not-allowed'
                }`}
              >
                <span>{provider.icon}</span>
                <span>Continue with {provider.name}</span>
                {!isConfigured && (
                  <span className="text-xs">(Not Configured)</span>
                )}
              </button>
              {!isConfigured && (
                <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  OAuth credentials not configured for {provider.name}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {status && (
        <div className="p-4 rounded-lg bg-blue-100 text-blue-800">
          {status}
        </div>
      )}

      <div className="mt-6 p-4 bg-gray-100 dark:bg-gray-700 rounded-lg">
        <h3 className="font-semibold mb-2">How OAuth2/SSO works:</h3>
        <ol className="list-decimal list-inside space-y-1 text-sm text-gray-600 dark:text-gray-300">
          <li>Click on a provider (e.g., Google)</li>
          <li>You're redirected to the provider's login page</li>
          <li>After login, the provider sends a token back to our app</li>
          <li>We verify the token and create a session</li>
          <li>No passwords are shared with our application</li>
        </ol>
      </div>

      {config && (
        <div className="p-4 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg">
          <h3 className="font-semibold mb-2 text-yellow-800 dark:text-yellow-200">OAuth Configuration Status:</h3>
          <div className="space-y-1 text-sm">
            {Object.entries(config.providers).map(([provider, conf]) => (
              <div key={provider} className="flex items-center gap-2">
                <span className={conf.configured ? '✅' : '❌'}></span>
                <span className="capitalize">{provider}:</span>
                <span className={conf.configured ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}>
                  {conf.configured ? 'Configured' : 'Not configured'}
                </span>
              </div>
            ))}
          </div>
          {Object.values(config.providers).some(p => !p.configured) && (
            <p className="text-xs text-yellow-700 dark:text-yellow-300 mt-2">
              <strong>Note:</strong> Configure OAuth credentials in your .env file to enable providers. 
              Check the setup documentation for detailed instructions.
            </p>
          )}
        </div>
      )}
    </div>
  );
}