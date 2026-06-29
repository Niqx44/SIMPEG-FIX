"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { DataTable } from "@/components/DataTable";
import { Modal } from "@/components/Modal";
import InputGroup from "@/components/FormElements/InputGroup";
import { FileUpload } from "@/components/FormElements/FileUpload";
import { indisiplinerService, type Indisipliner, type PegawaiForIndisipliner } from "@/services/indisiplinerService";

// Icon Edit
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

// Icon Hapus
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

export default function InputIndisiplinerPage() {
  const [data, setData] = useState<Indisipliner[]>([]);
  const [loading, setLoading] = useState(true);
  const [pegawaiOptions, setPegawaiOptions] = useState<PegawaiForIndisipliner[]>([]);
  const [pegawaiSearchLoading, setPegawaiSearchLoading] = useState(false);
  const [selectedPegawai, setSelectedPegawai] = useState<PegawaiForIndisipliner | null>(null);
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

  const [formData, setFormData] = useState({
    id_pegawai: 0,
    nip: "",
    nama: "",
    judul: "",
    deskripsi: "",
    tanggal: "",
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const result = await indisiplinerService.getAllIndisipliner();
      setData(result);
    } catch (error: any) {
      console.error('Error fetching data:', error);
      alert(error.message || 'Gagal memuat data');
    } finally {
      setLoading(false);
    }
  };

  const searchPegawai = async (search: string) => {
    if (search.length < 2) {
      setPegawaiOptions([]);
      return;
    }
    
    try {
      setPegawaiSearchLoading(true);
      const result = await indisiplinerService.searchPegawai(search);
      setPegawaiOptions(result || []);
    } catch (error: any) {
      console.error('Error searching pegawai:', error);
      setPegawaiOptions([]);
    } finally {
      setPegawaiSearchLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    if (name === 'nip') {
      searchPegawai(value);
      if (!value) {
        setSelectedPegawai(null);
        setFormData(prev => ({ ...prev, id_pegawai: 0, nama: '' }));
      }
    }
  };

  const handlePegawaiSelect = (pegawai: PegawaiForIndisipliner) => {
    setSelectedPegawai(pegawai);
    setFormData(prev => ({
      ...prev,
      id_pegawai: pegawai.id_pegawai,
      nip: pegawai.nip,
      nama: pegawai.nama
    }));
    setPegawaiOptions([]);
  };

  const handleFileChange = (file: File | null, fileName: string) => {
    setSelectedFile(file);
  };

  const handleEdit = async (id: number) => {
    try {
      const item = await indisiplinerService.getIndisiplinerById(id);
      setFormData({
        id_pegawai: item.id_pegawai,
        nip: item.nip,
        nama: item.nama,
        judul: item.judul,
        deskripsi: item.deskripsi,
        tanggal: item.tanggal,
      });
      setSelectedPegawai({
        id_pegawai: item.id_pegawai,
        nip: item.nip,
        nama: item.nama
      });
      setSelectedFile(null); // Reset selected file
      setFormModal({ isOpen: true, mode: "edit", data: item });
    } catch (error: any) {
      console.error('Error fetching detail:', error);
      alert(error.message || 'Gagal memuat detail data');
    }
  };

  const handleDelete = (id: number) => {
    const item = data.find((d) => d.id_indisipliner === id);
    if (item) {
      setDeleteModal({ isOpen: true, id, itemName: item.nama });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      let fileUrl = '';
      if (selectedFile) {
        fileUrl = await indisiplinerService.uploadFile(selectedFile);
      } else if (formModal.mode === "edit") {
        // Use existing file if no new file uploaded in edit mode
        fileUrl = formModal.data.file || "";
      }

      const submitData = {
        id_pegawai: formData.id_pegawai,
        judul: formData.judul,
        deskripsi: formData.deskripsi,
        tanggal: formData.tanggal,
        file: fileUrl,
      };

      if (formModal.mode === "tambah") {
        await indisiplinerService.createIndisipliner(submitData);
        setSuccessModal({
          isOpen: true,
          title: "Data Berhasil Ditambahkan",
          message: "Data indisipliner berhasil ditambahkan."
        });
      } else {
        await indisiplinerService.updateIndisipliner(formModal.data.id_indisipliner, submitData);
        setSuccessModal({
          isOpen: true,
          title: "Data Berhasil Diperbarui",
          message: "Data indisipliner berhasil diperbarui."
        });
      }

      await fetchData();
      setFormModal({ isOpen: false, mode: "tambah", data: null });
      setFormData({
        id_pegawai: 0,
        nip: "",
        nama: "",
        judul: "",
        deskripsi: "",
        tanggal: "",
      });
      setSelectedFile(null);
      setSelectedPegawai(null);
    } catch (error: any) {
      console.error('Error submitting form:', error);
      alert(error.message || 'Gagal menyimpan data');
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      await indisiplinerService.deleteIndisipliner(deleteModal.id!);
      setSuccessModal({
        isOpen: true,
        title: "Data Berhasil Dihapus",
        message: "Data indisipliner berhasil dihapus."
      });
      await fetchData();
      setDeleteModal({ isOpen: false, id: null, itemName: "" });
    } catch (error: any) {
      console.error('Error deleting:', error);
      alert(error.message || 'Gagal menghapus data');
    }
  };

  const handleViewFile = (filePath: string) => {
    if (filePath) {
      window.open(indisiplinerService.getFileUrl(filePath), '_blank');
    }
  };

  const columns = [
    {
      key: "no",
      label: "No.",
      minWidth: "min-w-[40px] max-w-[50px]",
      textAlign: 'center' as const,
      render: (_: any, index: number) => index + 1,
    },
    {
      key: "nip",
      label: "NIP",
      minWidth: "min-w-[60px] max-w-[80px]",
      allowBreak: true,
      render: (item: any) => <span className="text-xs">{item.nip || "-"}</span>,
    },
    {
      key: "nama",
      label: "Nama",
      minWidth: "min-w-[80px] max-w-[100px]",
      allowBreak: true,
      render: (item: any) => <span className="text-xs">{item.nama || "-"}</span>,
    },
    {
      key: "judul",
      label: "Judul",
      minWidth: "min-w-[60px] max-w-[80px]",
      allowBreak: true,
      render: (item: any) => <span className="text-xs">{item.judul || "-"}</span>,
    },
    {
      key: "deskripsi",
      label: "Deskripsi",
      minWidth: "min-w-[120px] max-w-[150px]",
      allowBreak: true,
      render: (item: any) => <span className="text-xs">{item.deskripsi || "-"}</span>,
    },
    {
      key: "tanggal",
      label: "Tanggal",
      minWidth: "min-w-[60px] max-w-[70px]",
      textAlign: 'center' as const,
      allowBreak: true,
      render: (item: any) => <span className="text-xs">{item.tanggal || "-"}</span>,
    },
    {
      key: "file",
      label: "File",
      minWidth: "min-w-[40px] max-w-[50px]",
      textAlign: 'center' as const,
      render: (item: any) => (
        <div className="flex justify-center">
          {item.file ? (
            <button
              onClick={() => handleViewFile(item.file)}
              className="text-primary transition hover:text-primary/80"
              title="Lihat File"
            >
              <EyeIcon />
            </button>
          ) : (
            <span className="text-gray-400 dark:text-gray-600 text-xs">-</span>
          )}
        </div>
      ),
    },
    {
      key: "detail",
      label: "Detail",
      minWidth: "min-w-[60px] max-w-[70px]",
      textAlign: 'center' as const,
      render: (item: any) => (
        <div className="flex justify-center gap-2">
          <button
            onClick={() => handleEdit(item.id_indisipliner)}
            className="text-primary transition hover:text-primary/80"
            title="Edit"
          >
            <EditIcon />
          </button>
          <button
            onClick={() => handleDelete(item.id_indisipliner)}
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
          Indisipliner
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Sistem Informasi Kepegawaian - Indisipliner
        </p>
      </div>

      {/* Table */}
      <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card">
        <div className="p-6">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-dark dark:text-white">
              Sistem Informasi Kepegawaian - Indisipliner
            </h2>
          </div>

          <DataTable
            title=""
            columns={columns}
            data={data}
            searchPlaceholder="Search..."
            addButtonLabel="Tambah"
            onAddClick={() => {
              setFormData({
                id_pegawai: 0,
                nip: "",
                nama: "",
                judul: "",
                deskripsi: "",
                tanggal: "",
              });
              setSelectedFile(null);
              setSelectedPegawai(null);
              setFormModal({ isOpen: true, mode: "tambah", data: null });
            }}
            pageSize={10}
            enableResponsiveFont={true}
          />
        </div>
      </div>

      {/* Form Modal */}
      <Modal
        isOpen={formModal.isOpen}
        onClose={() => setFormModal({ isOpen: false, mode: "tambah", data: null })}
        title={formModal.mode === "tambah" ? "Tambah Indisipliner" : "Edit Indisipliner"}
        className="max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <InputGroup
              type="text"
              label="NIP"
              placeholder="Ketik NIP untuk mencari..."
              name="nip"
              handleChange={handleChange}
              value={formData.nip}
              required
            />
            
            {pegawaiOptions && pegawaiOptions.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-stroke rounded-lg shadow-lg dark:bg-dark-2 dark:border-dark-3">
                {pegawaiOptions.map((pegawai) => (
                  <div
                    key={pegawai.id_pegawai}
                    onClick={() => handlePegawaiSelect(pegawai)}
                    className="px-4 py-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-dark-3 transition-colors"
                  >
                    <div className="text-sm font-medium text-dark dark:text-white">{pegawai.nip}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">{pegawai.nama}</div>
                  </div>
                ))}
              </div>
            )}
            
            {pegawaiSearchLoading && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-stroke rounded-lg shadow-lg dark:bg-dark-2 dark:border-dark-3 px-4 py-2">
                <div className="text-sm text-gray-500 dark:text-gray-400">Mencari...</div>
              </div>
            )}
          </div>

          <InputGroup
            type="text"
            label="Nama"
            placeholder="Nama akan muncul otomatis setelah memilih NIP"
            name="nama"
            handleChange={handleChange}
            value={formData.nama}
            disabled
            required
          />

          <InputGroup
            type="text"
            label="Judul"
            placeholder="Masukkan judul"
            name="judul"
            handleChange={handleChange}
            value={formData.judul}
            required
          />

          <div>
            <label className="mb-2.5 block text-sm font-medium text-dark dark:text-white">
              Deskripsi
            </label>
            <textarea
              name="deskripsi"
              placeholder="Masukkan deskripsi"
              value={formData.deskripsi}
              onChange={handleChange}
              rows={4}
              className="w-full rounded-lg border border-stroke bg-transparent px-4 py-3 text-dark outline-none transition focus:border-primary dark:border-dark-3 dark:text-white"
              required
            />
          </div>

          <InputGroup
            type="date"
            label="Tanggal"
            placeholder="Pilih tanggal"
            name="tanggal"
            handleChange={handleChange}
            value={formData.tanggal}
            required
          />

          <FileUpload
            label="File"
            name="file"
            value={formModal.mode === "edit" ? formModal.data?.file : ""}
            onChange={handleFileChange}
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
          />

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={() => setFormModal({ isOpen: false, mode: "tambah", data: null })}
              className="rounded-lg border border-stroke bg-white px-4 py-2 text-sm font-medium text-dark transition hover:bg-gray-50 dark:border-dark-3 dark:bg-dark-2 dark:text-white dark:hover:bg-dark-3"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-opacity-90"
            >
              {formModal.mode === "tambah" ? "Tambah" : "Simpan"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Modal */}
      <Modal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, id: null, itemName: "" })}
        title="Hapus Indisipliner"
      >
        <div className="space-y-4">
          <p className="text-dark-6 dark:text-dark-6">
            Apakah Anda yakin ingin menghapus data indisipliner
            <span className="font-semibold text-dark dark:text-white">
              {" "}"{deleteModal.itemName}"?
            </span>
          </p>

          <div className="flex justify-end gap-3 pt-4">
            <button
              onClick={() => setDeleteModal({ isOpen: false, id: null, itemName: "" })}
              className="rounded-lg border border-stroke bg-white px-4 py-2 text-sm font-medium text-dark transition hover:bg-gray-50 dark:border-dark-3 dark:bg-dark-2 dark:text-white dark:hover:bg-dark-3"
            >
              Batal
            </button>
            <button
              onClick={handleDeleteConfirm}
              className="rounded-lg bg-red px-4 py-2 text-sm font-medium text-white transition hover:bg-red/90"
            >
              Hapus
            </button>
          </div>
        </div>
      </Modal>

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
