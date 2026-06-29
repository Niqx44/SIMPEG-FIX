"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { DataTable } from "@/components/DataTable";
import { FormOrganisasi } from "./_components/form-organisasi";
import { KonfirmasiHapusModal } from "./_components/konfirmasi-hapus-modal";
import { ErrorModal } from "./_components/error-modal";
import organisasiService, { Organisasi, CreateOrganisasiRequest, UpdateOrganisasiRequest } from "../../../services/organisasiService";

// Icon Edit (konsisten dengan page peraturan)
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

// Icon Hapus (konsisten dengan page peraturan)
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

export default function OrganisasiPage() {
  const [organisasiList, setOrganisasiList] = useState<Organisasi[]>([]);
  const [loading, setLoading] = useState(true);
  const [successModal, setSuccessModal] = useState({ isOpen: false, title: "", message: "" });
  const [formModal, setFormModal] = useState<{
    isOpen: boolean;
    mode: "tambah" | "edit";
    data: Organisasi | null;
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
  const [showStructureDropdown, setShowStructureDropdown] = useState(false);

  // Fetch data
  const fetchOrganisasi = async () => {
    try {
      setLoading(true);
      const response = await organisasiService.getAllOrganisasi();
      if (response.success) {
        setOrganisasiList(response.data);
      }
    } catch (error) {
      console.error('Error fetching organisasi:', error);
    } finally {
      setLoading(false);
    }
  };

  // Initialize data
  useEffect(() => {
    fetchOrganisasi();
  }, []);

  const handleEdit = (org: Organisasi) => {
    setFormModal({ isOpen: true, mode: "edit", data: org });
  };

  const handleDelete = (org: Organisasi) => {
    setDeleteModal({ isOpen: true, id: org.id_org, itemName: org.nama_org });
  };

  const handleAdd = () => {
    setFormModal({ isOpen: true, mode: "tambah", data: null });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    // This function is no longer needed as form handling is in FormOrganisasi component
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
      key: "kode_org",
      label: "Kode Organisasi",
      minWidth: "min-w-[120px] max-w-[150px]",
      render: (item: Organisasi) => <span>{item.kode_org || "-"}</span>,
    },
    {
      key: "nama_org",
      label: "Organisasi / Unit Kerja",
      minWidth: "min-w-[200px] max-w-[250px]",
      allowBreak: true,
      render: (item: Organisasi) => <span>{item.nama_org || "-"}</span>,
    },
    {
      key: "eselon",
      label: "Eselon",
      minWidth: "min-w-[80px] max-w-[100px]",
      render: (item: Organisasi) => <span>{item.eselon || "-"}</span>,
    },
    {
      key: "org_induk",
      label: "Organisasi Induk",
      minWidth: "min-w-[150px] max-w-[200px]",
      allowBreak: true,
      render: (item: Organisasi) => <span>{item.org_induk || "-"}</span>,
    },
    {
      key: "pimpinan",
      label: "Pimpinan",
      minWidth: "min-w-[120px] max-w-[150px]",
      render: (item: Organisasi) => <span>{item.pimpinan || "-"}</span>,
    },
    {
      key: "jab_pimpinan",
      label: "Jabatan Pimpinan",
      minWidth: "min-w-[150px] max-w-[200px]",
      allowBreak: true,
      render: (item: Organisasi) => <span>{item.jab_pimpinan || "-"}</span>,
    },
    {
      key: "action",
      label: "Action",
      minWidth: "min-w-[80px] max-w-[100px]",
      textAlign: 'center' as const,
      render: (item: Organisasi) => (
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
          Organisasi
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Sistem Informasi Kepegawaian - Universitas Negeri Makassar
        </p>
      </div>

      {/* Dropdown Structure */}
      <div className="mb-6 rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card">
        <div className="p-4">
          <div className="relative">
            <button
              onClick={() => setShowStructureDropdown(!showStructureDropdown)}
              className="w-full flex items-center justify-between px-4 py-3 text-left bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors border border-gray-200 dark:border-gray-600"
            >
              <span className="text-gray-700 dark:text-gray-200 font-medium">
                Klik Untuk Lihat Struktur Organisasi
              </span>
              <svg
                className={`w-5 h-5 text-gray-500 dark:text-gray-400 transition-transform ${showStructureDropdown ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            
            {showStructureDropdown && (
              <div className="mt-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg shadow-lg">
                <div className="p-4">
                  <div className="text-center">
                    <img 
                      src="/images/strukturorganisasi.png" 
                      alt="Struktur Organisasi" 
                      className="max-w-full h-auto mx-auto rounded-lg"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                        const fallback = target.nextElementSibling as HTMLElement;
                        if (fallback) fallback.style.display = 'block';
                      }}
                    />
                    <div 
                      className="hidden text-center text-gray-400"
                      style={{ display: 'none' }}
                    >
                      <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      <p className="mt-2">Struktur Organisasi</p>
                      <p className="text-sm text-gray-500 mt-1">Gambar tidak tersedia</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card">
        <div className="p-6">
          <h2 className="mb-4 text-lg font-semibold text-dark dark:text-white">
            Data Organisasi
          </h2>

          <DataTable
            title=""
            columns={columns}
            data={organisasiList}
            searchPlaceholder="Cari organisasi..."
            addButtonLabel="Tambah Organisasi"
            onAddClick={handleAdd}
            pageSize={10}
            enableResponsiveFont={true}
          />
        </div>
      </div>

      {/* Form Modal */}
      <FormOrganisasi
        isOpen={formModal.isOpen}
        onClose={() => {
          setFormModal({ isOpen: false, mode: "tambah", data: null });
        }}
        onConfirm={async (data) => {
          try {
            if (formModal.mode === "tambah") {
              const createData: CreateOrganisasiRequest = {
                kode_org: data.kodeOrganisasi,
                nama_org: data.organisasiUnitKerja,
                eselon: data.eselon,
                org_induk: data.organisasiInduk,
                pimpinan: data.pimpinan,
                jab_pimpinan: data.jabatanPimpinan,
              };
              const response = await organisasiService.createOrganisasi(createData);
              if (response.success) {
                await fetchOrganisasi();
                setFormModal({ isOpen: false, mode: "tambah", data: null });
                setSuccessModal({
                  isOpen: true,
                  title: "Data Berhasil Ditambahkan",
                  message: "Data organisasi berhasil ditambahkan."
                });
              }
            } else {
              const updateData: UpdateOrganisasiRequest = {
                kode_org: data.kodeOrganisasi,
                nama_org: data.organisasiUnitKerja,
                eselon: data.eselon,
                org_induk: data.organisasiInduk,
                pimpinan: data.pimpinan,
                jab_pimpinan: data.jabatanPimpinan,
              };
              const response = await organisasiService.updateOrganisasi(formModal.data!.id_org, updateData);
              if (response.success) {
                await fetchOrganisasi();
                setFormModal({ isOpen: false, mode: "tambah", data: null });
                setSuccessModal({
                  isOpen: true,
                  title: "Data Berhasil Diperbarui",
                  message: "Data organisasi berhasil diperbarui."
                });
              }
            }
          } catch (error: any) {
            console.error('Error saving organisasi:', error);
            if (error.message && error.message.includes('sudah ada')) {
              setErrorModal({
                isOpen: true,
                message: error.message || 'Kode organisasi sudah ada. Silakan gunakan kode yang berbeda.'
              });
            } else {
              setErrorModal({
                isOpen: true,
                message: error.message || 'Gagal menyimpan data organisasi. Silakan coba lagi.'
              });
            }
          }
        }}
        initialData={formModal.mode === "edit" ? {
          kodeOrganisasi: formModal.data?.kode_org,
          organisasiUnitKerja: formModal.data?.nama_org,
          eselon: formModal.data?.eselon,
          organisasiInduk: formModal.data?.org_induk,
          pimpinan: formModal.data?.pimpinan,
          jabatanPimpinan: formModal.data?.jab_pimpinan,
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
              const response = await organisasiService.deleteOrganisasi(deleteModal.id);
              if (response.success) {
                await fetchOrganisasi();
                setDeleteModal({ isOpen: false, id: null, itemName: "" });
                setSuccessModal({
                  isOpen: true,
                  title: "Data Berhasil Dihapus",
                  message: "Data organisasi berhasil dihapus."
                });
              }
            } catch (error: any) {
              console.error('Error deleting organisasi:', error);
              setErrorModal({
                isOpen: true,
                message: error.message || 'Gagal menghapus organisasi. Silakan coba lagi.'
              });
            }
          }
        }}
        title="Hapus Organisasi"
        message="Apakah Anda yakin ingin menghapus organisasi"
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
