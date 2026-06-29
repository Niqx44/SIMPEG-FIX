"use client";

import { DataTable } from "@/components/DataTable";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { NotifikasiModal } from "../_components/notifikasi-modal";
import { riwayatPendidikanService, RiwayatPendidikan } from "@/services/riwayatPendidikanService";

// Icon Approve (Checkmark Hijau)
function ApproveIcon() {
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
        d="M10 0C4.477 0 0 4.477 0 10C0 15.523 4.477 20 10 20C15.523 20 20 15.523 20 10C20 4.477 15.523 0 10 0ZM8 15L3 10L4.41 8.59L8 12.17L15.59 4.58L17 6L8 15Z"
        fill="#219653"
      />
    </svg>
  );
}

// Icon Reject (X Merah)
function RejectIcon() {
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
        d="M10 0C4.477 0 0 4.477 0 10C0 15.523 4.477 20 10 20C15.523 20 20 15.523 20 10C20 4.477 15.523 0 10 0ZM15 13.59L13.59 15L10 11.41L6.41 15L5 13.59L8.59 10L5 6.41L6.41 5L10 8.59L13.59 5L15 6.41L11.41 10L15 13.59Z"
        fill="#D34053"
      />
    </svg>
  );
}

// Icon Notifikasi (Bell Kuning)
function NotifikasiIcon() {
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
        d="M10 1.042A6.458 6.458 0 003.542 7.5v.587c0 .58-.172 1.148-.495 1.631l-.957 1.436a2.934 2.934 0 001.67 4.459c.63.171 1.264.316 1.903.435l.002.005c.64 1.71 2.353 2.905 4.335 2.905 1.982 0 3.694-1.196 4.335-2.905l.002-.005a23.736 23.736 0 001.903-.435 2.934 2.934 0 001.67-4.459l-.958-1.436a2.941 2.941 0 01-.494-1.631V7.5A6.458 6.458 0 0010 1.042zm2.813 15.239a23.71 23.71 0 01-5.627 0c.593.85 1.623 1.427 2.814 1.427 1.19 0 2.221-.576 2.813-1.427zM4.792 7.5a5.208 5.208 0 1110.416 0v.587c0 .827.245 1.636.704 2.325l.957 1.435c.638.957.151 2.257-.958 2.56a22.467 22.467 0 01-11.822 0 1.684 1.684 0 01-.959-2.56l.958-1.435a4.192 4.192 0 00.704-2.325V7.5z"
        fill="#FFA70B"
      />
    </svg>
  );
}

// Icon Eye untuk File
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

// Dummy data untuk riwayat pendidikan
const dummyRiwayatPendidikan: RiwayatPendidikan[] = [];

