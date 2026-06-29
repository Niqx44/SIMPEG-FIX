"use client";

import { useState, useEffect } from "react";
import { DataTable } from "@/components/DataTable";
import { daftarUrutKepangkatanService, DaftarUrutKepangkatan } from "@/services/daftarUrutKepangkatanService";

export default function DaftarUrutKepangkatanPage() {
  const [data, setData] = useState<DaftarUrutKepangkatan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const result = await daftarUrutKepangkatanService.getAllDaftarUrutKepangkatan();
        setData(result);
      } catch (err) {
        console.error('Error fetching daftar urut kepangkatan:', err);
        setError('Failed to load data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);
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
      minWidth: "min-w-[160px] max-w-[200px]",
      allowBreak: true,
      render: (item: DaftarUrutKepangkatan) => <span>{item.nip || "-"}</span>,
    },
    {
      key: "nama",
      label: "Nama",
      minWidth: "min-w-[180px] max-w-[220px]",
      allowBreak: true,
      render: (item: DaftarUrutKepangkatan) => <span>{item.nama || "-"}</span>,
    },
    {
      key: "pangkat",
      label: "Pangkat",
      minWidth: "min-w-[100px] max-w-[120px]",
      allowBreak: true,
      render: (item: DaftarUrutKepangkatan) => <span>{item.pangkat || "-"}</span>,
    },
    {
      key: "golongan",
      label: "Golongan",
      minWidth: "min-w-[90px] max-w-[110px]",
      render: (item: DaftarUrutKepangkatan) => <span>{item.golongan || "-"}</span>,
    },
    {
      key: "tmt_golongan",
      label: "TMT Golongan",
      minWidth: "min-w-[110px] max-w-[130px]",
      allowBreak: true,
      render: (item: DaftarUrutKepangkatan) => <span>{item.tmt_golongan || "-"}</span>,
    },
    {
      key: "jabatan",
      label: "Jabatan",
      minWidth: "min-w-[140px] max-w-[180px]",
      allowBreak: true,
      render: (item: DaftarUrutKepangkatan) => <span>{item.jabatan || "-"}</span>,
    },
    {
      key: "masa_kerja",
      label: "Masa Kerja",
      minWidth: "min-w-[100px] max-w-[120px]",
      allowBreak: true,
      render: (item: DaftarUrutKepangkatan) => <span>{item.masa_kerja || "-"}</span>,
    },
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-red-500 text-center">
          <p className="text-lg font-semibold">Error</p>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-dark dark:text-white">
          Laporan Daftar Urut Kepangkatan
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Sistem Informasi Kepegawaian - Universitas Negeri Makassar
        </p>
      </div>

      {/* Table */}
      <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card">
        <div className="p-6">
          <h2 className="mb-4 text-lg font-semibold text-dark dark:text-white">
            Sistem Informasi Kepegawaian - Universitas Negeri Makassar
          </h2>
          <div className="overflow-x-auto">
            <DataTable
              title=""
              columns={columns}
              data={data}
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
