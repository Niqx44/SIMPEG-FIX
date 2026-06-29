"use client";
import { UserIcon } from "@/assets/icons";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import InputGroup from "../FormElements/InputGroup";
import unmLogo from "../../../public/images/logo/UNMdark.png";

export default function SigninSimpeg() {
  const [data, setData] = useState({
    nip: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  // Reset form state when component mounts
  useEffect(() => {
    setData({ nip: "", password: "" });
    setError("");
    setLoading(false);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setData((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log("Submit clicked with data:", data);

    if (!data.nip || !data.password) {
      setError("NIP dan password wajib diisi");
      return;
    }

    setLoading(true);
    setError("");

    const requestBody = {
      nip: data.nip,
      password: data.password,
    };
    console.log("Request body:", JSON.stringify(requestBody));

    // Connect to Go backend API
    const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';

    fetch(`${baseURL}/auth/login`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    })
    .then(response => {
      console.log("Response status:", response.status);
      console.log("Response headers:", response.headers);
      return response.json();
    })
    .then(result => {
      console.log("Response result:", result);
      setLoading(false);
      
      if (result.success) {
        const roles = result.data?.roles || [];
        
        // Role-based redirect
        if (roles.includes('admin')) {
          console.log("Redirecting to admin...");
          router.push('/admin');
        } else if (roles.includes('user')) {
          console.log("Redirecting to user...");
          router.push('/user');
        } else {
          console.log("No valid role, redirecting to home...");
          router.push('/');
        }
      } else {
        console.log("Login failed:", result.message);
        setError(result.message || "Login gagal");
      }
    })
    .catch(error => {
      console.error('Login error:', error);
      setLoading(false);
      setError("Terjadi kesalahan. Silakan coba lagi.");
    });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-6 dark:bg-gray-dark">
      <div className="w-full max-w-md rounded-lg border border-gray-200 bg-white p-8 shadow-lg dark:border-gray-700 dark:bg-gray-800">
        {/* Logo */}
        <div className="mb-6 flex justify-center">
          <div className="relative h-20 w-20">
            <Image
              src={unmLogo}
              alt="Logo UNM"
              width={80}
              height={80}
              className="rounded-full"
            />
          </div>
        </div>

        {/* Title */}
        <div className="mb-6 text-center">
          <h1 className="mb-2 text-2xl font-bold text-dark dark:text-white">
            SIMPEG UNM
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Sistem Informasi Kepegawaian
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 dark:border-red-800 dark:bg-red-900/20">
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <InputGroup
            type="text"
            label="NIP"
            className="mb-4 [&_input]:py-3"
            placeholder="Masukkan NIP Pegawai"
            name="nip"
            handleChange={handleChange}
            value={data.nip}
            icon={<UserIcon />}
          />

          <div className="mb-5">
          <label
            htmlFor="password"
            className="text-body-sm font-medium text-dark dark:text-white"
          >
            Password
            <span className="ml-1 select-none text-red">*</span>
          </label>
          <div className="relative mt-3">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Masukkan Password"
              onChange={handleChange}
              value={data.password}
              className="w-full rounded-lg border-[1.5px] border-stroke bg-transparent px-5.5 py-3 text-dark outline-none transition focus:border-primary placeholder:text-dark-6 dark:border-dark-3 dark:bg-dark-2 dark:text-white dark:focus:border-primary pr-12"
              required
              style={{ 
                WebkitAppearance: 'none', 
                MozAppearance: 'textfield'
              }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 z-10"
              style={{ 
                background: 'transparent',
                border: 'none',
                padding: '4px',
                cursor: 'pointer',
                pointerEvents: 'auto'
              }}
            >
              {showPassword ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M1 1l22 22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/>
                </svg>
              )}
            </button>
          </div>
          <style jsx>{`
            #password::-webkit-credentials-auto-fill-button,
            #password::-webkit-caps-lock-indicator,
            #password::-webkit-reveal-password-button {
              display: none !important;
            }
            #password::-ms-reveal,
            #password::-ms-clear {
              display: none !important;
            }
            input[type="password"]::-webkit-credentials-auto-fill-button,
            input[type="password"]::-webkit-caps-lock-indicator,
            input[type="password"]::-webkit-reveal-password-button {
              display: none !important;
            }
            input[type="password"]::-ms-reveal,
            input[type="password"]::-ms-clear {
              display: none !important;
            }
          `}</style>
        </div>

          <div className="mb-5">
            <button
              type="submit"
              disabled={loading}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary p-3.5 font-medium text-white transition hover:bg-opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Login..." : "Login"}
              {loading && (
                <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-solid border-white border-t-transparent" />
              )}
            </button>
          </div>
        </form>

        {/* Copyright */}
        <div className="mt-6 text-center">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            © 2026 Universitas Negeri Makassar
          </p>
        </div>
      </div>
    </div>
  );
}

