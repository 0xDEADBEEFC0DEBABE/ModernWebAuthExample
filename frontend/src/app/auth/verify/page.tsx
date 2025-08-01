"use client";

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';

export default function VerifyPage() {
  const [status, setStatus] = useState('Verifying...');
  const [isLoading, setIsLoading] = useState(true);
  const searchParams = useSearchParams();
  const router = useRouter();
  
  useEffect(() => {
    const verifyToken = async () => {
      const token = searchParams?.get('token');
      
      console.log('=== FRONTEND VERIFY ===');
      console.log('Full URL:', window.location.href);
      console.log('Token from URL:', token ? token.substring(0, 50) + '...' : 'NO TOKEN');
      
      if (!token) {
        console.log('ERROR: No token found in URL');
        setStatus('❌ Invalid verification link - no token found');
        setIsLoading(false);
        return;
      }
      
      try {
        const apiUrl = `/api/magiclink/verify?token=${encodeURIComponent(token)}`;
        console.log('Calling API:', apiUrl.substring(0, 100) + '...');
        
        const response = await fetch(apiUrl);
        console.log('Response status:', response.status);
        
        const result = await response.json();
        console.log('Response data:', result);
        
        if (result.success) {
          setStatus(`🎉 Successfully authenticated as ${result.email}!`);
          setTimeout(() => {
            router.push('/');
          }, 2000);
        } else {
          setStatus(`❌ Authentication failed: ${result.error}`);
        }
      } catch (error) {
        console.log('Frontend error:', error);
        setStatus(`❌ Verification error: ${error}`);
      } finally {
        setIsLoading(false);
      }
    };
    
    verifyToken();
  }, [searchParams, router]);
  
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
      <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
        <div className="text-center">
          <div className="mb-6">
            {isLoading ? (
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto"></div>
            ) : (
              <div className="text-4xl mb-4">
                {status.includes('Successfully') ? '🎉' : '❌'}
              </div>
            )}
          </div>
          
          <h1 className="text-2xl font-bold mb-4">Magic Link Verification</h1>
          
          <p className={`text-lg ${
            status.includes('Successfully') 
              ? 'text-green-600 dark:text-green-400' 
              : status.includes('❌') 
                ? 'text-red-600 dark:text-red-400'
                : 'text-blue-600 dark:text-blue-400'
          }`}>
            {status}
          </p>
          
          {status.includes('Successfully') && (
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-4">
              Redirecting to home page...
            </p>
          )}
          
          {status.includes('❌') && (
            <div className="mt-6">
              <button
                onClick={() => router.push('/')}
                className="bg-purple-500 text-white px-6 py-2 rounded-lg hover:bg-purple-600"
              >
                Return to Home
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}