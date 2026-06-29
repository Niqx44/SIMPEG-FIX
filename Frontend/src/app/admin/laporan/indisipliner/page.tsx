"use client";

import { useState, useEffect } from "react";
import { DataTable } from "@/components/DataTable";
import { daftarIndisiplinerService, DaftarIndisipliner } from "@/services/daftarIndisiplinerService";

// Icon untuk File (Eye)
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
        d="M10 3.75C5.83333 3.75 2.27417 6.34167 0.833332 10C2.27417 13.6583 5.83333 16.25 10 16.25C14.1667 16.25 17.7258 13.6583 19.1667 10C17.7258 6.34167 14.1667 3.75 10 3.75ZM10 14.5833C7.69917 14.5833 5.83333 12.7175 5.83333 10.4167C5.83333 8.11583 7.69917 6.25 10 6.25C12.3008 6.25 14.1667 8.11583 14.1667 10.4167C14.1667 12.7175 12.3008 14.5833 10 14.5833ZM10 7.91667C8.61917 7.91667 7.5 9.03583 7.5 10.4167C7.5 11.7975 8.61917 12.9167 10 12.9167C11.3808 12.9167 12.5 11.7975 12.5 10.4167C12.5 9.03583 11.3808 7.91667 10 7.91667Z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function IndisiplinerPage() {
  const [data, setData] = useState<DaftarIndisipliner[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");

  // Fetch data
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");
      const result = await daftarIndisiplinerService.getAllDaftarIndisipliner();
      setData(result);
    } catch (error) {
      console.error("Error fetching daftar indisipliner data:", error);
      setError("Gagal memuat data daftar indisipliner. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  const handleViewFile = (filename: string) => {
    if (filename) {
      window.open(daftarIndisiplinerService.getFileUrl(filename), "_blank");
    }
  };

  const handleExportCSV = () => {
    daftarIndisiplinerService.exportToCSV(data);
  };

  const handleExportExcel = () => {
    daftarIndisiplinerService.exportToExcel(data);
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
      key: "nip",
      label: "NIP",
      minWidth: "min-w-[110px] max-w-[130px]",
      allowBreak: true,
      render: (item: any) => <span>{item.nip || "-"}</span>,
    },
    {
      key: "nama",
      label: "Nama",
      minWidth: "min-w-[160px] max-w-[200px]",
      allowBreak: true,
      render: (item: any) => <span>{item.nama || "-"}</span>,
    },
    {
      key: "tanggal",
      label: "Tanggal",
      minWidth: "min-w-[100px] max-w-[120px]",
      render: (item: any) => <span>{item.tanggal || "-"}</span>,
    },
    {
      key: "judul",
      label: "Judul",
      minWidth: "min-w-[180px] max-w-[220px]",
      allowBreak: true,
      render: (item: any) => <span className="font-semibold">{item.judul || "-"}</span>,
    },
    {
      key: "deskripsi",
      label: "Deskripsi",
      minWidth: "min-w-[160px] max-w-[200px]",
      allowBreak: true,
      render: (item: any) => <span>{item.deskripsi || "-"}</span>,
    },
    {
      key: "file",
      label: "File",
      minWidth: "min-w-[50px] max-w-[60px]",
      textAlign: 'center' as const,
      render: (item: any) => (
        <div className="flex justify-center">
          <button
            onClick={() => handleViewFile(item.file)}
            className="text-primary transition hover:text-primary/80"
            title="Lihat File"
            disabled={!item.file}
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
          Laporan Indisipliner
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Sistem Informasi Kepegawaian - Universitas Negeri Makassar
        </p>
      </div>

      {/* Error Display */}
      {error && (
        <div className="mb-4 rounded-lg border border-red bg-red/5 p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-red">{error}</p>
            </div>
            <div className="ml-auto pl-3">
              <button
                onClick={() => setError("")}
                className="text-red hover:text-red/80"
              >
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card">
        <div className="p-6">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-dark dark:text-white">
              Sistem Informasi Kepegawaian - Universitas Negeri Makassar
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Data Indisipliner
            </p>
          </div>

          {/* Export Buttons */}
          <div className="mb-4 flex gap-2">
            <button 
              onClick={handleExportCSV}
              disabled={!data || data.length === 0}
              className="rounded border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              CSV
            </button>
            <button 
              onClick={handleExportExcel}
              disabled={!data || data.length === 0}
              className="rounded border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              EXCEL
            </button>
          </div>
          <div className="overflow-x-auto">
            <DataTable
              title=""
              columns={columns}
              data={data || []}
              searchPlaceholder="Search..."
              pageSize={10}
              enableResponsiveFont={true}
              className="min-w-[900px]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
