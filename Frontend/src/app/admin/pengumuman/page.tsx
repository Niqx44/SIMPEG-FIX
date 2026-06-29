"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { DataTable } from "@/components/DataTable";
import { FormPengumuman } from "./_components/form-pengumuman";
import { KonfirmasiHapusModal } from "./_components/konfirmasi-hapus-modal";
import { pengumumanService, Pengumuman } from "@/services/pengumumanService";

// Icon Edit (konsisten dengan page [id])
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

// Icon Hapus (konsisten dengan page [id])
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

// Icon Download
function DownloadIcon() {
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
        d="M17.5 12.5V15.8333C17.5 16.2754 17.3244 16.6993 17.0118 17.0118C16.6993 17.3244 16.2754 17.5 15.8333 17.5H4.16667C3.72464 17.5 3.30072 17.3244 2.98816 17.0118C2.67559 16.6993 2.5 16.2754 2.5 15.8333V12.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.83333 8.33333L10 12.5L14.1667 8.33333"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 12.5V2.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Icon Eye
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

// Icon Announcement
function AnnouncementIcon({ className }: { className?: string }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M12 8V12M12 16H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function PengumumanPage() {
  const [pengumuman, setPengumuman] = useState<Pengumuman[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [successModal, setSuccessModal] = useState({ isOpen: false, title: "", message: "" });
  const [formModal, setFormModal] = useState<{
    isOpen: boolean;
    mode: "tambah" | "edit";
    data: any;
  }>({ isOpen: false, mode: "tambah", data: null });

  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    id: number | null;
    itemName: string;
  }>({ isOpen: false, id: null, itemName: "" });

  // Fetch data dari backend
  useEffect(() => {
    fetchPengumuman();
  }, []);

  const fetchPengumuman = async () => {
    try {
      setLoading(true);
      
      // Clear cache first
      setPengumuman([]);
      
      const data = await pengumumanService.getAllPengumuman();
      setPengumuman(data);
      console.log('🔍 Debug: Set pengumuman data:', data);
    } catch (error) {
      console.error('Error fetching pengumuman:', error);
      setPengumuman([]); // Ensure empty array on error
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (id: number) => {
    console.log('🔍 Debug: Edit ID:', id);
    const item = pengumuman.find((d: Pengumuman) => d.id === id);
    console.log('🔍 Debug: Found item:', item);
    if (item) {
      setFormModal({ isOpen: true, mode: "edit", data: item });
    }
  };

  const handleDelete = (id: number) => {
    const item = pengumuman.find((d: Pengumuman) => d.id === id);
    if (item) {
      setDeleteModal({ isOpen: true, id, itemName: item.judul });
    }
  };

  const handleDownload = (pengumuman: Pengumuman) => {
    if (pengumuman.file) {
      pengumumanService.downloadFile(pengumuman.file);
    }
  };

  const handleViewDetail = (item: Pengumuman) => {
    // TODO: Implement view detail functionality
    console.log('View detail:', item);
  };

  const handleFormConfirm = async (data: any) => {
    try {
      let fileUrl = '';
      if (selectedFile) {
        fileUrl = await pengumumanService.uploadFile(selectedFile);
      } else if (formModal.mode === "edit") {
        // Use existing file if no new file uploaded in edit mode
        fileUrl = formModal.data?.file || "";
      }

      if (formModal.mode === "tambah") {
        const createData = {
          judul: data.judul,
          isi: data.isi,
          kategori: data.kategori,
          tanggal: data.tanggal,
          penting: data.penting,
          is_show: Boolean(data.is_show), // More explicit boolean conversion
          file: fileUrl,
        };
        await pengumumanService.createPengumuman(createData);
        await fetchPengumuman(); // Refresh data
        setFormModal({ isOpen: false, mode: "tambah", data: null });
        setSelectedFile(null);
        setSuccessModal({
          isOpen: true,
          title: "Data Berhasil Ditambahkan",
          message: "Data pengumuman berhasil ditambahkan."
        });
      } else {
        const updateData = {
          judul: data.judul,
          isi: data.isi,
          kategori: data.kategori,
          tanggal: data.tanggal,
          penting: data.penting,
          is_show: Boolean(data.is_show), // More explicit boolean conversion
          file: fileUrl,
        };
        await pengumumanService.updatePengumuman(formModal.data.id, updateData);
        await fetchPengumuman(); // Refresh data
        setFormModal({ isOpen: false, mode: "tambah", data: null });
        setSelectedFile(null);
        setSuccessModal({
          isOpen: true,
          title: "Data Berhasil Diperbarui",
          message: "Data pengumuman berhasil diperbarui."
        });
      }
    } catch (error) {
      console.error('Error saving pengumuman:', error);
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      if (deleteModal.id) {
        await pengumumanService.deletePengumuman(deleteModal.id);
        await fetchPengumuman(); // Refresh data
        setDeleteModal({ isOpen: false, id: null, itemName: "" });
        setSuccessModal({
          isOpen: true,
          title: "Data Berhasil Dihapus",
          message: "Data pengumuman berhasil dihapus."
        });
      }
    } catch (error) {
      console.error('Error deleting pengumuman:', error);
    }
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
      key: "judul",
      label: "Judul",
      minWidth: "min-w-[280px] max-w-[350px]",
      allowBreak: true,
      render: (item: Pengumuman) => (
        <div className="flex items-center gap-2">
          {item.penting && (
            <span className="flex-shrink-0 px-2 py-1 text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400 rounded-full">
              Penting
            </span>
          )}
          <span>{item.judul || "-"}</span>
        </div>
      ),
    },
    {
      key: "kategori",
      label: "Kategori",
      minWidth: "min-w-[100px] max-w-[130px]",
      render: (item: Pengumuman) => <span>{item.kategori || "-"}</span>,
    },
    {
      key: "tanggal",
      label: "Tanggal",
      minWidth: "min-w-[140px] max-w-[170px]",
      allowBreak: true,
      render: (item: Pengumuman) => <span>{item.tanggal || "-"}</span>,
    },
    {
      key: "status",
      label: "Status",
      minWidth: "min-w-[100px] max-w-[120px]",
      textAlign: 'center' as const,
      render: (item: Pengumuman) => (
        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
          item.is_show 
            ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300' 
            : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300'
        }`}>
          {item.is_show ? 'Tampil' : 'Tidak Tampil'}
        </span>
      ),
    },
    {
      key: "file",
      label: "File",
      minWidth: "min-w-[100px] max-w-[120px]",
      textAlign: 'center' as const,
      render: (item: Pengumuman) => (
        <div className="flex justify-center">
          {item.file && (
            <button
              onClick={() => handleDownload(item)}
              className="text-primary transition hover:text-primary/80"
              title="Lihat Detail"
            >
              <EyeIcon />
            </button>
          )}
        </div>
      ),
    },
    {
      key: "action",
      label: "Aksi",
      minWidth: "min-w-[80px] max-w-[100px]",
      textAlign: 'center' as const,
      render: (item: Pengumuman) => (
        <div className="flex justify-center gap-2">
          <button
            onClick={() => handleEdit(item.id)}
            className="text-primary transition hover:text-primary/80"
            title="Edit"
          >
            <EditIcon />
          </button>
          <button
            onClick={() => handleDelete(item.id)}
            className="text-red transition hover:text-red/80"
            title="Hapus"
          >
            <DeleteIcon />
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
          Pengumuman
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

          <DataTable
            title=""
            columns={columns}
            data={pengumuman}
            searchPlaceholder="Search..."
            addButtonLabel="Tambah"
            onAddClick={() => setFormModal({ isOpen: true, mode: "tambah", data: null })}
            pageSize={10}
            enableResponsiveFont={true}
          />
        </div>
      </div>

      {/* Form Modal */}
      <FormPengumuman
        isOpen={formModal.isOpen}
        onClose={() => {
          setFormModal({ isOpen: false, mode: "tambah", data: null });
          setSelectedFile(null);
        }}
        onConfirm={handleFormConfirm}
        initialData={formModal.data}
        mode={formModal.mode}
        selectedFile={selectedFile}
        setSelectedFile={setSelectedFile}
      />

      {/* Delete Modal */}
      <KonfirmasiHapusModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, id: null, itemName: "" })}
        onConfirm={handleDeleteConfirm}
        title="Hapus Pengumuman"
        message="Apakah Anda yakin ingin menghapus pengumuman"
        itemName={deleteModal.itemName}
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
          
          <div className="flex items-center justify-center min-h-screen p-4">
            <div 
              className="relative bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full p-6"
              style={{ pointerEvents: "auto" }}
            >
              <div className="flex items-center mb-4">
                <div className="flex-shrink-0 w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center">
                  <svg
                    className="w-6 h-6 text-green-600 dark:text-green-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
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
