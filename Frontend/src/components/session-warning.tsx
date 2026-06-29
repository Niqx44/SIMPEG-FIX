"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";

interface SessionWarningProps {
  onLogout?: () => void;
}

export function SessionWarning({ onLogout }: SessionWarningProps) {
  const { isAuthenticated, refreshToken } = useAuth();
  const [showWarning, setShowWarning] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);

  useEffect(() => {
    if (!isAuthenticated) return;

    // Check session status every minute
    const checkSession = async () => {
      try {
        const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';
        
        const response = await fetch(`${baseURL}/profile`, {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          // Session expired
          setShowWarning(true);
          setTimeRemaining(0);
          return;
        }

        // Session is valid, hide warning if showing
        if (showWarning) {
          setShowWarning(false);
        }
      } catch (error) {
        // Network error, show warning
        setShowWarning(true);
        setTimeRemaining(300); // 5 minutes
      }
    };

    const interval = setInterval(checkSession, 60 * 1000); // Every minute

    return () => clearInterval(interval);
  }, [isAuthenticated, showWarning]);

  const handleRefreshSession = async () => {
    const success = await refreshToken();
    if (success) {
      setShowWarning(false);
      setTimeRemaining(0);
    }
  };

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      window.location.href = '/auth/sign-in';
    }
  };

  if (!showWarning || !isAuthenticated) {
    return null;
  }

  return (
    <div className="fixed top-4 right-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4 shadow-lg max-w-sm z-50">
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
        </div>
        <div className="ml-3">
          <h3 className="text-sm font-medium text-yellow-800">
            Session Warning
          </h3>
          <div className="mt-2 text-sm text-yellow-700">
            <p>
              Your session is about to expire. 
              {timeRemaining > 0 && ` Session expires in ${Math.floor(timeRemaining / 60)} minutes.`}
            </p>
          </div>
          <div className="mt-3 flex space-x-2">
            <button
              onClick={handleRefreshSession}
              className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded text-sm font-medium hover:bg-yellow-200 transition-colors"
            >
              Extend Session
            </button>
            <button
              onClick={handleLogout}
              className="text-yellow-700 px-3 py-1 rounded text-sm font-medium hover:bg-yellow-200 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
