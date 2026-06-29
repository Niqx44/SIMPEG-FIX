"use client";

import { useState, useEffect } from "react";
import { DataTable } from "@/components/DataTable";
import { Modal } from "@/components/Modal";
import { pengumumanUserService, Pengumuman } from "@/services/pengumumanUserService";
import { pengumumanUserService as userServiceDebug } from "@/services/pengumumanUserService";

// Icon Download
function DownloadIcon() {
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
        d="M17.5 12.5V15.8333C17.5 16.2754 17.3244 16.6993 17.0118 17.0118C16.6993 17.3244 16.2754 17.5 15.8333 17.5H4.16667C3.72464 17.5 3.30072 17.3244 2.98816 17.0118C2.67559 16.6993 2.5 16.2754 2.5 15.8333V12.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.83334 8.33334L10 12.5L14.1667 8.33334"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 12.5V2.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Icon Eye
function EyeIcon() {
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
    </svg>
  );
}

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
        d="M12 8V12M12 16H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}


export default function PengumumanPage() {
  const [pengumuman, setPengumuman] = useState<Pengumuman[]>([]);
  const [filteredPengumuman, setFilteredPengumuman] = useState<Pengumuman[]>([]);
  const [selectedPengumuman, setSelectedPengumuman] = useState<Pengumuman | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showImportantOnly, setShowImportantOnly] = useState(false);
  const [loading, setLoading] = useState(true);

  // Fetch data dari backend
  useEffect(() => {
    console.log("=== Pengumuman Page Mounted ===");
    console.log("Current URL:", window.location.href);
    fetchPengumuman();
  }, []);

  const fetchPengumuman = async () => {
    try {
      setLoading(true);
      console.log('=== Fetch Pengumuman Debug ===');
      console.log('pengumumanUserService:', pengumumanUserService);
      console.log('userServiceDebug:', userServiceDebug);
      console.log('Are they the same?', pengumumanUserService === userServiceDebug);
      console.log('pengumumanUserService.getAllPengumuman:', typeof pengumumanUserService.getAllPengumuman);
      console.log('Using pengumumanUserService - making API call to:', '/pengumuman');
      const response = await pengumumanUserService.getAllPengumuman();
      
      if (response.success) {
        setPengumuman(response.data);
        setFilteredPengumuman(response.data);
      } else {
        console.error('Failed to fetch pengumuman:', response.message);
      }
    } catch (error) {
      console.error('Error fetching pengumuman:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filter penting
  useEffect(() => {
    if (showImportantOnly) {
      setFilteredPengumuman(pengumuman?.filter(item => item.penting) || []);
    } else {
      setFilteredPengumuman(pengumuman || []);
    }
  }, [showImportantOnly, pengumuman]);

  const handleViewDetail = (item: Pengumuman) => {
    setSelectedPengumuman(item);
    setIsModalOpen(true);
  };

  const handleDownload = (item: Pengumuman) => {
    if (item.file) {
      // Use MinIO endpoint for download
      const minioEndpoint = process.env.NEXT_PUBLIC_MINIO_ENDPOINT || 'http://localhost:9000';
      const bucketName = process.env.NEXT_PUBLIC_MINIO_BUCKET_NAME || 'simpeg-files';
      const downloadUrl = `${minioEndpoint}/${bucketName}/${item.file}`;
      window.open(downloadUrl, '_blank');
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedPengumuman(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-t-transparent"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  const columns = [
    {
      key: "no",
      label: "No.",
      minWidth: "min-w-[30px] max-w-[35px]",
      textAlign: 'center' as const,
      render: (_: any, index: number) => index + 1,
    },
    {
      key: "judul",
      label: "Judul",
      minWidth: "min-w-[280px] max-w-[350px]",
      allowBreak: true,
      render: (item: Pengumuman) => (
        <div className="flex items-center gap-2">
          {item.penting && (
            <span className="flex-shrink-0 px-2 py-1 text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400 rounded-full animate-pulse border border-red-300 dark:border-red-600">
              <span className="flex items-center gap-1">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                Penting
              </span>
            </span>
          )}
          <span className={item.penting ? "font-semibold" : ""}>
            {item.judul || "-"}
          </span>
        </div>
      ),
    },
    {
      key: "kategori",
      label: "Kategori",
      minWidth: "min-w-[100px] max-w-[130px]",
      render: (item: Pengumuman) => (
        <span className={`px-2 py-1 text-xs rounded-full ${
          item.kategori === "Kenaikan Pangkat" 
            ? "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400"
            : item.kategori === "Sistem"
            ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400"
            : item.kategori === "Pelatihan"
            ? "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400"
            : "bg-gray-100 text-gray-800 dark:bg-gray-700/50 dark:text-gray-400"
        }`}>
          {item.kategori || "-"}
        </span>
      ),
    },
    {
      key: "tanggal",
      label: "Tanggal",
      minWidth: "min-w-[140px] max-w-[170px]",
      allowBreak: true,
      render: (item: Pengumuman) => <span>{item.tanggal || "-"}</span>,
    },
    {
      key: "action",
      label: "Aksi",
      minWidth: "min-w-[80px] max-w-[100px]",
      textAlign: 'center' as const,
      render: (item: Pengumuman) => (
        <div className="flex justify-center">
          <button
            onClick={() => handleViewDetail(item)}
            className="text-primary transition hover:text-primary/80"
            title="Lihat Detail"
          >
            <EyeIcon />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-dark dark:text-white">
          Pengumuman
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Sistem Informasi Kepegawaian - Universitas Negeri Makassar
        </p>
      </div>

      {/* Table */}
      <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-dark dark:text-white">
              Sistem Informasi Kepegawaian - Universitas Negeri Makassar
            </h2>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowImportantOnly(!showImportantOnly)}
                className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                  showImportantOnly
                    ? "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400 border border-red-300 dark:border-red-600"
                    : "bg-gray-100 text-gray-800 dark:bg-gray-700/50 dark:text-gray-400 border border-gray-300 dark:border-gray-600"
                }`}
              >
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {showImportantOnly ? "Semua Pengumuman" : "Hanya Penting"}
                </span>
              </button>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {showImportantOnly 
                  ? `${filteredPengumuman?.length || 0} pengumuman penting` 
                  : `${filteredPengumuman?.length || 0} pengumuman (${pengumuman?.filter(item => item.penting).length || 0} penting)`
                }
              </span>
            </div>
          </div>

          <DataTable
            title=""
            columns={columns}
            data={filteredPengumuman || []}
            searchPlaceholder="Search..."
            pageSize={10}
            enableResponsiveFont={true}
          />
        </div>
      </div>

      {/* Detail Modal */}
      <Modal
        isOpen={!!selectedPengumuman}
        onClose={closeModal}
        title="Detail Pengumuman"
        className="max-w-2xl"
      >
        {selectedPengumuman && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${
                selectedPengumuman.penting 
                  ? "bg-red-50 dark:bg-red-900/20" 
                  : "bg-gray-50 dark:bg-gray-700/50"
              }`}>
                <AnnouncementIcon className={`w-5 h-5 ${
                  selectedPengumuman.penting ? "text-red-500" : "text-gray-500"
                }`} />
              </div>
              <div>
                <h3 className="font-semibold text-dark dark:text-white">
                  {selectedPengumuman.judul}
                </h3>
                <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mt-1">
                  <span>{selectedPengumuman.kategori}</span>
                  <span>{selectedPengumuman.tanggal}</span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-gray-50 dark:bg-dark-2 rounded-lg">
              <p className="text-dark dark:text-gray-300 leading-relaxed">
                {selectedPengumuman.isi}
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <button
                onClick={closeModal}
                className="rounded-lg border border-stroke bg-white px-4 py-2 text-sm font-medium text-dark transition hover:bg-gray-50 dark:border-dark-3 dark:bg-dark-2 dark:text-white dark:hover:bg-dark-3"
              >
                Tutup
              </button>
              <button 
                onClick={() => handleDownload(selectedPengumuman)}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-opacity-90"
              >
                Unduh PDF
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
