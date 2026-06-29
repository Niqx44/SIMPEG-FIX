"use client";

import { useState, useEffect } from "react";
import { tokenRefreshManager } from "@/lib/token-refresh";

export function useAuth() {
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [userData, setUserData] = useState<any>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check authentication status via simple API call
    const checkAuthStatus = async () => {
      try {
        const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';
        
        const response = await fetch(`${baseURL}/profile`, {
          method: 'GET',
          credentials: 'include', // Send cookies automatically
          headers: {
            'Content-Type': 'application/json',
          },
        });
        
        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            setUserRoles(data.data.roles || []);
            setUserData(data.data);
            setIsAuthenticated(true);
            
            // Start auto refresh when authenticated
            tokenRefreshManager.initialize();
          }
        }
      } catch (error) {
        // User is not authenticated - don't log error to avoid noise
        setUserRoles([]);
        setUserData(null);
        setIsAuthenticated(false);
        
        // Stop auto refresh when not authenticated
        tokenRefreshManager.cleanup();
      } finally {
        setIsLoading(false);
      }
    };

    checkAuthStatus();

    // Cleanup on unmount
    return () => {
      tokenRefreshManager.cleanup();
    };
  }, []);

  const isAdmin = userRoles.includes("admin");
  const isUser = userRoles.includes("user");

  const getNotificationsPath = () => {
    if (isAdmin) return "/admin/notifications";
    if (isUser) return "/user/notifications";
    return "/auth/sign-in";
  };

  return {
    userRoles,
    userData,
    isAdmin,
    isUser,
    isAuthenticated,
    isLoading,
    getNotificationsPath,
    // Expose token refresh functionality
    refreshToken: () => tokenRefreshManager.manualRefresh(),
  };
}
