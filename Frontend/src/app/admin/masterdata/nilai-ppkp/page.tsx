"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { DataTable } from "@/components/DataTable";
import { ppkpService, PegawaiPPKP } from "@/services/ppkpService";

// Icon Eye untuk Detail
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

export default function NilaiPPKPPage() {
  const router = useRouter();
  const [pegawaiData, setPegawaiData] = useState<PegawaiPPKP[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPegawaiData();
  }, []);

  const fetchPegawaiData = async () => {
    try {
      setLoading(true);
      const response = await ppkpService.getAllPegawai();
      if (response.success) {
        setPegawaiData(response.data);
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError("Failed to fetch pegawai data");
      console.error("Error fetching pegawai data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRiwayatPPKP = (nip: string, nama: string) => {
    router.push(`/admin/masterdata/nilai-ppkp/riwayat?nip=${nip}&nama=${encodeURIComponent(nama)}`);
  };

  const columns = [
    {
      key: "no",
      label: "No.",
      minWidth: "min-w-[50px] max-w-[60px]",
      textAlign: 'center' as const,
      render: (_: any, index: number) => index + 1,
    },
    {
      key: "nip",
      label: "Nip",
      minWidth: "min-w-[120px] max-w-[150px]",
      allowBreak: true,
      render: (item: any) => <span className="text-xs">{item.nip || "-"}</span>,
    },
    {
      key: "nama",
      label: "Nama",
      minWidth: "min-w-[100px] max-w-[150px]",
      allowBreak: true,
      render: (item: any) => <span className="text-xs">{item.nama || "-"}</span>,
    },
    {
      key: "detail",
      label: "Detail",
      minWidth: "min-w-[60px] max-w-[80px]",
      textAlign: 'center' as const,
      render: (item: any) => (
        <div className="flex justify-center">
          <button
            onClick={() => handleRiwayatPPKP(item.nip, item.nama)}
            className="text-primary transition hover:text-primary/80"
            title="Riwayat PPKP"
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
          PPKP
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Sistem Informasi Kepegawaian - Penilaian Prestasi Kinerja Pegawai
        </p>
      </div>

      {/* Table */}
      <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card">
        <div className="p-6">
          <h2 className="mb-4 text-lg font-semibold text-dark dark:text-white">
            Sistem Informasi Kepegawaian - Penilaian Prestasi Kinerja Pegawai
          </h2>

          <DataTable
            title=""
            columns={columns}
            data={pegawaiData || []}
            searchPlaceholder="Search..."
            pageSize={10}
            enableResponsiveFont={true}
          />
        </div>
      </div>
    </div>
  );
}
