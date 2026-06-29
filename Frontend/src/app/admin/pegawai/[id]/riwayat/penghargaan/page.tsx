"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import { DataTable } from "@/components/DataTable";
import { Modal } from "@/components/Modal";
import { FormRiwayatPenghargaan } from "../../_components/form-riwayat-penghargaan";
import { pegawaiService } from "@/services/pegawaiService";
import { riwayatPenghargaanService, RiwayatPenghargaan } from "@/services/riwayatPenghargaanService";
import Link from "next/link";

// Get file URL helper
const getFileUrl = (filePath: string): string => {
  return riwayatPenghargaanService.getFileUrl(filePath);
};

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
        d="M10 3.75C5.83333 3.75 2.27417 6.34167 0.833332 10C2.27417 13.6583 5.83333 16.25 10 16.25C14.1667 16.25 17.7258 13.6583 19.1667 10C17.7258 6.34167 14.1667 3.75 10 3.75ZM10 14.5833C7.69917 14.5833 5.83333 12.7175 5.83333 10.4167C5.83333 8.11583 7.69917 6.25 10 6.25C12.3008 6.25 14.1667 8.11583 14.1667 10.4167C14.1667 12.7175 12.3008 14.5833 10 14.5833ZM10 7.91667C8.61917 7.91667 7.5 9.03583 7.5 10.4167C7.5 11.7975 8.61917 12.9167 10 12.9167C11.3808 12.9167 12.5 11.7975 12.5 10.4167C12.5 9.03583 11.3808 7.91667 10 7.91667Z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function RiwayatPenghargaanPage() {
  const params = useParams();
  const router = useRouter();
  const pegawaiId = params.id;

  // State untuk pegawai data
  const [pegawaiData, setPegawaiData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // State untuk riwayat penghargaan data
  const [riwayatPenghargaanData, setRiwayatPenghargaanData] = useState<RiwayatPenghargaan[]>([]);
  const [loadingRiwayatPenghargaan, setLoadingRiwayatPenghargaan] = useState(false);

  // State untuk modal
  const [riwayatPenghargaanModal, setRiwayatPenghargaanModal] = useState({ isOpen: false, mode: "tambah" as "tambah" | "edit", data: null as any });
  const [hapusModal, setHapusModal] = useState({ isOpen: false, type: "", id: 0, itemName: "" });
  const [successModal, setSuccessModal] = useState({ isOpen: false, title: "", message: "" });

  // Load pegawai data by NIP
  useEffect(() => {
    const loadPegawaiData = async () => {
      try {
        setLoading(true);
        const response = await pegawaiService.getPegawaiByNIP(pegawaiId as string);
        const pegawaiData = (response as any).data || response;
        setPegawaiData(pegawaiData);
      } catch (error: any) {
        console.error('Failed to load pegawai data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (pegawaiId) {
      loadPegawaiData();
    }
  }, [pegawaiId]);

  // Load riwayat penghargaan data when pegawaiData is available
  useEffect(() => {
    const loadRiwayatPenghargaan = async () => {
      if (!pegawaiData?.id_pegawai) return;
      
      try {
        setLoadingRiwayatPenghargaan(true);
        const data = await riwayatPenghargaanService.getByPegawaiId(pegawaiData.id_pegawai);
        // Filter out PENDING data for admin view
        const filteredData = data.filter(item => item.status_kode !== 'PENDING');
        setRiwayatPenghargaanData(filteredData);
      } catch (error) {
        console.error('Failed to load riwayat penghargaan:', error);
        setRiwayatPenghargaanData([]);
      } finally {
        setLoadingRiwayatPenghargaan(false);
      }
    };

    loadRiwayatPenghargaan();
  }, [pegawaiData?.id_pegawai]);

  // Table columns for riwayat penghargaan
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
      key: "status_kode",
      label: "Status",
      minWidth: "min-w-[100px]",
      render: (item: any) => {
        const statusKode = item.status_kode || 'UNKNOWN';
        let badgeClass = "px-2 py-1 text-xs rounded-full ";
        let statusText = statusKode;
        
        switch (statusKode) {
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
      key: "actions",
      label: "Aksi",
      minWidth: "min-w-[80px]",
      textAlign: 'center' as const,
      render: (item: any) => (
        <div className="flex justify-center space-x-2">
          <button 
            onClick={() => handleEdit(item.id_ripeng, "riwayat-penghargaan")}
            className="text-blue-600 hover:text-blue-800"
          >
            <EditIcon />
          </button>
          <button 
            onClick={() => handleDelete(item.id_ripeng, "riwayat-penghargaan")}
            className="text-red-600 hover:text-red-800"
          >
            <DeleteIcon />
          </button>
        </div>
      ),
    },
  ];

  const handleEdit = (id: number, type: string) => {
    const dataToEdit = riwayatPenghargaanData.find((d) => d.id_ripeng === id);
    setRiwayatPenghargaanModal({ isOpen: true, mode: "edit", data: dataToEdit });
  };

  const handleDelete = (id: number, type: string) => {
    const penghargaan = riwayatPenghargaanData.find((d) => d.id_ripeng === id);
    const itemName = penghargaan ? penghargaan.penghargaan : "";
    setHapusModal({ isOpen: true, type, id, itemName });
  };

  const handleConfirmDelete = async () => {
    try {
      await riwayatPenghargaanService.delete(hapusModal.id);
      
      // Reload data after delete
      if (pegawaiData?.id_pegawai) {
        const data = await riwayatPenghargaanService.getByPegawaiId(pegawaiData.id_pegawai);
        // Filter out PENDING data for admin view
        const filteredData = data.filter(item => item.status_kode !== 'PENDING');
        setRiwayatPenghargaanData(filteredData);
      }
      
      setSuccessModal({
        isOpen: true,
        title: "Berhasil Dihapus",
        message: "Riwayat penghargaan berhasil dihapus."
      });
      
      setHapusModal({ isOpen: false, type: "", id: 0, itemName: "" });
    } catch (error: any) {
      console.error('Failed to delete:', error);
      setSuccessModal({
        isOpen: true,
        title: "Gagal Menghapus",
        message: "Gagal menghapus data: " + (error.message || 'Terjadi kesalahan')
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading data pegawai...</p>
        </div>
      </div>
    );
  }

  if (!pegawaiData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-red-600">Data pegawai tidak ditemukan</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center space-x-2 text-sm text-gray-600">
        <Link href="/admin/pegawai" className="hover:text-blue-600">
          Data Pegawai
        </Link>
        <span>/</span>
        <Link href={`/admin/pegawai/${pegawaiId}`} className="hover:text-blue-600">
          Detail Pegawai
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
                {pegawaiData.nama} - {pegawaiData.nip}
              </p>
              <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                💡 Data dengan status PENDING tidak ditampilkan di tabel ini
              </p>
            </div>
            <Link
              href={`/admin/pegawai/${pegawaiId}`}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
            >
              Kembali
            </Link>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card">
        <DataTable
          title=""
          columns={riwayatPenghargaanColumns}
          data={riwayatPenghargaanData}
          searchPlaceholder="Search..."
          addButtonLabel="Tambah"
          onAddClick={() => setRiwayatPenghargaanModal({ isOpen: true, mode: "tambah", data: null })}
          pageSize={10}
        />
      </div>

      {/* Form Modal */}
      <FormRiwayatPenghargaan
        isOpen={riwayatPenghargaanModal.isOpen}
        onClose={() => setRiwayatPenghargaanModal({ isOpen: false, mode: "tambah", data: null })}
        onConfirm={async (data) => {
          try {
            let fileUrl = '';
            
            // Handle file upload if file is a File object
            if (data.file instanceof File) {
              fileUrl = await riwayatPenghargaanService.uploadFile(data.file);
            } else if (typeof data.file === 'string') {
              fileUrl = data.file;
            }
            
            // Prepare submit data with file URL
            const submitData = {
              ...data,
              file: fileUrl,
            };
            
            if (riwayatPenghargaanModal.mode === "tambah") {
              await riwayatPenghargaanService.create(pegawaiData?.id_pegawai, submitData);
              setSuccessModal({
                isOpen: true,
                title: "Berhasil Ditambahkan",
                message: "Riwayat penghargaan berhasil ditambahkan."
              });
            } else {
              await riwayatPenghargaanService.update(riwayatPenghargaanModal.data.id_ripeng, submitData);
              setSuccessModal({
                isOpen: true,
                title: "Berhasil Diperbarui",
                message: "Riwayat penghargaan berhasil diperbarui."
              });
            }
            
            // Reload data
            if (pegawaiData?.id_pegawai) {
              const newData = await riwayatPenghargaanService.getByPegawaiId(pegawaiData.id_pegawai);
              // Filter out PENDING data for admin view
              const filteredData = newData.filter(item => item.status_kode !== 'PENDING');
              setRiwayatPenghargaanData(filteredData);
            }
            
            setRiwayatPenghargaanModal({ isOpen: false, mode: "tambah", data: null });
          } catch (error: any) {
            console.error("Failed to save riwayat penghargaan:", error);
            setSuccessModal({
              isOpen: true,
              title: "Gagal Menyimpan",
              message: "Gagal menyimpan data: " + (error.message || "Terjadi kesalahan")
            });
          }
        }}
        initialData={riwayatPenghargaanModal.data}
        mode={riwayatPenghargaanModal.mode}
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

      {/* Delete Confirmation Modal */}
      {hapusModal.isOpen && (
        <Modal
          isOpen={hapusModal.isOpen}
          onClose={() => setHapusModal({ isOpen: false, type: "", id: 0, itemName: "" })}
          title="Konfirmasi Hapus"
          className="max-w-md"
        >
          <div className="space-y-4">
            <p className="text-gray-600 dark:text-gray-300">
              Apakah Anda yakin ingin menghapus {hapusModal.itemName}?
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setHapusModal({ isOpen: false, type: "", id: 0, itemName: "" })}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Hapus
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
