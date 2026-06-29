"use client";

import { useState, useEffect } from "react";
import { DataTable } from "@/components/DataTable";
import { peraturanService, Peraturan } from "@/services/peraturanService";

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
        d="M5.83333 8.33333L10 12.5L14.1667 8.33333"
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


// Icon Document
function DocumentIcon({ className }: { className?: string }) {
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
        d="M9 12H15M9 16H15M12 2V8H16M6 2H12.586C13.116 2 13.628 2.21071 14.003 2.58579L19.414 8C19.789 8.37529 20 8.88701 20 9.41421V20C20 21.1046 19.1046 22 18 22H6C4.89543 22 4 21.1046 4 20V4C4 2.89543 4.89543 2 6 2Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function PeraturanPage() {
  const [peraturanData, setPeraturanData] = useState<Peraturan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPeraturan();
  }, []);

  const fetchPeraturan = async () => {
    try {
      setLoading(true);
      const response = await peraturanService.getAllPeraturan();
      if (response.success) {
        setPeraturanData(response.data);
      } else {
        setError(response.message || 'Gagal mengambil data peraturan');
      }
    } catch (err: any) {
      setError(err.message || 'Terjadi kesalahan saat mengambil data');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (file: string) => {
    if (!file) {
      console.log('File tidak tersedia');
      return;
    }
    
    try {
      const blob = await peraturanService.downloadFile(file);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error downloading file:', error);
    }
  };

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
      minWidth: "min-w-[250px] max-w-[320px]",
      allowBreak: true,
      render: (item: any) => (
        <div className="flex items-center gap-2">
          <DocumentIcon className="w-4 h-4 text-gray-500 flex-shrink-0" />
          <span className="font-medium">{item.judul || "-"}</span>
        </div>
      ),
    },
    {
      key: "peraturan",
      label: "Peraturan",
      minWidth: "min-w-[280px] max-w-[350px]",
      allowBreak: true,
      render: (item: any) => (
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {item.peraturan || "-"}
        </span>
      ),
    },
    {
      key: "file",
      label: "File",
      minWidth: "min-w-[100px] max-w-[120px]",
      textAlign: 'center' as const,
      render: (item: any) => (
        <div className="flex justify-center">
          <button
            onClick={() => handleDownload(item.file)}
            className="text-primary transition hover:text-primary/80"
            title="Download"
          >
            <DownloadIcon />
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
          Peraturan Peraturan
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Sistem Informasi Kepegawaian - Universitas Negeri Makassar
        </p>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card p-6">
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <span className="ml-2 text-gray-600 dark:text-gray-400">Memuat data peraturan...</span>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="rounded-[10px] border border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20 p-6 mb-6">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-red-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <span className="text-red-700 dark:text-red-400">{error}</span>
          </div>
          <button 
            onClick={fetchPeraturan}
            className="mt-3 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Table */}
      {!loading && !error && (
        <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card">
          <div className="p-6">
            <h2 className="mb-4 text-lg font-semibold text-dark dark:text-white">
              Sistem Informasi Kepegawaian - Universitas Negeri Makassar
            </h2>

            <DataTable
              title=""
              columns={columns}
              data={peraturanData}
              searchPlaceholder="Search peraturan..."
              pageSize={10}
              enableResponsiveFont={true}
            />
          </div>
        </div>
      )}
    </div>
  );
}
