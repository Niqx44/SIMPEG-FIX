"use client";

import React, { useState, useEffect } from 'react';
import { getDashboardPengumuman, Pengumuman } from '@/services/dashboardService';
import { Modal } from './Modal';

// Icon Announcement
function AnnouncementIcon({ className }: { className?: string }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M12 2L2 7V12C2 16.42 4.58 20.44 8.4 22.62L12 24L15.6 22.62C19.42 20.44 22 16.42 22 12V7L12 2Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 8V12"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 16H12.01"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface DashboardPengumumanProps {
  className?: string;
}

export default function DashboardPengumuman({ className = "" }: DashboardPengumumanProps) {
  const [pengumumanList, setPengumumanList] = useState<Pengumuman[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPengumuman, setSelectedPengumuman] = useState<Pengumuman | null>(null);

  useEffect(() => {
    fetchPengumuman();
  }, []);

  const fetchPengumuman = async () => {
    try {
      setLoading(true);
      const response = await getDashboardPengumuman(1, 10);
      
      if (response.success) {
        setPengumumanList(response.data || []);
      } else {
        setError(response.message || 'Gagal memuat pengumuman');
      }
    } catch (err) {
      setError('Terjadi kesalahan saat memuat pengumuman');
      console.error('Error fetching pengumuman:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={className}>
        <h2 className="text-lg font-semibold text-dark dark:text-white mb-4">
          Pengumuman Terbaru
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {[...Array(4)].map((_, index) => (
            <div key={index} className="animate-pulse">
              <div className="rounded-lg border border-stroke bg-white p-4 dark:border-dark-3 dark:bg-gray-dark">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0">
                    <div className="w-9 h-9 bg-gray-200 rounded-lg dark:bg-gray-700"></div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="h-4 bg-gray-200 rounded mb-2 dark:bg-gray-700"></div>
                    <div className="h-3 bg-gray-200 rounded mb-1 dark:bg-gray-700"></div>
                    <div className="h-3 bg-gray-200 rounded w-3/4 dark:bg-gray-700"></div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={className}>
        <h2 className="text-lg font-semibold text-dark dark:text-white mb-4">
          Pengumuman Terbaru
        </h2>
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-900/20">
          <p className="text-red-600 dark:text-red-400">{error}</p>
          <button
            onClick={fetchPengumuman}
            className="mt-2 text-sm text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 underline"
          >
            Coba lagi
          </button>
        </div>
      </div>
    );
  }

  if (pengumumanList.length === 0) {
    return (
      <div className={className}>
        <h2 className="text-lg font-semibold text-dark dark:text-white mb-4">
          Pengumuman Terbaru
        </h2>
        <div className="rounded-lg border border-stroke bg-white p-8 text-center dark:border-dark-3 dark:bg-gray-dark">
          <AnnouncementIcon className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-500 dark:text-gray-400">
            Belum ada pengumuman yang tersedia
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      <h2 className="text-lg font-semibold text-dark dark:text-white mb-4">
        Pengumuman Terbaru
      </h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {pengumumanList.map((item) => (
          <div
            key={item.id}
            onClick={() => setSelectedPengumuman(item)}
            className="cursor-pointer rounded-lg border border-stroke bg-white p-4 transition-all hover:shadow-lg dark:border-dark-3 dark:bg-gray-dark dark:hover:shadow-card"
          >
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0">
                <div className={`p-2 rounded-lg ${
                  item.penting 
                    ? "bg-red-50 dark:bg-red-900/20" 
                    : "bg-gray-50 dark:bg-gray-700/50"
                }`}>
                  <AnnouncementIcon className={`w-5 h-5 ${
                    item.penting ? "text-red-500" : "text-gray-500"
                  }`} />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <h3 className="font-medium text-dark dark:text-white truncate">
                    {item.judul}
                  </h3>
                  {item.penting && (
                    <span className="flex-shrink-0 px-2 py-1 text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400 rounded-full">
                      Penting
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-2">
                  {item.isi}
                </p>
                <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                  <span>{item.kategori}</span>
                  <span>{item.tanggal}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Detail Pengumuman */}
      <Modal
        isOpen={!!selectedPengumuman}
        onClose={() => setSelectedPengumuman(null)}
        title={selectedPengumuman?.judul || ""}
        className="max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        {selectedPengumuman && (
          <div className="space-y-4">
            <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
              <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded">
                {selectedPengumuman.kategori}
              </span>
              <span>{selectedPengumuman.tanggal}</span>
              {selectedPengumuman.penting && (
                <span className="px-2 py-1 bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400 rounded-full text-xs font-medium">
                  Penting
                </span>
              )}
            </div>
            
            <div className="prose prose-sm max-w-none dark:prose-invert">
              <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                {selectedPengumuman.isi}
              </p>
            </div>

            {selectedPengumuman.file && (
              <div className="pt-4 border-t border-stroke dark:border-dark-3">
                <h4 className="font-medium text-dark dark:text-white mb-2">Lampiran:</h4>
                <a
                  href={`${process.env.NEXT_PUBLIC_MINIO_ENDPOINT || 'http://localhost:9000'}/${process.env.NEXT_PUBLIC_MINIO_BUCKET_NAME || 'simpeg-files'}/${selectedPengumuman.file}`}
                  download
                  className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M12 2V12L16 8"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M12 12L8 8"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2Z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  Download Lampiran
                </a>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
