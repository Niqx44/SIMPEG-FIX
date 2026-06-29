"use client";

import { DataTable } from "@/components/DataTable";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { FormRiwayatPenghargaan } from "../_components/form-riwayat-penghargaan";
import { KonfirmasiHapusModal } from "../_components/konfirmasi-hapus-modal";
import { userRiwayatPenghargaanService, UserRiwayatPenghargaan, CreateUserRiwayatPenghargaanRequest } from "@/services/userRiwayatPenghargaanService";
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
      style={{ display: 'block' }}
    >
      <path
        d="M10 3.75C5.83333 3.75 2.27417 6.34167 0.833332 10C2.27417 13.6583 5.83333 16.25 10 16.25C14.1667 16.25 17.7258 13.6583 19.1667 10C17.7258 6.34167 14.1667 3.75 10 3.75ZM10 14.5833C7.69917 14.5833 5.83333 12.7175 5.83333 10.4167C5.83333 8.11583 7.69917 6.25 10 6.25C12.3008 6.25 14.1667 8.11583 14.1667 10.4167C14.1667 12.7175 12.3008 14.5833 10 14.5833ZM10 7.91667C8.61917 7.91667 7.5 9.03583 7.5 10.4167C7.5 11.7975 8.61917 12.9167 10 12.9167C11.3808 12.9167 12.5 11.7975 12.5 10.4167C12.5 9.03583 11.3808 7.91667 10 7.91667Z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function RiwayatPenghargaanPage() {
  const [pegawaiId, setPegawaiId] = useState<number | null>(null);
  const [pegawaiData, setPegawaiData] = useState<any>(null);
  const [riwayatPenghargaan, setRiwayatPenghargaan] = useState<UserRiwayatPenghargaan[]>([]);
  const [loading, setLoading] = useState(true);
  const [riwayatPenghargaanModal, setRiwayatPenghargaanModal] = useState({ isOpen: false, mode: "tambah" as "tambah" | "edit", data: undefined as UserRiwayatPenghargaan | undefined });
  const [hapusModal, setHapusModal] = useState({ isOpen: false, type: "", id: 0, itemName: "" });
  const [successModal, setSuccessModal] = useState({ isOpen: false, title: "", message: "" });

  const getCurrentPegawai = () => getCurrentUserProfile();

  // Get pegawai by NIP from user data
  const getPegawaiByNIP = async (nip: string) => {
    try {
      console.log('=== GET PEGAWAI BY NIP ===');
      console.log('NIP:', nip);
      const response = await pegawaiService.getPegawaiByNIP(nip);
      console.log('Pegawai response:', response);
      // The service already returns response.data, but it seems like there's still a wrapper
      // Let's handle both cases
      let pegawai = response;
      if (pegawai && typeof pegawai === 'object' && 'success' in pegawai && 'data' in pegawai) {
        pegawai = (pegawai as any).data;
      }
      console.log('Pegawai data:', pegawai);
      console.log('Pegawai ID:', (pegawai as any).id_pegawai);
      setPegawaiId((pegawai as any).id_pegawai);
      setPegawaiData(pegawai);
      return (pegawai as any).id_pegawai;
    } catch (error) {
      console.error('Error getting pegawai by NIP:', error);
      // Fallback to ID 1 if error
      setPegawaiId(1);
      return 1;
    }
  };

  // Fetch data
  const fetchData = async () => {
    if (!pegawaiId) {
      console.log('=== FETCH DATA: PEGAWAI ID IS NULL ===');
      return;
    }
    
    console.log('=== FETCH RIWAYAT PENGHARGAAN ===');
    console.log('Using pegawai ID:', pegawaiId);
    
    try {
      setLoading(true);
      const response = await userRiwayatPenghargaanService.getByPegawaiId(pegawaiId);
      console.log('Riwayat penghargaan response:', response);
      setRiwayatPenghargaan(response);
    } catch (error) {
      console.error('Error fetching riwayat penghargaan:', error);
      setRiwayatPenghargaan([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initializePegawai = async () => {
      const currentUser = await getCurrentPegawai();
      if (currentUser && currentUser.nip) {
        await getPegawaiByNIP(currentUser.nip);
      } else {
        // Fallback to ID 1 for development
        setPegawaiId(1);
      }
    };

    initializePegawai();
  }, []);

  useEffect(() => {
    if (pegawaiId) {
      fetchData();
    }
  }, [pegawaiId]);

  const handleEdit = (id: number) => {
    const dataToEdit = riwayatPenghargaan.find((d) => d.id_ripeng === id);
    setRiwayatPenghargaanModal({ isOpen: true, mode: "edit", data: dataToEdit });
  };

  const handleDelete = (id: number) => {
    const penghargaan = riwayatPenghargaan.find((d) => d.id_ripeng === id);
    const itemName = penghargaan ? `${penghargaan.penghargaan} - ${penghargaan.tingkat}` : "";
    setHapusModal({ isOpen: true, type: "riwayat-penghargaan", id, itemName });
  };

  const handleConfirmDelete = async () => {
    try {
      await userRiwayatPenghargaanService.delete(hapusModal.id);
      fetchData(); // Refresh data
      setHapusModal({ isOpen: false, type: "", id: 0, itemName: "" });
      setSuccessModal({
        isOpen: true,
        title: "Berhasil Dihapus",
        message: "Riwayat penghargaan berhasil dihapus."
      });
    } catch (error) {
      console.error('Error deleting riwayat penghargaan:', error);
      setSuccessModal({
        isOpen: true,
        title: "Gagal Menghapus",
        message: "Gagal menghapus data: " + (error instanceof Error ? error.message : 'Terjadi kesalahan')
      });
    }
  };

  const handleFormSubmit = async (formData: any) => {
    if (!pegawaiId) return;
    
    try {
      let requestData: any;

      if (riwayatPenghargaanModal.mode === "tambah") {
        // For create, include id_pegawai
        requestData = {
          id_pegawai: pegawaiId,
          penghargaan: formData.penghargaan,
          tingkat: formData.tingkat,
          penyelenggara: formData.penyelenggara,
          tgl: formData.tgl,
          no_penghargaan: formData.no_penghargaan,
          ket: formData.ket,
          file: "",
          catatan: formData.catatan,
        };
      } else {
        // For update, don't include id_pegawai
        requestData = {
          penghargaan: formData.penghargaan,
          tingkat: formData.tingkat,
          penyelenggara: formData.penyelenggara,
          tgl: formData.tgl,
          no_penghargaan: formData.no_penghargaan,
          ket: formData.ket,
          file: "",
          catatan: formData.catatan,
        };
      }

      // Handle file upload
      if (formData.file instanceof File) {
        console.log('Uploading file:', formData.file.name);
        const fileUrl = await userRiwayatPenghargaanService.uploadFile(formData.file);
        requestData.file = fileUrl;
        console.log('File uploaded to:', fileUrl);
      } else if (typeof formData.file === 'string' && formData.file) {
        requestData.file = formData.file;
        console.log('Using existing file URL:', formData.file);
      } else {
        console.log('No file provided');
      }

      console.log('Final request data:', requestData);

      if (riwayatPenghargaanModal.mode === "tambah") {
        await userRiwayatPenghargaanService.create(pegawaiId, requestData);
        setSuccessModal({
          isOpen: true,
          title: "Berhasil Ditambahkan",
          message: "Riwayat penghargaan berhasil ditambahkan."
        });
      } else if (riwayatPenghargaanModal.mode === "edit" && riwayatPenghargaanModal.data) {
        await userRiwayatPenghargaanService.update(riwayatPenghargaanModal.data.id_ripeng, requestData);
        setSuccessModal({
          isOpen: true,
          title: "Berhasil Diperbarui",
          message: "Riwayat penghargaan berhasil diperbarui."
        });
      }

      fetchData(); // Refresh data
      setRiwayatPenghargaanModal({ isOpen: false, mode: "tambah", data: undefined }); // Close form
    } catch (error) {
      console.error('Error saving riwayat penghargaan:', error);
      setSuccessModal({
        isOpen: true,
        title: "Gagal Menyimpan",
        message: "Gagal menyimpan data: " + (error instanceof Error ? error.message : 'Terjadi kesalahan')
      });
    }
  };

  // Get file URL helper
  const getFileUrl = (filePath: string): string => {
    return userRiwayatPenghargaanService.getFileUrl(filePath);
  };

  const riwayatPenghargaanColumns = [
    {
      key: "no",
      label: "No.",
      minWidth: "min-w-[30px] max-w-[35px]",
      textAlign: 'center' as const,
      render: (_: any, index: number) => index + 1,
    },
    { 
      key: "penghargaan", 
      label: "Penghargaan",
      minWidth: "min-w-[200px]",
      maxWidth: "max-w-[250px]",
      render: (item: any) => (
        <div className="truncate" style={{ 
          wordBreak: 'break-word', 
          whiteSpace: 'normal',
          maxWidth: '250px',
          overflow: 'hidden',
          textOverflow: 'ellipsis'
        }}>
          {item.penghargaan || "-"}
        </div>
      ),
    },
    { 
      key: "tingkat", 
      label: "Tingkat",
      minWidth: "min-w-[100px]",
      maxWidth: "max-w-[150px]",
      render: (item: any) => (
        <div className="truncate" style={{ 
          wordBreak: 'break-word', 
          whiteSpace: 'normal',
          maxWidth: '150px',
          overflow: 'hidden',
          textOverflow: 'ellipsis'
        }}>
          {item.tingkat || "-"}
        </div>
      ),
    },
    { 
      key: "penyelenggara", 
      label: "Penyelenggara",
      minWidth: "min-w-[150px]",
      maxWidth: "max-w-[250px]",
      render: (item: any) => (
        <div className="truncate" style={{ 
          wordBreak: 'break-word', 
          whiteSpace: 'normal',
          maxWidth: '250px',
          overflow: 'hidden',
          textOverflow: 'ellipsis'
        }}>
          {item.penyelenggara || "-"}
        </div>
      ),
    },
    { 
      key: "tgl", 
      label: "Tanggal",
      minWidth: "min-w-[100px]",
      render: (item: any) => <span>{item.tgl || "-"}</span>,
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
              onClick={() => window.open(getFileUrl(item.file), '_blank')}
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
                onClick={() => handleEdit(item.id_ripeng)}
                className="text-blue-600 hover:text-blue-800"
                title="Edit"
              >
                <EditIcon />
              </button>
              <button
                onClick={() => handleDelete(item.id_ripeng)}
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

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center space-x-2 text-sm text-gray-600">
        <Link href="/user/data-pegawai" className="hover:text-blue-600">
          Data Pegawai
        </Link>
        <span>/</span>
        <span className="text-gray-900 font-medium">Riwayat Penghargaan</span>
      </div>

      {/* Header */}
      <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card">
        <div className="border-b border-stroke px-6 py-4 dark:border-dark-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Riwayat Penghargaan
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
        {/* Loading State */}
        {loading && (
          <div className="flex justify-center py-8">
            <div className="text-gray-500">Loading data...</div>
          </div>
        )}

        {/* Data Table */}
        {!loading && (
          <DataTable
            title=""
            columns={riwayatPenghargaanColumns}
            data={riwayatPenghargaan.map(item => ({
              ...item,
              // Convert SQL Null objects to plain strings
              penghargaan: typeof item.penghargaan === 'object' && item.penghargaan !== null ? 
                (item.penghargaan as any).String || "" : item.penghargaan || "",
              tingkat: typeof item.tingkat === 'object' && item.tingkat !== null ? 
                (item.tingkat as any).String || "" : item.tingkat || "",
              penyelenggara: typeof item.penyelenggara === 'object' && item.penyelenggara !== null ? 
                (item.penyelenggara as any).String || "" : item.penyelenggara || "",
              tgl: typeof item.tgl === 'object' && item.tgl !== null ? 
                (item.tgl as any).String || "" : item.tgl || "",
              no_penghargaan: typeof item.no_penghargaan === 'object' && item.no_penghargaan !== null ? 
                (item.no_penghargaan as any).String || "" : item.no_penghargaan || "",
              ket: typeof item.ket === 'object' && item.ket !== null ? 
                (item.ket as any).String || "" : item.ket || "",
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
              setRiwayatPenghargaanModal({ isOpen: true, mode: "tambah", data: undefined });
            }}
            pageSize={5}
          />
        )}
      </div>

      <FormRiwayatPenghargaan
        isOpen={riwayatPenghargaanModal.isOpen}
        onClose={() => setRiwayatPenghargaanModal({ isOpen: false, mode: "tambah", data: undefined })}
        onConfirm={handleFormSubmit}
        initialData={riwayatPenghargaanModal.data}
        mode={riwayatPenghargaanModal.mode}
      />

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
