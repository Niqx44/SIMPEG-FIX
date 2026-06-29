"use client";

import { useState, useEffect } from "react";
import { DataTable } from "@/components/DataTable";
import { kenaikanPangkatService, KenaikanPangkat } from "@/services/kenaikanPangkatService";

// Icon untuk Download
function DownloadIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M10 3.75V12.9167M10 12.9167L7.08333 10M10 12.9167L12.9167 10M3.75 15.4167H16.25"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function KenaikanPangkatPage() {
  const [data, setData] = useState<KenaikanPangkat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    current_page: 1,
    per_page: 10,
    total: 0,
    total_pages: 0,
  });
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch data from API
  const fetchData = async (page = 1, search = "") => {
    try {
      setLoading(true);
      setError(null);
      const response = await kenaikanPangkatService.getAll({
        page,
        limit: pagination.per_page,
        search: search || undefined,
      });
      
      if (response.success) {
        const dataItems = (response.data as any)?.data || [];
        setData(dataItems);
        setPagination((response.data as any)?.pagination || {
          current_page: 1,
          per_page: 10,
          total: dataItems.length,
          total_pages: 1,
        });
      } else {
        setError(response.message || "Failed to fetch data");
      }
    } catch (err) {
      setError("An error occurred while fetching data");
      console.error("Error fetching kenaikan pangkat data:", err);
    } finally {
      setLoading(false);
    }
  };

  // Handle search
  const handleSearch = (searchValue: string) => {
    setSearchTerm(searchValue);
    fetchData(1, searchValue);
  };

  // Handle page change
  const handlePageChange = (page: number) => {
    setPagination(prev => ({ ...prev, current_page: page }));
    fetchData(page, searchTerm);
  };

  // Handle file download
  const handleFileAction = async (filename: string) => {
    if (!filename || filename === "-") {
      return;
    }
    
    try {
      await kenaikanPangkatService.downloadFile(filename);
    } catch (error) {
      console.error("Error downloading file:", error);
    }
  };

  // Handle export CSV
  const handleExportCSV = () => {
    if (data.length === 0) {
      alert('Tidak ada data untuk diekspor');
      return;
    }

    // Create CSV content
    const headers = ['No', 'NIP', 'Nama', 'Pendidikan', 'Golongan', 'TMT Golongan', 'File'];
    const csvContent = [
      headers.join(','),
      ...data.map((item, index) => 
        [
          index + 1,
          item.nip,
          `"${item.nama}"`, // Wrap in quotes to handle commas
          item.pendidikan,
          item.golongan,
          item.tmt_golongan,
          item.file
        ].join(',')
      )
    ].join('\n');

    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `kenaikan_pangkat_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Handle export Excel
  const handleExportExcel = () => {
    if (data.length === 0) {
      alert('Tidak ada data untuk diekspor');
      return;
    }

    // Create HTML table for Excel
    const headers = ['No', 'NIP', 'Nama', 'Pendidikan', 'Golongan', 'TMT Golongan', 'File'];
    const tableContent = [
      '<table>',
      '<thead><tr>' + headers.map(h => `<th>${h}</th>`).join('') + '</tr></thead>',
      '<tbody>',
      ...data.map((item, index) => 
        `<tr>
          <td>${index + 1}</td>
          <td>${item.nip}</td>
          <td>${item.nama}</td>
          <td>${item.pendidikan}</td>
          <td>${item.golongan}</td>
          <td>${item.tmt_golongan}</td>
          <td>${item.file}</td>
        </tr>`
      ),
      '</tbody>',
      '</table>'
    ].join('');

    // Create blob and download
    const blob = new Blob([tableContent], { 
      type: 'application/vnd.ms-excel;charset=utf-8;' 
    });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `kenaikan_pangkat_${new Date().toISOString().split('T')[0]}.xls`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Initial data fetch
  useEffect(() => {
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
      minWidth: "min-w-[140px] max-w-[180px]",
      allowBreak: true,
      render: (item: any) => <span>{item.nip || "-"}</span>,
    },
    {
      key: "nama",
      label: "Nama",
      minWidth: "min-w-[180px] max-w-[220px]",
      allowBreak: true,
      render: (item: any) => <span>{item.nama || "-"}</span>,
    },
    {
      key: "pendidikan",
      label: "Pendidikan",
      minWidth: "min-w-[100px] max-w-[120px]",
      render: (item: any) => <span>{item.pendidikan || "-"}</span>,
    },
    {
      key: "golongan",
      label: "Golongan",
      minWidth: "min-w-[90px] max-w-[110px]",
      render: (item: any) => <span>{item.golongan || "-"}</span>,
    },
    {
      key: "tmtGolongan",
      label: "TMT Golongan",
      minWidth: "min-w-[120px] max-w-[140px]",
      allowBreak: true,
      render: (item: any) => <span>{item.tmtGolongan || "-"}</span>,
    },
    {
      key: "file",
      label: "File",
      minWidth: "min-w-[80px] max-w-[100px]",
      textAlign: 'center' as const,
      render: (item: any) => (
        <div className="flex justify-center">
          {item.file && item.file !== "-" && (
            <button
              onClick={() => handleFileAction(item.file)}
              className="text-primary transition hover:text-primary/80"
              title="Download File"
            >
              <DownloadIcon />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-dark dark:text-white">
          Laporan Data Kenaikan Pangkat
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Sistem Informasi Kepegawaian - Universitas Negeri Makassar
        </p>
      </div>

      {/* Table */}
      <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card">
        <div className="p-6">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-dark dark:text-white">
              Sistem Informasi Kepegawaian - Universitas Negeri Makassar
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Data Kenaikan Pangkat
            </p>
          </div>

          {/* Export Buttons */}
          <div className="mb-4 flex gap-2">
            <button 
              onClick={handleExportCSV}
              className="rounded border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              CSV
            </button>
            <button 
              onClick={handleExportExcel}
              className="rounded border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              EXCEL
            </button>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : error ? (
              <div className="flex justify-center py-8">
                <div className="text-red-500 text-center">
                  <p className="font-medium">Error loading data</p>
                  <p className="text-sm">{error}</p>
                </div>
              </div>
            ) : (
              <DataTable
                title=""
                columns={columns}
                data={data}
                searchPlaceholder="Search..."
                pageSize={pagination.per_page}
                enableResponsiveFont={true}
                className="min-w-[800px]"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
