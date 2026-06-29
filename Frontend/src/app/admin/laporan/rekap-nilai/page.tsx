"use client";

import { useState, useEffect } from "react";
import { DataTable } from "@/components/DataTable";
import { rekapNilaiService, RekapNilai } from "@/services/rekapNilaiService";

export default function RekapNilaiPage() {
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 10 }, (_, i) => currentYear - i);
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [data, setData] = useState<RekapNilai[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch data based on selected year
  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await rekapNilaiService.getRekapNilaiByTahun(selectedYear);
      setData(response);
    } catch (error) {
      console.error('Error fetching rekap nilai:', error);
      // Set empty data on error
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  // Initial data fetch and when year changes
  useEffect(() => {
    fetchData();
  }, [selectedYear]);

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
      minWidth: "min-w-[90px]",
      render: (item: any) => <span>{item.nip || "-"}</span>,
    },
    {
      key: "nama",
      label: "Nama",
      minWidth: "min-w-[100px]",
      allowBreak: true,
      render: (item: any) => <span>{item.nama || "-"}</span>,
    },
    {
      key: "tahun",
      label: "Thn",
      minWidth: "min-w-[35px] max-w-[40px]",
      textAlign: 'center' as const,
      render: (item: any) => <span>{item.tahun || "-"}</span>,
    },
    {
      key: "kinerja",
      label: "Kinerja",
      minWidth: "min-w-[50px]",
      textAlign: 'center' as const,
      allowBreak: true,
      render: (item: any) => <span>{item.kinerja || "-"}</span>,
    },
    {
      key: "orientasi_pelayanan",
      label: "Orientasi Pelayanan",
      minWidth: "min-w-[85px]",
      textAlign: 'center' as const,
      allowBreak: true,
      render: (item: any) => <span>{item.orientasi_pelayanan || "-"}</span>,
    },
    {
      key: "integritas",
      label: "Integritas",
      minWidth: "min-w-[60px]",
      textAlign: 'center' as const,
      allowBreak: true,
      render: (item: any) => <span>{item.integritas || "-"}</span>,
    },
    {
      key: "komitmen",
      label: "Komitmen",
      minWidth: "min-w-[60px]",
      textAlign: 'center' as const,
      allowBreak: true,
      render: (item: any) => <span>{item.komitmen || "-"}</span>,
    },
    {
      key: "disiplin",
      label: "Disiplin",
      minWidth: "min-w-[50px]",
      textAlign: 'center' as const,
      allowBreak: true,
      render: (item: any) => <span>{item.disiplin || "-"}</span>,
    },
    {
      key: "kerjasama",
      label: "Kerjasama",
      minWidth: "min-w-[60px]",
      textAlign: 'center' as const,
      allowBreak: true,
      render: (item: any) => <span>{item.kerjasama || "-"}</span>,
    },
    {
      key: "kepemimpinan",
      label: "Kepemimpinan",
      minWidth: "min-w-[75px]",
      textAlign: 'center' as const,
      allowBreak: true,
      render: (item: any) => <span>{item.kepemimpinan || "-"}</span>,
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-dark dark:text-white">
          Rekap Nilai PPKP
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
          
          {/* Year Filter */}
          <div className="mb-4 flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Pilih Tahun</span>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="rounded-md border border-gray-300 bg-primary px-3 py-1.5 text-sm text-white focus:border-primary focus:outline-none dark:border-gray-600"
            >
              {years.map((year) => (
                <option key={year} value={year} className="bg-white text-gray-900">
                  {year}
                </option>
              ))}
            </select>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex justify-center py-8">
              <div className="text-gray-500">Loading data...</div>
            </div>
          )}

          {/* No Data State */}
          {!loading && data.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8">
              <div className="text-gray-500 text-center">
                <p className="mb-2">Tidak ada data PPKP untuk tahun {selectedYear}</p>
                <p className="text-sm">Silakan pilih tahun lain atau tambahkan data PPKP terlebih dahulu</p>
              </div>
            </div>
          )}

          {/* Data Table */}
          {!loading && data.length > 0 && (
            <DataTable
              title=""
              columns={columns}
              data={data}
              searchPlaceholder="Search..."
              pageSize={10}
              enableResponsiveFont={true}
            />
          )}
        </div>
      </div>
    </div>
  );
}
