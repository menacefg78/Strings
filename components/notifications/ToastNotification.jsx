"use client";
import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';

export default function ToastNotification() {
  const { user, isLoaded } = useUser();
  const [notifications, setNotifications] = useState([]);
  const [currentNotification, setCurrentNotification] = useState(null);

  useEffect(() => {
    if (!isLoaded || !user) return;

    // Poll for new notifications every 10 seconds
    const checkNotifications = async () => {
      try {
        const response = await fetch('/api/notifications?limit=1');
        const data = await response.json();
        
        if (data.notifications && data.notifications.length > 0) {
          const latest = data.notifications[0];
          
          // Check if this is a new notification (within last 10 seconds)
          const notificationDate = new Date(latest.createdAt);
          const now = new Date();
          const diffMs = now - notificationDate;
          
          if (diffMs < 10000 && !latest.read) {
            // Show toast notification
            setCurrentNotification(latest);
            
            // Auto-hide after 5 seconds
            setTimeout(() => {
              setCurrentNotification(null);
            }, 5000);
          }
        }
      } catch (error) {
        console.error('Error checking notifications:', error);
      }
    };

    // Check immediately
    checkNotifications();
    
    // Then poll every 10 seconds
    const interval = setInterval(checkNotifications, 10000);
    return () => clearInterval(interval);
  }, [isLoaded, user]);

  const handleClick = () => {
    if (currentNotification?.link) {
      window.location.href = currentNotification.link;
    }
    setCurrentNotification(null);
  };

  const handleDismiss = (e) => {
    e.stopPropagation();
    setCurrentNotification(null);
  };

  if (!currentNotification) return null;

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'follow':
        return (
          <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
          </div>
        );
      case 'message':
        return (
          <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
        );
      case 'forum_post':
      case 'forum_member':
        return (
          <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
            </svg>
          </div>
        );
      default:
        return (
          <div className="w-10 h-10 rounded-full bg-gray-500/20 flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
          </div>
        );
    }
  };

  return (
    <>
      {/* Toast Notification */}
      <div 
        onClick={handleClick}
        className="fixed bottom-4 right-4 z-50 cursor-pointer animate-slide-in-up"
      >
        <div className="bg-[#0f0f1a] border border-blue-500/30 rounded-xl shadow-2xl p-4 max-w-sm flex items-start gap-3 hover:bg-[#1a1a2e] transition-colors">
          {getNotificationIcon(currentNotification.type)}
          
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white">
              {currentNotification.title}
            </p>
            <p className="text-xs text-gray-400 mt-0.5 line-clamp-2">
              {currentNotification.fromUsername}: {currentNotification.message}
            </p>
          </div>
          
          <button
            onClick={handleDismiss}
            className="flex-shrink-0 p-1 text-gray-400 hover:text-white transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* CSS Animation */}
      <style jsx>{`
        @keyframes slide-in-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-slide-in-up {
          animation: slide-in-up 0.3s ease-out;
        }
      `}</style>
    </>
  );
}
