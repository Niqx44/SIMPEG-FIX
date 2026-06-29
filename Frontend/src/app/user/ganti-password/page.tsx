"use client";

import { useState, useEffect } from "react";
import InputGroup from "@/components/FormElements/InputGroup";
import { authService, ChangePasswordRequest } from "@/services/authService";

// Icon Eye
function EyeIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="cursor-pointer"
    >
      <path
        d="M10 4.375C3.75 4.375 1.25 10 1.25 10C1.25 10 3.75 15.625 10 15.625C16.25 15.625 18.75 10 18.75 10C18.75 10 16.25 4.375 10 4.375Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 13.125C11.7259 13.125 13.125 11.7259 13.125 10C13.125 8.27411 11.7259 6.875 10 6.875C8.27411 6.875 6.875 8.27411 6.875 10C6.875 11.7259 8.27411 13.125 10 13.125Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {open && (
        <path
          d="M7.5 2.5L12.5 7.5M12.5 2.5L7.5 7.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

// Icon Lock
function LockIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="text-gray-500"
    >
      <path
        d="M12 15V17M12 9H12.01M7 10.5V8C7 5.23858 9.23858 3 12 3C14.7614 3 17 5.23858 17 8V10.5M7 10.5C5.89543 10.5 5 11.3954 5 12.5V19.5C5 20.6046 5.89543 21.5 7 21.5H17C18.1046 21.5 19 20.6046 19 19.5V12.5C19 11.3954 18.1046 10.5 17 10.5H7Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function GantiPasswordPage() {
  // Add CSS to hide browser password icons
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      input[type="password"]::-webkit-credentials-auto-fill-button,
      input[type="password"]::-webkit-caps-lock-indicator,
      input[type="password"]::-webkit-reveal-password-button {
        display: none !important;
      }
      input[type="password"]::-ms-reveal,
      input[type="password"]::-ms-clear {
        display: none !important;
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const togglePasswordVisibility = (field: "current" | "new" | "confirm") => {
    setShowPasswords((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.currentPassword) {
      newErrors.currentPassword = "Password lama wajib diisi";
    }

    if (!formData.newPassword) {
      newErrors.newPassword = "Password baru wajib diisi";
    } else if (formData.newPassword.length < 6) {
      newErrors.newPassword = "Password baru minimal 6 karakter";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Konfirmasi password wajib diisi";
    } else if (formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = "Konfirmasi password tidak cocok";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return;

    setIsSubmitting(true);
    setSuccessMessage("");

    try {
      // Prepare request data
      const requestData: ChangePasswordRequest = {
        current_password: formData.currentPassword,
        new_password: formData.newPassword,
        confirm_password: formData.confirmPassword,
      };

      // Call API
      await authService.changePassword(requestData);

      // Success
      setSuccessMessage("Password berhasil diubah!");
      setFormData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setErrors({});
    } catch (error: any) {
      console.warn("Password change warning:", error);
      
      // Handle specific error messages
      if (error.message === "Current password is incorrect") {
        setErrors({ currentPassword: "Password lama salah" });
      } else if (error.message === "New password and confirmation do not match") {
        setErrors({ confirmPassword: "Konfirmasi password tidak cocok" });
      } else if (error.message === "User not found") {
        setErrors({ submit: "User tidak ditemukan" });
      } else {
        setErrors({ submit: error.message || "Terjadi kesalahan saat mengubah password" });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-dark dark:text-white">
          Ganti Password
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Sistem Informasi Kepegawaian - Universitas Negeri Makassar
        </p>
      </div>

      {/* Form Container */}
      <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card">
        <div className="p-6">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-dark dark:text-white mb-2">
              Ubah Password Akun
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Untuk keamanan akun Anda, silakan ubah password secara berkala
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Current Password */}
            <div>
              <label className="mb-3 block text-body-sm font-medium text-dark dark:text-white">
                Password Lama
              </label>
              <div className="relative">
                <input
                  type={showPasswords.current ? "text" : "password"}
                  name="currentPassword"
                  value={formData.currentPassword}
                  onChange={handleChange}
                  placeholder="Masukkan password lama"
                  className={`w-full rounded-lg border border-stroke bg-transparent px-5.5 py-3 pr-12 outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:focus:border-primary ${
                    errors.currentPassword ? "border-red" : ""
                  }`}
                  style={{ WebkitAppearance: 'none', MozAppearance: 'textfield' }}
                />
                <button
                  type="button"
                  onClick={() => togglePasswordVisibility("current")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-primary transition-colors p-1"
                >
                  <EyeIcon open={showPasswords.current} />
                </button>
              </div>
              {errors.currentPassword && (
                <p className="text-sm text-red mt-1">{errors.currentPassword}</p>
              )}
            </div>

            {/* New Password */}
            <div>
              <label className="mb-3 block text-body-sm font-medium text-dark dark:text-white">
                Password Baru
              </label>
              <div className="relative">
                <input
                  type={showPasswords.new ? "text" : "password"}
                  name="newPassword"
                  value={formData.newPassword}
                  onChange={handleChange}
                  placeholder="Masukkan password baru"
                  className={`w-full rounded-lg border border-stroke bg-transparent px-5.5 py-3 pr-12 outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:focus:border-primary ${
                    errors.newPassword ? "border-red" : ""
                  }`}
                  style={{ WebkitAppearance: 'none', MozAppearance: 'textfield' }}
                />
                <button
                  type="button"
                  onClick={() => togglePasswordVisibility("new")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-primary transition-colors p-1"
                >
                  <EyeIcon open={showPasswords.new} />
                </button>
              </div>
              {errors.newPassword && (
                <p className="text-sm text-red mt-1">{errors.newPassword}</p>
              )}
              <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                Password harus minimal 6 karakter
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="mb-3 block text-body-sm font-medium text-dark dark:text-white">
                Konfirmasi Password Baru
              </label>
              <div className="relative">
                <input
                  type={showPasswords.confirm ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Masukkan kembali password baru"
                  className={`w-full rounded-lg border border-stroke bg-transparent px-5.5 py-3 pr-12 outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:focus:border-primary ${
                    errors.confirmPassword ? "border-red" : ""
                  }`}
                  style={{ WebkitAppearance: 'none', MozAppearance: 'textfield' }}
                />
                <button
                  type="button"
                  onClick={() => togglePasswordVisibility("confirm")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-primary transition-colors p-1"
                >
                  <EyeIcon open={showPasswords.confirm} />
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-sm text-red mt-1">{errors.confirmPassword}</p>
              )}
            </div>

            {/* Success Message */}
            {successMessage && (
              <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                <p className="text-sm text-green-800 dark:text-green-400">
                  {successMessage}
                </p>
              </div>
            )}

            {/* Error Message */}
            {errors.submit && (
              <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <p className="text-sm text-red-800 dark:text-red-400">
                  {errors.submit}
                </p>
              </div>
            )}

            {/* Submit Button */}
            <div className="flex justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={() => {
                  setFormData({
                    currentPassword: "",
                    newPassword: "",
                    confirmPassword: "",
                  });
                  setErrors({});
                  setSuccessMessage("");
                }}
                className="rounded-lg border border-stroke bg-white px-6 py-2.5 text-sm font-medium text-dark transition hover:bg-gray-50 dark:border-dark-3 dark:bg-dark-2 dark:text-white dark:hover:bg-dark-3"
              >
                Reset
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-white transition hover:bg-opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Mengubah..." : "Ubah Password"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Security Tips */}
      <div className="mt-6 rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card">
        <div className="p-6">
          <div className="flex items-start gap-3">
            <LockIcon />
            <div>
              <h3 className="font-semibold text-dark dark:text-white mb-2">
                Tips Keamanan Password
              </h3>
              <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
                <li>• Gunakan password yang unik dan tidak mudah ditebak</li>
                <li>• Jangan gunakan password yang sama dengan akun lain</li>
                <li>• Ubah password secara berkala (3-6 bulan sekali)</li>
                <li>• Jangan berbagi password dengan orang lain</li>
                <li>• Gunakan kombinasi huruf, angka, dan simbol</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
