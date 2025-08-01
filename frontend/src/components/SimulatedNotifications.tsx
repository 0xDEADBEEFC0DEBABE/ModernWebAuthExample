"use client";

import { useState, useEffect } from "react";

interface EmailNotification {
  id: string;
  type: 'email';
  to: string;
  from: string;
  subject: string;
  content: string;
  timestamp: Date;
  magicLink?: string;
  otp?: string;
}

interface SMSNotification {
  id: string;
  type: 'sms';
  to: string;
  from: string;
  content: string;
  timestamp: Date;
  otp?: string;
}

type Notification = EmailNotification | SMSNotification;

interface SimulatedNotificationsProps {
  isOpen: boolean;
  onClose: () => void;
  onMagicLinkClick?: (link: string) => void;
  onOTPExtract?: (otp: string) => void;
}

export default function SimulatedNotifications({
  isOpen,
  onClose,
  onMagicLinkClick,
  onOTPExtract
}: SimulatedNotificationsProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);

  // Listen to global events to add new notifications
  useEffect(() => {
    const handleNewNotification = (event: CustomEvent<Notification>) => {
      setNotifications(prev => [event.detail, ...prev]);
    };

    window.addEventListener('newNotification' as any, handleNewNotification);
    return () => window.removeEventListener('newNotification' as any, handleNewNotification);
  }, []);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-4xl h-5/6 flex">
        {/* Notifications List */}
        <div className="w-1/3 border-r border-gray-200 dark:border-gray-700 flex flex-col">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">📱 Simulated Notifications</h2>
              <button
                onClick={onClose}
                className="text-gray-500 hover:text-gray-700 text-xl"
              >
                ×
              </button>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Real messages would be sent here
            </p>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                No notifications yet
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  onClick={() => setSelectedNotification(notification)}
                  className={`p-3 border-b border-gray-100 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 ${
                    selectedNotification?.id === notification.id ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-lg">
                      {notification.type === 'email' ? '📧' : '📱'}
                    </span>
                    <span className="text-sm font-medium">
                      {notification.type === 'email' ? 'Email' : 'SMS'}
                    </span>
                    <span className="text-xs text-gray-500 ml-auto">
                      {notification.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    To: {notification.to}
                  </div>
                  {notification.type === 'email' && (
                    <div className="text-sm font-medium mt-1 truncate">
                      {notification.subject}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Notification Content */}
        <div className="flex-1 flex flex-col">
          {selectedNotification ? (
            <>
              <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">
                    {selectedNotification.type === 'email' ? '📧' : '📱'}
                  </span>
                  <div>
                    <h3 className="font-semibold">
                      {selectedNotification.type === 'email' ? 'Email Message' : 'SMS Message'}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {selectedNotification.timestamp.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex-1 p-4 overflow-y-auto">
                {selectedNotification.type === 'email' ? (
                  <EmailContent 
                    notification={selectedNotification}
                    onMagicLinkClick={onMagicLinkClick}
                    onOTPExtract={onOTPExtract}
                  />
                ) : (
                  <SMSContent 
                    notification={selectedNotification}
                    onOTPExtract={onOTPExtract}
                  />
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500">
              Select a notification to view its content
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function EmailContent({ 
  notification, 
  onMagicLinkClick, 
  onOTPExtract 
}: { 
  notification: EmailNotification;
  onMagicLinkClick?: (link: string) => void;
  onOTPExtract?: (otp: string) => void;
}) {
  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-6 font-mono text-sm">
      <div className="mb-4 pb-4 border-b border-gray-200 dark:border-gray-700">
        <div className="grid grid-cols-3 gap-4 text-xs">
          <div><strong>From:</strong> {notification.from}</div>
          <div><strong>To:</strong> {notification.to}</div>
          <div><strong>Date:</strong> {notification.timestamp.toISOString()}</div>
        </div>
        <div className="mt-2">
          <strong>Subject:</strong> {notification.subject}
        </div>
      </div>
      
      <div className="whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: notification.content }} />
      
      {notification.magicLink && (
        <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <p className="text-sm font-medium mb-2">🔗 Magic Link:</p>
          <button
            onClick={() => onMagicLinkClick?.(notification.magicLink!)}
            className="text-blue-600 hover:text-blue-800 underline break-all text-xs"
          >
            {notification.magicLink}
          </button>
          <p className="text-xs text-gray-600 mt-2">
            Click to simulate clicking the magic link
          </p>
        </div>
      )}

      {notification.otp && (
        <div className="mt-6 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
          <p className="text-sm font-medium mb-2">🔢 Verification Code:</p>
          <div className="font-mono text-2xl font-bold text-green-700 dark:text-green-400">
            {notification.otp}
          </div>
          <button
            onClick={() => onOTPExtract?.(notification.otp!)}
            className="mt-2 text-xs bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600"
          >
            Auto-fill this code
          </button>
        </div>
      )}
    </div>
  );
}

function SMSContent({ 
  notification, 
  onOTPExtract 
}: { 
  notification: SMSNotification;
  onOTPExtract?: (otp: string) => void;
}) {
  return (
    <div className="bg-gray-100 dark:bg-gray-900 rounded-lg p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm max-w-sm">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
            {notification.from.charAt(0)}
          </div>
          <div>
            <div className="font-medium">{notification.from}</div>
            <div className="text-xs text-gray-500">{notification.timestamp.toLocaleTimeString()}</div>
          </div>
        </div>
        
        <div className="bg-blue-500 text-white rounded-lg rounded-bl-none p-3 mb-3">
          <div className="whitespace-pre-wrap">{notification.content}</div>
        </div>

        {notification.otp && (
          <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
            <p className="text-sm font-medium mb-2">🔢 Your verification code:</p>
            <div className="font-mono text-xl font-bold text-center py-2 bg-white dark:bg-gray-800 rounded border-2 border-dashed">
              {notification.otp}
            </div>
            <button
              onClick={() => onOTPExtract?.(notification.otp!)}
              className="mt-2 w-full text-xs bg-blue-500 text-white px-3 py-2 rounded hover:bg-blue-600"
            >
              Auto-fill this code
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// Global function to add new notifications
export function addSimulatedNotification(notification: Omit<Notification, 'id' | 'timestamp'>) {
  const fullNotification: Notification = {
    ...notification,
    id: Math.random().toString(36).substr(2, 9),
    timestamp: new Date()
  };
  
  window.dispatchEvent(new CustomEvent('newNotification', { detail: fullNotification }));
}