export default function ApprovalRiwayatPendidikanPage() {
  const [data, setData] = useState<RiwayatPendidikan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const [notifikasiModal, setNotifikasiModal] = useState<{
    isOpen: boolean;
    pegawaiNama: string;
    itemId: number;
    idPegawai: number;
    type: string;
  }>({
    isOpen: false,
    pegawaiNama: "",
    itemId: 0,
    idPegawai: 0,
    type: "",
  });

  const [successModal, setSuccessModal] = useState({
    isOpen: false,
    title: "",
    message: ""
  });

  // Load data from API
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Load pending riwayat pendidikan (data pegawai sudah included)
        const result = await riwayatPendidikanService.getPending();
        setData(result);
      } catch (err: any) {
        setError(err.message || "Gagal memuat data");
        console.error("Error loading riwayat pendidikan:", err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [refreshKey]);

  const handleApprove = async (id: number, idPegawai: number, type: string) => {
    try {
      await riwayatPendidikanService.approve(id);
      setSuccessModal({
        isOpen: true,
        title: "Berhasil Disetujui",
        message: "Data riwayat pendidikan berhasil disetujui."
      });
      setRefreshKey(prev => prev + 1); // Refresh data
    } catch (err: any) {
      console.error("Error approving:", err);
      setSuccessModal({
        isOpen: true,
        title: "Gagal Disetujui",
        message: err.message || "Gagal menyetujui data riwayat pendidikan."
      });
    }
  };

  const handleReject = async (id: number, idPegawai: number, type: string) => {
    try {
      await riwayatPendidikanService.reject(id);
      setSuccessModal({
        isOpen: true,
        title: "Berhasil Ditolak",
        message: "Data riwayat pendidikan berhasil ditolak."
      });
      setRefreshKey(prev => prev + 1); // Refresh data
    } catch (err: any) {
      console.error("Error rejecting:", err);
      setSuccessModal({
        isOpen: true,
        title: "Gagal Ditolak",
        message: err.message || "Gagal menolak data riwayat pendidikan."
      });
    }
  };

  const handleNotifikasi = (id: number, idPegawai: number, type: string, nama: string) => {
    setNotifikasiModal({
      isOpen: true,
      pegawaiNama: nama,
      itemId: id,
      idPegawai: idPegawai,
      type,
    });
  };

  const handleConfirmNotifikasi = async (data: { judul: string; deskripsi: string }) => {
    try {
      await riwayatPendidikanService.sendNotification(
        notifikasiModal.itemId,
        notifikasiModal.idPegawai,
        data.judul,
        data.deskripsi
      );
      setNotifikasiModal({ isOpen: false, pegawaiNama: "", itemId: 0, idPegawai: 0, type: "" });
      setSuccessModal({
        isOpen: true,
        title: "Notifikasi Terkirim",
        message: "Notifikasi berhasil dikirim ke pegawai."
      });
    } catch (err: any) {
      console.error("Error sending notification:", err);
      setNotifikasiModal({ isOpen: false, pegawaiNama: "", itemId: 0, idPegawai: 0, type: "" });
      setSuccessModal({
        isOpen: true,
        title: "Gagal Mengirim Notifikasi",
        message: err.message || "Gagal mengirim notifikasi."
      });
    }
  };

  // Get file URL helper
  const getFileUrl = (filePath: string): string => {
    return riwayatPendidikanService.getFileUrl(filePath);
  };

  // Transform API data to table format
  const transformData = (item: RiwayatPendidikan) => {
    return {
      id: item.id_ripen,
      idPegawai: item.id_pegawai,
      nip: item.nip || "-",
      namaPegawai: item.nama_pegawai || "-",
      jenjang: item.jenjang || "-",
      lembaga: item.lembaga || "-",
      prodi: item.prodi || "-",
      tanggalLulus: item.tgl_lulus || "-",
      noIjazah: item.no_ijazah || "-",
      file: item.file,
      status: item.status_kode || "PENDING",
    };
  };

  // Table columns for riwayat pendidikan approval
  const riwayatPendidikanColumns = [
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
      minWidth: "min-w-[120px] max-w-[150px]",
      allowBreak: true,
      render: (item: any) => <span>{item.nip || "-"}</span>,
    },
    {
      key: "namaPegawai",
      label: "Nama Pegawai",
      minWidth: "min-w-[150px] max-w-[180px]",
      allowBreak: true,
      render: (item: any) => <span>{item.namaPegawai || "-"}</span>,
    },
    {
      key: "jenjang",
      label: "Jenjang",
      minWidth: "min-w-[80px] max-w-[100px]",
      allowBreak: true,
      render: (item: any) => <span>{item.jenjang || "-"}</span>,
    },
    {
      key: "lembaga",
      label: "Lembaga",
      minWidth: "min-w-[150px] max-w-[180px]",
      allowBreak: true,
      render: (item: any) => <span>{item.lembaga || "-"}</span>,
    },
    {
      key: "prodi",
      label: "Program Studi",
      minWidth: "min-w-[150px] max-w-[180px]",
      allowBreak: true,
      render: (item: any) => <span>{item.prodi || "-"}</span>,
    },
    {
      key: "tanggalLulus",
      label: "Tgl Lulus",
      minWidth: "min-w-[100px] max-w-[120px]",
      render: (item: any) => <span>{item.tanggalLulus || "-"}</span>,
    },
    {
      key: "noIjazah",
      label: "No. Ijazah",
      minWidth: "min-w-[120px] max-w-[150px]",
      allowBreak: true,
      render: (item: any) => <span>{item.noIjazah || "-"}</span>,
    },
    {
      key: "status",
      label: "Status",
      minWidth: "min-w-[100px] max-w-[120px]",
      render: (item: any) => {
        const statusKode = item.status || 'PENDING';
        let badgeClass = "px-2 py-1 text-xs rounded-full ";
        let statusText = statusKode;
        
        switch (statusKode) {
          case 'PENDING':
            badgeClass += "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300";
            statusText = "Menunggu Approval";
            break;
          case 'APPROVED':
            badgeClass += "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
            statusText = "Disetujui";
            break;
          case 'REJECTED':
            badgeClass += "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
            statusText = "Ditolak";
            break;
          default:
            badgeClass += "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300";
            statusText = "Tidak Diketahui";
        }
        
        return <span className={badgeClass}>{statusText}</span>;
      },
    },
    {
      key: "file",
      label: "File",
      minWidth: "min-w-[50px] max-w-[60px]",
      textAlign: 'center' as const,
      render: (item: any) => (
        <div className="flex justify-center">
          {item.file ? (
            <button
              onClick={() => window.open(getFileUrl(item.file), '_blank')}
              className="text-blue-600 hover:text-blue-800 transition"
              title="Lihat File"
            >
              <EyeIcon />
            </button>
          ) : (
            <span className="text-gray-400">-</span>
          )}
        </div>
      ),
    },
    {
      key: "action",
      label: "Action",
      minWidth: "min-w-[150px] max-w-[180px]",
      textAlign: 'center' as const,
      render: (item: any) => (
        <div className="flex justify-center gap-2">
          <button
            onClick={() => handleApprove(item.id, item.idPegawai, "riwayat-pendidikan")}
            className="transition hover:opacity-80"
            title="Approve"
          >
            <ApproveIcon />
          </button>
          <button
            onClick={() => handleReject(item.id, item.idPegawai, "riwayat-pendidikan")}
            className="transition hover:opacity-80"
            title="Reject"
          >
            <RejectIcon />
          </button>
          <button
            onClick={() => handleNotifikasi(item.id, item.idPegawai, "riwayat-pendidikan", item.namaPegawai)}
            className="transition hover:opacity-80"
            title="Kirim Notifikasi"
          >
            <NotifikasiIcon />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center space-x-2 text-sm text-gray-600">
        <Link href="/admin" className="hover:text-blue-600">
          Dashboard
        </Link>
        <span>/</span>
        <Link href="/admin/approval" className="hover:text-blue-600">
          Approval Data
        </Link>
        <span>/</span>
        <span className="text-gray-900 font-medium">Riwayat Pendidikan</span>
      </div>

      {/* Header */}
      <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card">
        <div className="border-b border-stroke px-6 py-4 dark:border-dark-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Approval Riwayat Pendidikan
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                Menampilkan data riwayat pendidikan yang menunggu approval
              </p>
              <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                💡 Klik ikon approve/reject untuk menyetujui atau menolak data
              </p>
            </div>
            <Link
              href="/admin/approval"
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
            >
              Kembali
            </Link>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card p-6">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-2 text-gray-600">Loading data...</span>
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <div className="text-red-600 mb-2">
                <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-red-600">{error}</p>
              <button 
                onClick={() => setRefreshKey(prev => prev + 1)}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Retry
              </button>
            </div>
          ) : data.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-gray-400 mb-2">
                <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <p className="text-gray-600">Tidak ada data riwayat pendidikan yang menunggu approval</p>
            </div>
          ) : (
            <DataTable
              title=""
              columns={riwayatPendidikanColumns}
              data={data.map(transformData)}
              searchPlaceholder="Search..."
              pageSize={10}
              enableResponsiveFont={true}
              className="min-w-[800px]"
            />
          )}
        </div>
      </div>

      {/* Notifikasi Modal */}
      <NotifikasiModal
        isOpen={notifikasiModal.isOpen}
        onClose={() => setNotifikasiModal({ isOpen: false, pegawaiNama: "", itemId: 0, idPegawai: 0, type: "" })}
        onConfirm={handleConfirmNotifikasi}
        pegawaiNama={notifikasiModal.pegawaiNama}
      />

      {/* Success Modal */}
      {successModal.isOpen && createPortal(
        <div 
          className="fixed inset-0"
          style={{ zIndex: 99999, isolation: "isolate" }}
        >
          <div
            className="absolute inset-0 bg-black bg-opacity-60 backdrop-blur-sm"
            onClick={() => setSuccessModal({ isOpen: false, title: "", message: "" })}
            style={{ pointerEvents: "auto" }}
          />
          
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4 shadow-2xl pointer-events-auto">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mr-4">
                  <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{successModal.title}</h3>
                </div>
              </div>
              
              <div className="mb-6">
                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                  <p className="text-sm text-green-800 dark:text-green-300">{successModal.message}</p>
                </div>
              </div>
              
              <div className="flex justify-end">
                <button
                  onClick={() => setSuccessModal({ isOpen: false, title: "", message: "" })}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  OK
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
