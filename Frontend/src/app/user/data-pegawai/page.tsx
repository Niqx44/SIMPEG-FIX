"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { profileService, ProfileResponse } from "@/services/profileService";

const menuItems = [
  {
    title: "Riwayat Golongan",
    description: "Kelola data riwayat golongan dan kenaikan pangkat",
    href: "/user/data-pegawai/riwayat-golongan",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    color: "blue"
  },
  {
    title: "Riwayat Jabatan",
    description: "Kelola data riwayat jabatan struktural dan fungsional",
    href: "/user/data-pegawai/riwayat-jabatan",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
    color: "green"
  },
  {
    title: "Riwayat Pendidikan",
    description: "Kelola data riwayat pendidikan formal",
    href: "/user/data-pegawai/riwayat-pendidikan",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
      </svg>
    ),
    color: "purple"
  },
  {
    title: "Riwayat Diklat",
    description: "Kelola data riwayat pendidikan dan pelatihan",
    href: "/user/data-pegawai/riwayat-diklat",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    ),
    color: "orange"
  },
  {
    title: "Riwayat Riset",
    description: "Kelola data riwayat penelitian dan publikasi",
    href: "/user/data-pegawai/riwayat-riset",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
      </svg>
    ),
    color: "pink"
  },
  {
    title: "Riwayat Penghargaan",
    description: "Kelola data riwayat penghargaan dan prestasi",
    href: "/user/data-pegawai/riwayat-penghargaan",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
      </svg>
    ),
    color: "yellow"
  },
  {
    title: "Riwayat KGB",
    description: "Kelola data riwayat kenaikan gaji berkala",
    href: "/user/data-pegawai/riwayat-kgb",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    color: "indigo"
  },
  {
    title: "Arsip Digital",
    description: "Kelola dokumen dan arsip digital kepegawaian",
    href: "/user/data-pegawai/arsip-digital",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
      </svg>
    ),
    color: "gray"
  }
];

const getColorClasses = (color: string) => {
  const colors = {
    blue: {
      bg: "bg-blue-50 dark:bg-blue-900/20",
      border: "border-blue-200 dark:border-blue-800",
      text: "text-blue-600 dark:text-blue-400",
      icon: "text-blue-500",
      hover: "hover:bg-blue-100 dark:hover:bg-blue-900/30"
    },
    green: {
      bg: "bg-green-50 dark:bg-green-900/20",
      border: "border-green-200 dark:border-green-800",
      text: "text-green-600 dark:text-green-400",
      icon: "text-green-500",
      hover: "hover:bg-green-100 dark:hover:bg-green-900/30"
    },
    purple: {
      bg: "bg-purple-50 dark:bg-purple-900/20",
      border: "border-purple-200 dark:border-purple-800",
      text: "text-purple-600 dark:text-purple-400",
      icon: "text-purple-500",
      hover: "hover:bg-purple-100 dark:hover:bg-purple-900/30"
    },
    orange: {
      bg: "bg-orange-50 dark:bg-orange-900/20",
      border: "border-orange-200 dark:border-orange-800",
      text: "text-orange-600 dark:text-orange-400",
      icon: "text-orange-500",
      hover: "hover:bg-orange-100 dark:hover:bg-orange-900/30"
    },
    pink: {
      bg: "bg-pink-50 dark:bg-pink-900/20",
      border: "border-pink-200 dark:border-pink-800",
      text: "text-pink-600 dark:text-pink-400",
      icon: "text-pink-500",
      hover: "hover:bg-pink-100 dark:hover:bg-pink-900/30"
    },
    yellow: {
      bg: "bg-yellow-50 dark:bg-yellow-900/20",
      border: "border-yellow-200 dark:border-yellow-800",
      text: "text-yellow-600 dark:text-yellow-400",
      icon: "text-yellow-500",
      hover: "hover:bg-yellow-100 dark:hover:bg-yellow-900/30"
    },
    indigo: {
      bg: "bg-indigo-50 dark:bg-indigo-900/20",
      border: "border-indigo-200 dark:border-indigo-800",
      text: "text-indigo-600 dark:text-indigo-400",
      icon: "text-indigo-500",
      hover: "hover:bg-indigo-100 dark:hover:bg-indigo-900/30"
    },
    gray: {
      bg: "bg-gray-50 dark:bg-gray-700/50",
      border: "border-gray-200 dark:border-gray-600",
      text: "text-gray-600 dark:text-gray-400",
      icon: "text-gray-500",
      hover: "hover:bg-gray-100 dark:hover:bg-gray-700"
    }
  };
  return colors[color as keyof typeof colors] || colors.blue;
};

export default function DataPegawaiPage() {
  const [profileData, setProfileData] = useState<ProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        // Fetch profile data using profileService
        const response = await profileService.getFullProfile();
        if (response.success && response.data) {
          setProfileData(response.data);
        }
      } catch (error) {
        console.error('Error fetching profile data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfileData();
  }, []);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-dark dark:text-white">
          Data Pegawai
        </h1>
        {loading ? (
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Memuat data...
          </p>
        ) : profileData ? (
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            NIP : {profileData.nip}
          </p>
        ) : (
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Data pegawai tidak tersedia
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {menuItems.map((item) => {
          const colors = getColorClasses(item.color);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-lg border ${colors.border} ${colors.bg} p-6 transition-all ${colors.hover} dark:shadow-card`}
            >
              <div className={`p-3 rounded-lg ${colors.bg} mb-4 inline-block`}>
                <div className={`${colors.icon}`}>
                  {item.icon}
                </div>
              </div>
              <h3 className={`font-semibold text-dark dark:text-white mb-2`}>
                {item.title}
              </h3>
              <p className={`text-sm ${colors.text} line-clamp-2`}>
                {item.description}
              </p>
              <div className="mt-4">
                <span className={`text-xs font-medium ${colors.text}`}>
                  Kelola →
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
