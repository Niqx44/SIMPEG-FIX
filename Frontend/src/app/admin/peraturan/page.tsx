"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { DataTable } from "@/components/DataTable";
import { FormPeraturan } from "./_components/form-peraturan";
import { KonfirmasiHapusModal } from "./_components/konfirmasi-hapus-modal";
import ErrorModal from "./_components/error-modal";
import peraturanAdminService, { Peraturan, CreatePeraturanRequest, UpdatePeraturanRequest } from "../../../services/peraturanAdminService";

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

export default function PeraturanPage() {
  const [peraturanList, setPeraturanList] = useState<Peraturan[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [successModal, setSuccessModal] = useState({ isOpen: false, title: "", message: "" });
  const [formModal, setFormModal] = useState<{
    isOpen: boolean;
    mode: "tambah" | "edit";
    data: Peraturan | null;
  }>({ isOpen: false, mode: "tambah", data: null });
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    id: number | null;
    itemName: string;
  }>({ isOpen: false, id: null, itemName: "" });
  const [errorModal, setErrorModal] = useState<{
    isOpen: boolean;
    message: string;
  }>({ isOpen: false, message: "" });

  // Fetch data
  const fetchPeraturan = async () => {
    try {
      setLoading(true);
      const response = await peraturanAdminService.getAllPeraturan();
      if (response.success) {
        setPeraturanList(response.data);
      }
    } catch (error) {
      console.error('Error fetching peraturan:', error);
    } finally {
      setLoading(false);
    }
  };

  // Initialize data
  useEffect(() => {
    fetchPeraturan();
  }, []);

  const handleEdit = (peraturan: Peraturan) => {
    setFormModal({ isOpen: true, mode: "edit", data: peraturan });
  };

  const handleDelete = (peraturan: Peraturan) => {
    setDeleteModal({ isOpen: true, id: peraturan.id, itemName: peraturan.judul });
  };

  const handleAdd = () => {
    setFormModal({ isOpen: true, mode: "tambah", data: null });
  };

  const handleDownload = async (file: string) => {
    try {
      const blob = await peraturanAdminService.downloadFile(file);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error downloading file:', error);
      setErrorModal({
        isOpen: true,
        message: 'Gagal mengunduh file. Silakan coba lagi.'
      });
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
      minWidth: "min-w-[250px] max-w-[320px]",
      allowBreak: true,
      render: (item: Peraturan) => <span>{item.judul || "-"}</span>,
    },
    {
      key: "peraturan",
      label: "Peraturan",
      minWidth: "min-w-[280px] max-w-[350px]",
      allowBreak: true,
      render: (item: Peraturan) => <span>{item.peraturan || "-"}</span>,
    },
    {
      key: "file",
      label: "File",
      minWidth: "min-w-[100px] max-w-[120px]",
      textAlign: 'center' as const,
      render: (item: Peraturan) => (
        <div className="flex justify-center">
          {item.file ? (
            <button
              onClick={() => handleDownload(item.file)}
              className="text-primary transition hover:text-primary/80"
              title="Download"
            >
              <DownloadIcon />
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
      minWidth: "min-w-[80px] max-w-[100px]",
      textAlign: 'center' as const,
      render: (item: Peraturan) => (
        <div className="flex justify-center gap-2">
          <button
            onClick={() => handleEdit(item)}
            className="text-primary transition hover:text-primary/80"
            title="Edit"
          >
            <EditIcon />
          </button>
          <button
            onClick={() => handleDelete(item)}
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
          Peraturan
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Sistem Informasi Kepegawaian - Universitas Negeri Makassar
        </p>
      </div>

      {/* Table */}
      <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card">
        <div className="p-6">
          <h2 className="mb-4 text-lg font-semibold text-dark dark:text-white">
            Data Peraturan
          </h2>

          <DataTable
            title=""
            columns={columns}
            data={peraturanList}
            searchPlaceholder="Cari peraturan..."
            addButtonLabel="Tambah Peraturan"
            onAddClick={handleAdd}
            pageSize={10}
            enableResponsiveFont={true}
          />
        </div>
      </div>

      {/* Form Modal */}
      <FormPeraturan
        isOpen={formModal.isOpen}
        onClose={() => {
          setFormModal({ isOpen: false, mode: "tambah", data: null });
          setSelectedFile(null);
        }}
        selectedFile={selectedFile}
        setSelectedFile={setSelectedFile}
        onConfirm={async (data) => {
          try {
            let fileUrl = '';
            if (selectedFile) {
              fileUrl = await peraturanAdminService.uploadFile(selectedFile);
            } else if (formModal.mode === "edit") {
              // Use existing file if no new file uploaded in edit mode
              fileUrl = formModal.data?.file || "";
            }

            if (formModal.mode === "tambah") {
              const createData: CreatePeraturanRequest = {
                judul: data.judul,
                peraturan: data.peraturan,
                file: fileUrl,
              };
              const response = await peraturanAdminService.createPeraturan(createData);
              if (response.success) {
                await fetchPeraturan();
                setFormModal({ isOpen: false, mode: "tambah", data: null });
                setSelectedFile(null);
                setSuccessModal({
                  isOpen: true,
                  title: "Data Berhasil Ditambahkan",
                  message: "Data peraturan berhasil ditambahkan."
                });
              }
            } else {
              const updateData: UpdatePeraturanRequest = {
                judul: data.judul,
                peraturan: data.peraturan,
                file: fileUrl,
              };
              const response = await peraturanAdminService.updatePeraturan(formModal.data!.id, updateData);
              if (response.success) {
                await fetchPeraturan();
                setFormModal({ isOpen: false, mode: "tambah", data: null });
                setSelectedFile(null);
                setSuccessModal({
                  isOpen: true,
                  title: "Data Berhasil Diperbarui",
                  message: "Data peraturan berhasil diperbarui."
                });
              }
            }
          } catch (error: any) {
            console.error('Error saving peraturan:', error);
            setErrorModal({
              isOpen: true,
              message: error.message || 'Gagal menyimpan data peraturan. Silakan coba lagi.'
            });
          }
        }}
        initialData={formModal.mode === "edit" ? {
          judul: formModal.data?.judul,
          peraturan: formModal.data?.peraturan,
          file: formModal.data?.file,
        } : undefined}
        mode={formModal.mode}
      />

      {/* Delete Modal */}
      <KonfirmasiHapusModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, id: null, itemName: "" })}
        onConfirm={async () => {
          if (deleteModal.id) {
            try {
              const response = await peraturanAdminService.deletePeraturan(deleteModal.id);
              if (response.success) {
                await fetchPeraturan();
                setDeleteModal({ isOpen: false, id: null, itemName: "" });
                setSuccessModal({
                  isOpen: true,
                  title: "Data Berhasil Dihapus",
                  message: "Data peraturan berhasil dihapus."
                });
              }
            } catch (error: any) {
              console.error('Error deleting peraturan:', error);
              setErrorModal({
                isOpen: true,
                message: error.message || 'Gagal menghapus peraturan. Silakan coba lagi.'
              });
            }
          }
        }}
        title="Hapus Peraturan"
        message="Apakah Anda yakin ingin menghapus peraturan"
        itemName={deleteModal.itemName}
      />

      {/* Error Modal */}
      <ErrorModal
        isOpen={errorModal.isOpen}
        onClose={() => setErrorModal({ isOpen: false, message: "" })}
        message={errorModal.message}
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
