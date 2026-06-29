"use client";

import { DataTable } from "@/components/DataTable";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { createPortal } from "react-dom";
import { ResetPasswordModal } from "./_components/reset-password-modal";
import { TambahPegawaiModal } from "./_components/tambah-pegawai-modal";
import { UbahStatusModal, StatusChangeRequest } from "./_components/ubah-status-modal";
import { statusService, StatusPegawai } from "@/services/statusService";
import { pegawaiService } from "@/services/pegawaiService";
import { apiClient } from "@/services/apiClient";

// Pegawai interface from backend
interface Pegawai {
  id_pegawai: number;
  nip: string;
  nama: string;
  email: string;
  no_hp: string;
  jk: string;
  is_active: boolean;
  status_pegawai: string;
  status_detail?: any;
  created_at: string;
  updated_at: string;
}

export default function DetailPegawaiPage() {
  const params = useParams();
  const pegawaiId = params.id;

  // State untuk pegawai data
  const [pegawaiData, setPegawaiData] = useState<Pegawai[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusData, setStatusData] = useState<StatusPegawai[]>([]);
  const [statusLoading, setStatusLoading] = useState(false);
  const [nipDuplicateModal, setNipDuplicateModal] = useState({ isOpen: false, nip: "" });
  const [ubahStatusModal, setUbahStatusModal] = useState<{
    isOpen: boolean;
    pegawaiId: number | null;
    pegawaiNama: string;
    currentStatus: string;
  }>({
    isOpen: false,
    pegawaiId: null,
    pegawaiNama: "",
    currentStatus: "",
  });

  const [resetPasswordModal, setResetPasswordModal] = useState<{
    isOpen: boolean;
    pegawaiId: number | null;
    nama: string;
  }>({
    isOpen: false,
    pegawaiId: null,
    nama: "",
  });

  const [tambahPegawaiModal, setTambahPegawaiModal] = useState(false);
  const [successModal, setSuccessModal] = useState({ isOpen: false, title: "", message: "", type: "success" });

  // Load pegawai data from backend
  useEffect(() => {
    loadPegawaiData();
  }, []);

  // Load status data from backend
  useEffect(() => {
    const loadStatusData = async () => {
      try {
        setStatusLoading(true);
        const response = await statusService.getAllStatus();
        setStatusData(response.data?.status_list || []);
      } catch (error) {
        console.error('Failed to load status data:', error);
      } finally {
        setStatusLoading(false);
      }
    };
    
    loadStatusData();
  }, []);

  // Control body overflow and pointer events when modal is open
  useEffect(() => {
    if (nipDuplicateModal.isOpen) {
      document.body.style.overflow = 'hidden';
      document.body.style.pointerEvents = 'none';
    } else {
      document.body.style.overflow = 'unset';
      document.body.style.pointerEvents = 'auto';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
      document.body.style.pointerEvents = 'auto';
    };
  }, [nipDuplicateModal.isOpen]);

  const loadPegawaiData = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/pegawai');
      const pegawaiList = response.data.data || [];
      
      // Debug: Find the specific employee and log their data
      const targetPegawai = pegawaiList.find((p: any) => p.nip === '1000010');
      if (targetPegawai) {
        console.log("=== MAIN PAGE PEGAWAI DATA ===");
        console.log("targetPegawai:", targetPegawai);
        console.log("status_detail:", targetPegawai.status_detail);
        console.log("status_pegawai:", targetPegawai.status_pegawai);
        console.log("is_active:", targetPegawai.is_active);
      }
      
      setPegawaiData(pegawaiList);
    } catch (error) {
      console.error('Failed to load pegawai data:', error);
      // Fallback to dummy data if API fails
      setPegawaiData([
        {
          id_pegawai: 2,
          nip: "100004",
          nama: "Pegawai With Role",
          email: "role@test.com",
          no_hp: "",
          jk: "",
          is_active: true,
          status_pegawai: "Aktif",
          created_at: "",
          updated_at: ""
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleUbahStatus = (pegawaiId: number, pegawaiNama: string, currentStatus: string, statusDetail?: any) => {
    // Gunakan status_detail.nama_status jika ada, fallback ke status_pegawai
    const displayStatus = statusDetail?.nama_status || currentStatus;
    
    console.log("=== MAIN PAGE STATUS DATA ===");
    console.log("pegawaiId:", pegawaiId);
    console.log("pegawaiNama:", pegawaiNama);
    console.log("currentStatus:", currentStatus);
    console.log("statusDetail:", statusDetail);
    console.log("displayStatus:", displayStatus);
    
    setUbahStatusModal({
      isOpen: true,
      pegawaiId,
      pegawaiNama,
      currentStatus: displayStatus,
    });
  };

  const handleConfirmUbahStatus = async (data: StatusChangeRequest) => {
    if (!ubahStatusModal.pegawaiId) return;
    
    try {
      setStatusLoading(true);
      // Filter out empty fields to avoid Go parsing errors
      const filteredData = {
        id_status: data.id_status,
        tanggal_mulai: data.tanggal_mulai,
        ...(data.tanggal_selesai && { tanggal_selesai: data.tanggal_selesai }),
        ...(data.keterangan && { keterangan: data.keterangan })
      };
      
      console.log('Filtered request data:', filteredData);
      const response = await statusService.changePegawaiStatus(ubahStatusModal.pegawaiId, filteredData);
      console.log('Status changed successfully:', response);
      
      // Reload data
      await loadPegawaiData();
      
      // Close modal
      setUbahStatusModal({
        isOpen: false,
        pegawaiId: null,
        pegawaiNama: "",
        currentStatus: "",
      });
    } catch (error: any) {
      console.error('Failed to change status:', error);
      
      // Get error message from backend response
      const errorMessage = error.response?.data?.message || error.response?.data?.error || error.message || 'Gagal mengubah status. Silakan coba lagi.';
      
      // Check if it's a "same status" error from backend
      if (errorMessage.includes('already has status')) {
        alert(`Status tidak dapat diubah!\n\n${errorMessage}`);
      } else {
        alert(`Gagal mengubah status!\n\n${errorMessage}`);
      }
    } finally {
      setStatusLoading(false);
    }
  };

  const handleResetPassword = (pegawaiId: number, nama: string) => {
    setResetPasswordModal({
      isOpen: true,
      pegawaiId,
      nama,
    });
  };

  const handleConfirmResetPassword = async () => {
    if (!resetPasswordModal.pegawaiId) return;
    
    try {
      // Call API to reset password
      await apiClient.post(`/pegawai/${resetPasswordModal.pegawaiId}/reset-password`);
      
      // Show success modal
      setSuccessModal({
        isOpen: true,
        title: "Reset Password Berhasil",
        message: `Password untuk ${resetPasswordModal.nama} telah berhasil direset.`,
        type: "success"
      });
      
      // Close reset password modal
      setResetPasswordModal({
        isOpen: false,
        pegawaiId: null,
        nama: "",
      });
    } catch (error: any) {
      console.error('Failed to reset password:', error);
      const message = error.response?.data?.message || 'Gagal reset password. Silakan coba lagi.';
      
      // Show error modal
      setSuccessModal({
        isOpen: true,
        title: "Reset Password Gagal",
        message: message,
        type: "error"
      });
    }
  };

  const handleTambahPegawai = async (data: any) => {
    try {
      console.log("=== TAMBAH PEGAWAI DEBUG ===");
      console.log("Request data:", data);
      
      // Check if NIP already exists (frontend validation) - silent check
      const existingPegawai = await pegawaiService.checkNIPExists(data.nip);
      
      if (existingPegawai) {
        setNipDuplicateModal({ isOpen: true, nip: data.nip });
        return; // Stop the create process
      }
      
      // Handle file upload if file is a File object
      let fotoUrl = '';
      if (data.foto instanceof File) {
        fotoUrl = await pegawaiService.uploadFile(data.foto);
      } else if (typeof data.foto === 'string') {
        fotoUrl = data.foto;
      }
      
      // NIP doesn't exist, continue with create
      
      // Prepare data for API - match backend CreatePegawaiFullRequest structure
      const pegawaiData = {
        nip: data.nip,
        nama: data.nama,
        email: data.email,
        no_hp: data.noHp || '',
        foto: fotoUrl, // Use uploaded file URL
        nik: data.noKtp || '',
        no_ktp: data.noKtp || '',
        npwp: '',
        nidn: data.nidnNuptk || '',
        jk: data.jk || '', // Optional
        tgl_lahir: data.tanggalLahir || '', // Required field
        tmp_lahir: data.tempatLahir || '', // Required field
        agama: data.agama || '',
        alamat: data.alamat || '',
        status_pegawai: 'Aktif', // Default status for new pegawai
        jenis_kepegawaian: data.jenisKepegawaian || '', // Required field
        jenis_ketenagaan: data.jenisKetenagaan || '',
        pendidikan_terakhir: data.pendidikanTerakhir || '',
        no_karpeg: data.noKarpeg || '',
        tmt_cpns: data.tmtCpns || '',
        tmt_pns: data.tmtPns || '',
        jenis_kepegawaian2: ''
      };
      
      console.log("API request data:", pegawaiData);
      
      // Call API to create pegawai
      const response = await pegawaiService.createPegawai(pegawaiData);
      console.log("Create pegawai response:", response);
      
      // Reload data
      await loadPegawaiData();
      
      // Close modal
      setTambahPegawaiModal(false);
      
      // Show success modal
      setSuccessModal({
        isOpen: true,
        title: "Pegawai Berhasil Ditambahkan",
        message: `Pegawai dengan NIP ${data.nip} berhasil ditambahkan.`,
        type: "success"
      });
      
    } catch (error: any) {
      console.error('Failed to add pegawai:', error);
      
      // Show error message
      const errorMessage = error.response?.data?.message || error.message || 'Gagal menambah pegawai. Silakan coba lagi.';
      alert(errorMessage);
    }
  };

  const getStatusBadge = (pegawai: Pegawai) => {
    const status = pegawai.status_detail;
    
    // For table display, only show "Aktif" or "Tidak Aktif"
    const statusText = pegawai.is_active ? 'Aktif' : 'Tidak Aktif';
    
    // Define green status types (active/transitioning to active roles)
    const greenStatuses = ['aktif', 'beralih ke dosen', 'beralih ke pns'];
    
    // Define red status types (inactive/terminated)
    const redStatuses = ['diberhentikan', 'meninggal', 'pensiun', 'pindah', 'tidak aktif'];
    
    // Prioritize status_detail.nama_status for color determination
    const statusToCheck = status?.nama_status || pegawai.status_pegawai || '';
    const statusLower = statusToCheck.toLowerCase();
    
    // Check if status is in green list
    const isGreen = greenStatuses.includes(statusLower);
    
    // Check if status is in red list
    const isRed = redStatuses.includes(statusLower);
    
    // Also check status_detail.kategori for backward compatibility
    const isKategoriAktif = status?.kategori === 'AKTIF';
    
    const colorClass = isGreen || (isKategoriAktif && !isRed)
      ? 'bg-green-500 text-white border-green-600 dark:bg-green-600 dark:border-green-700'
      : 'bg-red-500 text-white border-red-600 dark:bg-red-600 dark:border-red-700';

    return (
      <span className={`rounded border ${colorClass} px-3 py-1 text-xs font-medium whitespace-nowrap`}>
        {statusText}
      </span>
    );
  };

  const columns = [
    {
      key: "no",
      label: "No.",
      minWidth: "min-w-[60px]",
      render: (_: any, index: number) => index + 1,
    },
    {
      key: "nip",
      label: "NIP",
      minWidth: "min-w-[150px]",
      render: (item: Pegawai) => (
        <span>{item.nip || "-"}</span>
      ),
    },
    {
      key: "nama",
      label: "Nama",
      allowBreak: true,
      minWidth: "min-w-[200px]",
      render: (item: Pegawai) => (
        <div className="font-medium">{item.nama || "-"}</div>
      ),
    },
    {
      key: "status",
      label: "Status",
      minWidth: "min-w-[250px]",
      render: (item: Pegawai) => (
        <div className="flex items-center gap-2">
          {getStatusBadge(item)}
          <button
            onClick={() => handleUbahStatus(item.id_pegawai, item.nama, item.status_pegawai, item.status_detail)}
            className="rounded bg-gray-200 px-3 py-1 text-xs font-medium text-dark transition hover:bg-gray-300 dark:bg-dark-3 dark:text-white dark:hover:bg-dark-2 whitespace-nowrap"
          >
            Ubah
          </button>
        </div>
      ),
    },
    {
      key: "detail",
      label: "Detail",
      minWidth: "min-w-[100px]",
      render: (item: Pegawai) => (
        <div className="flex items-center gap-3">
          <Link
            href={`/admin/pegawai/${item.nip}`}
            className="text-blue-600 transition hover:text-blue-700"
            title="Lihat Detail"
          >
            <EyeIcon />
          </Link>
          <button
            onClick={() => handleResetPassword(item.id_pegawai, item.nama)}
            className="text-red-600 transition hover:text-red-700"
            title="Reset Password"
          >
            <KeyIcon />
          </button>
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-dark dark:text-white">
          Data Pegawai
        </h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          Sistem Informasi Kepegawaian – Universitas Negeri Makassar
        </p>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Data Pegawai Aktif dan Berkembang
        </p>
      </div>

      <DataTable
        title=""
        columns={columns}
        data={pegawaiData}
        searchPlaceholder="Search..."
        addButtonLabel="Tambah"
        onAddClick={() => setTambahPegawaiModal(true)}
        pageSize={5}
      />

      <UbahStatusModal
        isOpen={ubahStatusModal.isOpen}
        onClose={() =>
          setUbahStatusModal({ isOpen: false, pegawaiId: null, pegawaiNama: "", currentStatus: "" })
        }
        onConfirm={handleConfirmUbahStatus}
        pegawaiId={ubahStatusModal.pegawaiId || 0}
        pegawaiNama={ubahStatusModal.pegawaiNama}
        currentStatus={ubahStatusModal.currentStatus}
      />

      <ResetPasswordModal
        isOpen={resetPasswordModal.isOpen}
        onClose={() =>
          setResetPasswordModal({ isOpen: false, pegawaiId: null, nama: "" })
        }
        onConfirm={handleConfirmResetPassword}
        nama={resetPasswordModal.nama}
      />

      <TambahPegawaiModal
        isOpen={tambahPegawaiModal}
        onClose={() => setTambahPegawaiModal(false)}
        onConfirm={handleTambahPegawai}
      />

      {/* Success Modal */}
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

      {/* NIP Duplicate Modal */}
      {nipDuplicateModal.isOpen && (() => {
        const modalContent = (
          <div 
            className="fixed inset-0"
            style={{ 
              zIndex: 99999,
              isolation: "isolate"
            }}
          >
            {/* Overlay - menutupi semua elemen termasuk header */}
            <div
              className="absolute inset-0 bg-black bg-opacity-60 backdrop-blur-sm"
              onClick={() => setNipDuplicateModal({ isOpen: false, nip: "" })}
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              style={{ 
                pointerEvents: "auto",
              }}
            />
            
            {/* Modal content */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-2xl pointer-events-auto">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mr-4">
                    <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3l5.586-5.586c.77-1.333 2.694-1.333-3.464 0l1.586 1.586c.77.77 1.667.192 2.502-1.732L13.732 4c-.77-1.333-2.694-1.333-3.464 0z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">NIP Sudah Digunakan</h3>
                    <p className="text-sm text-gray-600 mt-1">NIP yang Anda masukkan sudah terdaftar</p>
                  </div>
                </div>
                
                <div className="mb-6">
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <p className="text-sm text-yellow-800">
                      <span className="font-medium">NIP {nipDuplicateModal.nip}</span> sudah digunakan oleh pegawai lain.
                    </p>
                    <p className="text-sm text-yellow-700 mt-2">
                      Silakan gunakan NIP yang belum terdaftar untuk melanjutkan.
                    </p>
                  </div>
                </div>
                
                <div className="flex justify-end space-x-3">
                  <button
                    onClick={() => setNipDuplicateModal({ isOpen: false, nip: "" })}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    Batal
                  </button>
                </div>
              </div>
            </div>
          </div>
        );

        // Use portal to render modal directly to body
        if (typeof window !== "undefined") {
          return createPortal(modalContent, document.body);
        }
        return null;
      })()}
    </>
  );
}

// Icon Eye untuk detail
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

function KeyIcon() {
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
        d="M15.8333 6.66667C15.8333 3.825 13.5083 1.5 10.6667 1.5C7.825 1.5 5.5 3.825 5.5 6.66667C5.5 7.19167 5.58333 7.7 5.74167 8.175L1.66667 12.25V16.5H5.91667V13.25H9.16667V10H12.325L14.825 7.5C15.3 7.65833 15.8083 7.74167 16.3333 7.74167C16.8583 7.74167 17.3667 7.65833 17.8417 7.5L17.5 7.15833V4.5H15.8333V6.66667ZM10.6667 5.33333C11.5875 5.33333 12.3333 6.07917 12.3333 7C12.3333 7.92083 11.5875 8.66667 10.6667 8.66667C9.74583 8.66667 9 7.92083 9 7C9 6.07917 9.74583 5.33333 10.6667 5.33333Z"
        fill="currentColor"
      />
    </svg>
  );
}

