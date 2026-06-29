"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import { DataTable } from "@/components/DataTable";
import { Modal } from "@/components/Modal";
import { FormRiwayatKgb } from "../_components/form-riwayat-kgb";
import { KonfirmasiHapusModal } from "../_components/konfirmasi-hapus-modal";
import { userRiwayatKgbService, type UserRiwayatKGB } from "@/services/userRiwayatKgbService";
import { pegawaiService } from "@/services/pegawaiService";
import { getCurrentUserProfile } from "@/lib/current-user";

function EditIcon() {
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
        d="M11.716 2.5L17.5 8.284L6.216 19.568H0.432V13.784L11.716 2.5ZM14.284 3.932L12.568 5.648L14.352 7.432L16.068 5.716L14.284 3.932ZM2.432 17.568H4.568V15.432H2.432V17.568ZM6.568 17.568H8.704V15.432H6.568V17.568ZM10.704 17.568H12.84V15.432H10.704V17.568Z"
        fill="currentColor"
      />
    </svg>
  );
}

function DeleteIcon() {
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
        d="M8.333 2.5V4.167H2.5V5.833H3.333V16.667C3.333 17.583 4.083 18.333 5 18.333H15C15.917 18.333 16.667 17.583 16.667 16.667V5.833H17.5V4.167H11.667V2.5H8.333ZM5 5.833H15V16.667H5V5.833ZM6.667 8.333V15H8.333V8.333H6.667ZM11.667 8.333V15H13.333V8.333H11.667Z"
        fill="currentColor"
      />
    </svg>
  );
}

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
        d="M10 12.5A2.5 2.5 0 1 0 10 7.5A2.5 2.5 0 0 0 10 12.5ZM10 8.5A1.5 1.5 0 1 1 10 11.5A1.5 1.5 0 0 1 10 8.5Z"
        fill="currentColor"
      />
      <path
        d="M0.833 10C0.833 10 4.167 15.833 10 15.833S19.167 10 19.167 10S15.833 4.167 10 4.167S0.833 10 0.833 10ZM10 13.75A3.75 3.75 0 1 1 10 6.25A3.75 3.75 0 0 1 10 13.75Z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function RiwayatKgbPage() {
  const [riwayatKgb, setRiwayatKgb] = useState<UserRiwayatKGB[]>([]);
  const [loading, setLoading] = useState(true);
  const [pegawaiData, setPegawaiData] = useState<any>(null);
  const [pegawaiId, setPegawaiId] = useState<number | null>(null);
  const [riwayatKgbModal, setRiwayatKgbModal] = useState<{
    isOpen: boolean;
    mode: "tambah" | "edit";
    data?: UserRiwayatKGB;
  }>({ isOpen: false, mode: "tambah" });
  const [successModal, setSuccessModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
  }>({ isOpen: false, title: "", message: "" });
  const [hapusModal, setHapusModal] = useState({ isOpen: false, type: "", id: 0, itemName: "" });

  // Table columns for riwayat kgb
  const riwayatKgbColumns = [
    {
      key: "no",
      label: "No.",
      minWidth: "min-w-[30px] max-w-[35px]",
      textAlign: 'center' as const,
      render: (_: any, index: number) => index + 1,
    },
    { 
      key: "tgl_kgb", 
      label: "Tanggal KGB",
      minWidth: "min-w-[120px]",
      render: (item: any) => <span>{item.tgl_kgb || "-"}</span>,
    },
    { 
      key: "masa_kerja", 
      label: "Masa Kerja",
      minWidth: "min-w-[150px]",
      maxWidth: "max-w-[200px]",
      render: (item: any) => (
        <div className="truncate" style={{ 
          wordBreak: 'break-word', 
          whiteSpace: 'normal',
          maxWidth: '200px',
          overflow: 'hidden',
          textOverflow: 'ellipsis'
        }}>
          {item.masa_kerja || "-"}
        </div>
      ),
    },
    {
      key: "file",
      label: "File",
      minWidth: "min-w-[80px]",
      textAlign: 'center' as const,
      render: (item: any) => (
        <div className="flex justify-center space-x-2">
          {item.file && (
            <button 
              onClick={() => window.open(userRiwayatKgbService.getFileUrl(item.file), '_blank')}
              className="text-blue-600 hover:text-blue-800"
              title="Lihat File"
            >
              <EyeIcon />
            </button>
          )}
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      minWidth: "min-w-[100px]",
      render: (item: any) => {
        const statusKode = item.status_kode || 'UNKNOWN';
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
      key: "action",
      label: "Aksi",
      minWidth: "min-w-[80px]",
      textAlign: 'center' as const,
      render: (item: any) => (
        <div className="flex justify-center space-x-2">
          {/* Show Edit/Delete buttons only if status is PENDING */}
          {item.status_kode === 'PENDING' && (
            <>
              <button
                onClick={() => handleEdit(item.id_rikgb)}
                className="text-blue-600 hover:text-blue-800"
                title="Edit"
              >
                <EditIcon />
              </button>
              <button
                onClick={() => handleDelete(item.id_rikgb)}
                className="text-red-600 hover:text-red-800"
                title="Hapus"
              >
                <DeleteIcon />
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  const getCurrentPegawai = () => getCurrentUserProfile();

  const getPegawaiByNip = async (nip: string) => {
    try {
      console.log('=== GET PEGAWAI BY NIP ===');
      console.log('NIP:', nip);
      
      const response = await pegawaiService.getPegawaiByNIP(nip);
      console.log('Pegawai response:', response);
      console.log('Pegawai response type:', typeof response);
      console.log('Pegawai NIP from response:', response?.nip);
      console.log('Pegawai Nama from response:', response?.nama);
      
      if (response && response.id_pegawai) {
        setPegawaiData(response);
        setPegawaiId(response.id_pegawai);
        console.log('Pegawai data set:', response);
        console.log('Pegawai ID set:', response.id_pegawai);
        return response;
      } else {
        console.log('Invalid pegawai response structure');
      }
      return null;
    } catch (error) {
      console.error('Error fetching pegawai:', error);
      return null;
    }
  };

  const fetchRiwayatKgb = async () => {
    if (!pegawaiId) return;
    
    try {
      console.log('=== FETCH RIWAYAT KGB ===');
      console.log('Using pegawai ID:', pegawaiId);
      
      const response = await userRiwayatKgbService.getByPegawaiId(pegawaiId);
      console.log('Riwayat kgb response:', response);
      
      setRiwayatKgb(response);
    } catch (error) {
      console.error('Error fetching riwayat kgb:', error);
    }
  };

  const handleEdit = (id: number) => {
    const data = riwayatKgb.find(item => item.id_rikgb === id);
    if (data) {
      setRiwayatKgbModal({ isOpen: true, mode: "edit", data });
    }
  };

  const handleDelete = (id: number) => {
    const kgb = riwayatKgb.find((d) => d.id_rikgb === id);
    let itemName = "";
    
    if (kgb) {
      itemName = `KGB tanggal ${kgb.tgl_kgb || 'Tidak diketahui'}`;
    }
    
    setHapusModal({ isOpen: true, type: "riwayat-kgb", id, itemName });
  };

  const handleConfirmDelete = async () => {
    try {
      await userRiwayatKgbService.delete(hapusModal.id);
      fetchRiwayatKgb();
      setHapusModal({ isOpen: false, type: "", id: 0, itemName: "" });
      setSuccessModal({
        isOpen: true,
        title: "Berhasil Dihapus",
        message: "Data riwayat KGB berhasil dihapus."
      });
    } catch (error) {
      console.error('Error deleting riwayat kgb:', error);
      setSuccessModal({
        isOpen: true,
        title: "Gagal Menghapus",
        message: "Gagal menghapus data: " + (error instanceof Error ? error.message : 'Terjadi kesalahan')
      });
    }
  };

  const handleFormSubmit = async (data: any) => {
    try {
      let fileUrl = '';
      
      // Handle file upload if file is a File object
      if (data.file instanceof File) {
        const uploadResult = await userRiwayatKgbService.uploadFile(data.file);
        fileUrl = uploadResult.file_url;
      } else if (typeof data.file === 'string') {
        fileUrl = data.file;
      }
      
      // Prepare submit data with file URL
      const submitData = {
        ...data,
        file: fileUrl,
      };
      
      if (riwayatKgbModal.mode === "tambah") {
        if (!pegawaiId) throw new Error('Pegawai ID is required');
        await userRiwayatKgbService.create(pegawaiId, submitData);
        setSuccessModal({
          isOpen: true,
          title: "Berhasil Ditambahkan",
          message: "Riwayat KGB berhasil ditambahkan."
        });
      } else {
        await userRiwayatKgbService.update(riwayatKgbModal.data!.id_rikgb, submitData);
        setSuccessModal({
          isOpen: true,
          title: "Berhasil Diperbarui",
          message: "Riwayat KGB berhasil diperbarui."
        });
      }
      
      setRiwayatKgbModal({ isOpen: false, mode: "tambah" });
      fetchRiwayatKgb();
    } catch (error: any) {
      console.error('Error submitting form:', error);
      setSuccessModal({
        isOpen: true,
        title: "Gagal Menyimpan",
        message: "Gagal menyimpan data riwayat KGB: " + (error.message || 'Terjadi kesalahan')
      });
    }
  };

  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      
      const currentUser = await getCurrentPegawai();
      if (currentUser && currentUser.nip) {
        await getPegawaiByNip(currentUser.nip);
      }
      
      setLoading(false);
    };

    initializeData();
  }, []);

  useEffect(() => {
    if (pegawaiId) {
      fetchRiwayatKgb();
    }
  }, [pegawaiId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center space-x-2 text-sm text-gray-600">
        <Link href="/user/data-pegawai" className="hover:text-blue-600">
          Data Pegawai
        </Link>
        <span>/</span>
        <span className="text-gray-900 font-medium">Riwayat KGB</span>
      </div>

      {/* Header */}
      <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card">
        <div className="border-b border-stroke px-6 py-4 dark:border-dark-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Riwayat KGB
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                {pegawaiData?.nama} - {pegawaiData?.nip}
              </p>
              <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                💡 Data yang Anda input akan menunggu approval dari admin
              </p>
            </div>
            <Link
              href="/user/data-pegawai"
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
            >
              Kembali
            </Link>
          </div>
        </div>
      </div>

      <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card p-6">
        {/* Data Table */}
        <DataTable
          title=""
          columns={riwayatKgbColumns}
          data={riwayatKgb.map(item => ({
            ...item,
            // Convert SQL Null objects to plain strings
            tgl_kgb: typeof item.tgl_kgb === 'object' && item.tgl_kgb !== null ? 
              (item.tgl_kgb as any).String || "" : item.tgl_kgb || "",
            masa_kerja: typeof item.masa_kerja === 'object' && item.masa_kerja !== null ? 
              (item.masa_kerja as any).String || "" : item.masa_kerja || "",
            file: typeof item.file === 'object' && item.file !== null ? 
              (item.file as any).String || "" : item.file || "",
            catatan: typeof item.catatan === 'object' && item.catatan !== null ? 
              (item.catatan as any).String || "" : item.catatan || "",
            status_kode: typeof item.status_kode === 'object' && item.status_kode !== null ? 
              (item.status_kode as any).String || "" : item.status_kode || "",
            status_nama: typeof item.status_nama === 'object' && item.status_nama !== null ? 
              (item.status_nama as any).String || "" : item.status_nama || "",
          }))}
          searchPlaceholder="Search..."
          addButtonLabel="Tambah"
          onAddClick={() => {
            setRiwayatKgbModal({ isOpen: true, mode: "tambah", data: undefined });
          }}
          pageSize={5}
        />
      </div>

      {/* Form Modal */}
      <Modal
        isOpen={riwayatKgbModal.isOpen}
        onClose={() => setRiwayatKgbModal({ isOpen: false, mode: "tambah" })}
        title={riwayatKgbModal.mode === "tambah" ? "Tambah Riwayat KGB" : "Edit Riwayat KGB"}
      >
        <FormRiwayatKgb
          isOpen={riwayatKgbModal.isOpen}
          onClose={() => setRiwayatKgbModal({ isOpen: false, mode: "tambah" })}
          onConfirm={handleFormSubmit}
          initialData={riwayatKgbModal.data}
          mode={riwayatKgbModal.mode}
        />
      </Modal>

      <KonfirmasiHapusModal
        isOpen={hapusModal.isOpen}
        onClose={() => setHapusModal({ isOpen: false, type: "", id: 0, itemName: "" })}
        onConfirm={handleConfirmDelete}
        title="Konfirmasi Hapus"
        message="Apakah Anda yakin ingin menghapus data ini?"
        itemName={hapusModal.itemName}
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
