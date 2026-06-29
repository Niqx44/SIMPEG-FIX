"use client";

import { useState, useEffect } from "react";
import { DataTable } from "@/components/DataTable";
import { organisasiUserService, Organisasi } from "@/services/organisasiUserService";

export default function DataOrganisasiPage() {
  const [showStruktur, setShowStruktur] = useState(false);
  const [organisasi, setOrganisasi] = useState<Organisasi[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrganisasi();
  }, []);

  const fetchOrganisasi = async () => {
    try {
      setLoading(true);
      const response = await organisasiUserService.getAllOrganisasi();
      
      if (response.success) {
        setOrganisasi(response.data);
      } else {
        console.error('Failed to fetch organisasi:', response.message);
      }
    } catch (error) {
      console.error('Error fetching organisasi:', error);
    } finally {
      setLoading(false);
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
      key: "kode_org",
      label: "Kode Organisasi",
      minWidth: "min-w-[120px] max-w-[150px]",
      render: (item: Organisasi) => <span>{item.kode_org || "-"}</span>,
    },
    {
      key: "nama_org",
      label: "Organisasi/Unit Kerja",
      minWidth: "min-w-[180px] max-w-[220px]",
      allowBreak: true,
      render: (item: Organisasi) => <span>{item.nama_org || "-"}</span>,
    },
    {
      key: "eselon",
      label: "Eselon",
      minWidth: "min-w-[60px] max-w-[80px]",
      textAlign: 'center' as const,
      render: (item: Organisasi) => <span>{item.eselon || "-"}</span>,
    },
    {
      key: "org_induk",
      label: "Organisasi Induk",
      minWidth: "min-w-[180px] max-w-[220px]",
      allowBreak: true,
      render: (item: Organisasi) => <span>{item.org_induk || "-"}</span>,
    },
    {
      key: "pimpinan",
      label: "Pimpinan",
      minWidth: "min-w-[180px] max-w-[220px]",
      allowBreak: true,
      render: (item: Organisasi) => <span>{item.pimpinan || "-"}</span>,
    },
    {
      key: "jab_pimpinan",
      label: "Jabatan Pimpinan",
      minWidth: "min-w-[120px] max-w-[150px]",
      allowBreak: true,
      render: (item: Organisasi) => <span>{item.jab_pimpinan || "-"}</span>,
    },
  ];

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

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-dark dark:text-white">
          Data Organisasi
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Sistem Informasi Kepegawaian - Universitas Negeri Makassar
        </p>
      </div>

      {/* Dropdown Structure */}
      <div className="mb-6 rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card">
        <div className="p-4">
          <div className="relative">
            <button
              onClick={() => setShowStruktur(!showStruktur)}
              className="w-full flex items-center justify-between px-4 py-3 text-left bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors border border-gray-200 dark:border-gray-600"
            >
              <span className="text-gray-700 dark:text-gray-200 font-medium">
                Klik Untuk Lihat Struktur Organisasi
              </span>
              <svg
                className={`w-5 h-5 text-gray-500 dark:text-gray-400 transition-transform ${showStruktur ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            
            {showStruktur && (
              <div className="mt-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg shadow-lg">
                <div className="p-4">
                  <div className="text-center">
                    <img 
                      src="/images/strukturorganisasi.png" 
                      alt="Struktur Organisasi" 
                      className="max-w-full h-auto mx-auto rounded-lg"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                        const fallback = target.nextElementSibling as HTMLElement;
                        if (fallback) fallback.style.display = 'block';
                      }}
                    />
                    <div 
                      className="hidden text-center text-gray-400"
                      style={{ display: 'none' }}
                    >
                      <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      <p className="mt-2">Struktur Organisasi</p>
                      <p className="text-sm text-gray-500 mt-1">Gambar tidak tersedia</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card">
        <div className="p-6">
          <h2 className="mb-4 text-lg font-semibold text-dark dark:text-white">
            Sistem Informasi Kepegawaian - Universitas Negeri Makassar
          </h2>

          <DataTable
            title=""
            columns={columns}
            data={organisasi}
            searchPlaceholder="Search..."
            pageSize={10}
            enableResponsiveFont={true}
          />
        </div>
      </div>
    </div>
  );
}
