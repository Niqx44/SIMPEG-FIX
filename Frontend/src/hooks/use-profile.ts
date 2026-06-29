"use client";

import { useState, useEffect } from "react";
import { apiGet } from "@/services/apiClient";

export interface UserProfile {
  id_pegawai: number;
  nip: string;
  nama: string;
  email: string;
  no_hp: string;
  foto: string;
  is_active: boolean;
  status_pegawai: string;
}

export function useProfile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await apiGet<UserProfile>("/profile");
        
        if (response.success && response.data) {
          setProfile(response.data);
        } else {
          setError(response.message || "Failed to fetch profile");
        }
      } catch (err: any) {
        console.error("Error fetching profile:", err);
        setError(err.response?.data?.message || "Failed to fetch profile");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const refetch = () => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await apiGet<UserProfile>("/profile");
        
        if (response.success && response.data) {
          setProfile(response.data);
        } else {
          setError(response.message || "Failed to fetch profile");
        }
      } catch (err: any) {
        console.error("Error fetching profile:", err);
        setError(err.response?.data?.message || "Failed to fetch profile");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  };

  return {
    profile,
    loading,
    error,
    refetch,
  };
}
