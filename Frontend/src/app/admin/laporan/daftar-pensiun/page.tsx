"use client";

import { DataTable } from "@/components/DataTable";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { pegawaiService } from "@/services/pegawaiService";

// Pensiun interface from backend
interface PensiunData {
  id_pegawai: number;
  nip: string;
  nama: string;
  jabatan: string;
  status: string;
  id_status_detail: number;
}

export default function DaftarPensiunPage() {
  const [pensiunData, setPensiunData] = useState<PensiunData[]>([]);
  const [loading, setLoading] = useState(false);
  const [successModal, setSuccessModal] = useState({ isOpen: false, title: "", message: "", type: "success" });
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    pegawaiId: 0,
    pegawaiNama: "",
  });

  // Load pensiun data from backend
  useEffect(() => {
    loadPensiunData();
  }, []);

  const loadPensiunData = async () => {
    try {
      setLoading(true);
      const data = await pegawaiService.getPegawaiPensiun();
      setPensiunData(data);
    } catch (error) {
      console.error('Failed to load pensiun data:', error);
      // Fallback to dummy data if API fails
      setPensiunData([
        {
          id_pegawai: 1,
          nip: "196412311986021004",
          nama: "Drs. Bakkarang, M.Pd",
          jabatan: "Kepala Biro Akademik dan Kemahasiswaan",
          status: "PENSIUN",
          id_status_detail: 4
        },
        {
          id_pegawai: 2,
          nip: "196303101985101001",
          nama: "Jufri, SH, M.Si",
          jabatan: "Analis Kepegawaian Ahli Madya",
          status: "PENSIUN",
          id_status_detail: 4
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleUbahKeAktif = (id: number, nama: string) => {
    setConfirmModal({
      isOpen: true,
      pegawaiId: id,
      pegawaiNama: nama,
    });
  };

  const handleConfirmUbahKeAktif = async () => {
    const { pegawaiId, pegawaiNama } = confirmModal;
    
    try {
      // Update status to Aktif (id_status_detail = 1)
      await pegawaiService.updatePegawaiStatus(pegawaiId, 1);
      
      // Close confirm modal
      setConfirmModal({ isOpen: false, pegawaiId: 0, pegawaiNama: "" });
      
      // Show success modal
      setSuccessModal({
        isOpen: true,
        title: "Status Berhasil Diubah",
        message: `Status pegawai ${pegawaiNama} berhasil diubah menjadi Aktif.`,
        type: "success"
      });
      
      // Reload data
      await loadPensiunData();
    } catch (error: any) {
      console.error('Failed to update status:', error);
      const message = error.response?.data?.message || error.message || 'Gagal mengubah status. Silakan coba lagi.';
      
      // Close confirm modal
      setConfirmModal({ isOpen: false, pegawaiId: 0, pegawaiNama: "" });
      
      // Show error modal
      setSuccessModal({
        isOpen: true,
        title: "Gagal Mengubah Status",
        message: message,
        type: "error"
      });
    }
  };

  const handleExportCSV = () => {
    if (pensiunData.length === 0) {
      alert('Tidak ada data untuk diekspor');
      return;
    }

    // Create CSV content
    const headers = ['No', 'NIP', 'Nama', 'Jabatan', 'Status'];
    const csvContent = [
      headers.join(','),
      ...pensiunData.map((item, index) => 
        [
          index + 1,
          item.nip,
          `"${item.nama}"`, // Wrap in quotes to handle commas
          `"${item.jabatan}"`,
          item.status
        ].join(',')
      )
    ].join('\n');

    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `daftar_pensiun_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportExcel = () => {
    if (pensiunData.length === 0) {
      alert('Tidak ada data untuk diekspor');
      return;
    }

    // Create HTML table for Excel
    const headers = ['No', 'NIP', 'Nama', 'Jabatan', 'Status'];
    const tableContent = [
      '<table>',
      '<thead><tr>' + headers.map(h => `<th>${h}</th>`).join('') + '</tr></thead>',
      '<tbody>',
      ...pensiunData.map((item, index) => 
        `<tr>
          <td>${index + 1}</td>
          <td>${item.nip}</td>
          <td>${item.nama}</td>
          <td>${item.jabatan}</td>
          <td>${item.status}</td>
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
    link.setAttribute('download', `daftar_pensiun_${new Date().toISOString().split('T')[0]}.xls`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
      minWidth: "min-w-[150px] max-w-[180px]",
      render: (item: PensiunData) => <span>{item.nip || "-"}</span>,
    },
    {
      key: "nama",
      label: "Nama",
      minWidth: "min-w-[140px] max-w-[180px]",
      allowBreak: true,
      render: (item: PensiunData) => <span>{item.nama || "-"}</span>,
    },
    {
      key: "jabatan",
      label: "Jabatan",
      minWidth: "min-w-[180px] max-w-[220px]",
      allowBreak: true,
      render: (item: PensiunData) => <span>{item.jabatan || "-"}</span>,
    },
    {
      key: "status",
      label: "Status",
      minWidth: "min-w-[80px] max-w-[100px]",
      textAlign: 'center' as const,
      render: (item: PensiunData) => (
        <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-300">
          {item.status}
        </span>
      ),
    },
    {
      key: "action",
      label: "Action",
      minWidth: "min-w-[80px] max-w-[100px]",
      textAlign: 'center' as const,
      render: (item: PensiunData) => (
        <div className="flex justify-center">
          <button
            onClick={() => handleUbahKeAktif(item.id_pegawai, item.nama)}
            className="whitespace-nowrap rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-white transition hover:bg-primary/90"
          >
            Ubah ke Aktif
          </button>
        </div>
      ),
    },
  ];

  return (
    <>
      <div>
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-dark dark:text-white">
            Laporan Data Pensiun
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
                Data Pegawai Pensiun
              </p>
            </div>

            {/* Export Buttons */}
            <div className="mb-4 flex gap-2">
              <button 
                onClick={() => handleExportCSV()}
                className="rounded border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                CSV
              </button>
              <button 
                onClick={() => handleExportExcel()}
                className="rounded border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                EXCEL
              </button>
            </div>

            <div className="overflow-x-auto">
              <DataTable
                title=""
                columns={columns}
                data={pensiunData}
                searchPlaceholder="Search..."
                pageSize={10}
                enableResponsiveFont={true}
                className="min-w-[900px]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Success/Error Modal */}
      {successModal.isOpen && (() => {
        const modalContent = (
          <div 
            className="fixed inset-0"
            style={{ 
              zIndex: 99999,
              isolation: "isolate"
            }}
          >
            <div
              className="absolute inset-0 bg-black bg-opacity-60 backdrop-blur-sm"
              onClick={() => setSuccessModal({ isOpen: false, title: "", message: "", type: "success" })}
              style={{ pointerEvents: "auto" }}
            />
            
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-2xl pointer-events-auto">
                <div className="flex items-center mb-4">
                  <div className={`w-12 h-12 ${successModal.type === "success" ? "bg-green-100" : "bg-red-100"} rounded-full flex items-center justify-center mr-4`}>
                    {successModal.type === "success" ? (
                      <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    )}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{successModal.title}</h3>
                  </div>
                </div>
                
                <div className="mb-6">
                  <div className={`${successModal.type === "success" ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"} border rounded-lg p-4`}>
                    <p className={`text-sm ${successModal.type === "success" ? "text-green-800" : "text-red-800"}`}>{successModal.message}</p>
                  </div>
                </div>
                
                <div className="flex justify-end">
                  <button
                    onClick={() => setSuccessModal({ isOpen: false, title: "", message: "", type: "success" })}
                    className={`px-4 py-2 ${successModal.type === "success" ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"} text-white rounded-lg transition-colors`}
                  >
                    OK
                  </button>
                </div>
              </div>
            </div>
          </div>
        );

        if (typeof window !== "undefined") {
          return createPortal(modalContent, document.body);
        }
        return null;
      })()}

      {/* Confirm Modal */}
      {confirmModal.isOpen && (() => {
        const modalContent = (
          <div 
            className="fixed inset-0"
            style={{ 
              zIndex: 99999,
              isolation: "isolate"
            }}
          >
            <div
              className="absolute inset-0 bg-black bg-opacity-60 backdrop-blur-sm"
              onClick={() => setConfirmModal({ isOpen: false, pegawaiId: 0, pegawaiNama: "" })}
              style={{ pointerEvents: "auto" }}
            />
            
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-2xl pointer-events-auto">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mr-4">
                    <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-1.333-2.694-1.333-3.464 0L4.082 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Konfirmasi Ubah Status</h3>
                    <p className="text-sm text-gray-600 mt-1">Ubah status pegawai menjadi Aktif</p>
                  </div>
                </div>
                
                <div className="mb-6">
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <p className="text-sm text-yellow-800">
                      Apakah Anda yakin ingin mengubah status <span className="font-medium">{confirmModal.pegawaiNama}</span> menjadi <span className="font-medium">Aktif</span>?
                    </p>
                    <p className="text-sm text-yellow-700 mt-2">
                      Pegawai akan kembali aktif dalam sistem.
                    </p>
                  </div>
                </div>
                
                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setConfirmModal({ isOpen: false, pegawaiId: 0, pegawaiNama: "" })}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    onClick={handleConfirmUbahKeAktif}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    Ya, Ubah ke Aktif
                  </button>
                </div>
              </div>
            </div>
          </div>
        );

        if (typeof window !== "undefined") {
          return createPortal(modalContent, document.body);
        }
        return null;
      })()}
    </>
  );
}
