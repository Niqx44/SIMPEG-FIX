"use client";

import { LogOutIcon } from "../Layouts/header/user-info/icons";
import type { MouseEvent } from "react";

export function LogoutButton() {
  const handleLogout = async (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';

    // Call backend logout endpoint so HttpOnly cookies are cleared by the server.
    try {
      await fetch(`${baseURL}/auth/logout`, {
        method: 'POST',
        credentials: 'include'
      });
    } catch (error) {
      console.error('Logout error:', error);
    }
    
    // Force clear all cookies with multiple methods
    const cookies = document.cookie.split(';');
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i];
      const eqPos = cookie.indexOf('=');
      const name = (eqPos > -1 ? cookie.substr(0, eqPos) : cookie).trim();
      
      // Clear any non-HttpOnly fallback cookies left from older builds.
      document.cookie = name + '=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;';
      document.cookie = name + '=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/api;';
      document.cookie = name + '=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/auth;';
      document.cookie = name + '=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;domain=localhost;';
    }
    
    // Clear all storage
    localStorage.clear();
    sessionStorage.clear();
    
    // Force redirect with location.replace to prevent back button
    window.location.replace('/auth/sign-in');
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-[9px] text-left hover:bg-gray-2 hover:text-dark dark:hover:bg-dark-3 dark:hover:text-white"
    >
      <LogOutIcon />
      <span className="text-base font-medium">Log out</span>
    </button>
  );
}
