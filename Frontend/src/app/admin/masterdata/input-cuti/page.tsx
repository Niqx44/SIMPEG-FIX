"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { DataTable } from "@/components/DataTable";
import { Modal } from "@/components/Modal";
import InputGroup from "@/components/FormElements/InputGroup";
import { FileUpload } from "@/components/FormElements/FileUpload";
import { cutiService, PegawaiForCuti, CutiWithPegawai, CreateCutiRequest, UpdateCutiRequest } from "@/services/cutiService";
import { jenisCutiService, JenisCuti } from "@/services/jenisCutiService";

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

export default function InputCutiPage() {
  const [data, setData] = useState<CutiWithPegawai[]>([]);
  const [pegawaiList, setPegawaiList] = useState<PegawaiForCuti[]>([]);
  const [jenisCutiList, setJenisCutiList] = useState<JenisCuti[]>([]);
  const [filteredPegawai, setFilteredPegawai] = useState<PegawaiForCuti[]>([]);
  const [pegawaiSearchLoading, setPegawaiSearchLoading] = useState(false);
  const [successModal, setSuccessModal] = useState({ isOpen: false, title: "", message: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [formErrors, setFormErrors] = useState<{
    id_pegawai?: string;
    id_jenis_cuti?: string;
    alasan?: string;
    mulai_tgl?: string;
    sampai_tgl?: string;
    date_range?: string;
  }>({});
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
    id_jenis_cuti: 0,
    alasan: "",
    mulai_tgl: "",
    sampai_tgl: "",
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [lamaCuti, setLamaCuti] = useState("");

  // Fetch data
  useEffect(() => {
    fetchData();
    fetchPegawai();
    fetchJenisCuti();
  }, []);

  // Click outside handler for dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Search pegawai function (like input-indisipliner)
  const searchPegawai = async (search: string) => {
    if (search.length < 2) {
      setFilteredPegawai([]);
      setPegawaiSearchLoading(false);
      return;
    }
    
    try {
      setPegawaiSearchLoading(true);
      const result = await cutiService.searchPegawai(search);
      setFilteredPegawai(result || []);
    } catch (error: any) {
      console.error('Error searching pegawai:', error);
      setFilteredPegawai([]);
    } finally {
      setPegawaiSearchLoading(false);
    }
  };

  const handleNipChange = (value: string) => {
    setSearchTerm(value);
    setShowDropdown(true);
    setFormErrors(prev => ({ ...prev, id_pegawai: undefined }));
    
    // Search pegawai
    searchPegawai(value);
    
    // Clear selection if empty
    if (!value) {
      setFormData(prev => ({ 
        ...prev, 
        id_pegawai: 0, 
        nip: '', 
        nama: '' 
      }));
    }
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");
      const result = await cutiService.getAllCuti();
      setData(result);
    } catch (error) {
      console.error("Error fetching cuti data:", error);
      setError("Gagal memuat data cuti. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  const fetchPegawai = async () => {
    try {
      const result = await cutiService.getAllPegawai();
      setPegawaiList(result);
      setFilteredPegawai(result);
    } catch (error) {
      console.error("Error fetching pegawai data:", error);
      setError("Gagal memuat data pegawai. Silakan coba lagi.");
    }
  };

  const fetchJenisCuti = async () => {
    try {
      const result = await jenisCutiService.getAllJenisCuti();
      setJenisCutiList(result);
    } catch (error) {
      console.error("Error fetching jenis cuti data:", error);
      setError("Gagal memuat data jenis cuti. Silakan coba lagi.");
    }
  };

  // Calculate lama cuti
  useEffect(() => {
    if (formData.mulai_tgl && formData.sampai_tgl) {
      const mulai = new Date(formData.mulai_tgl);
      const sampai = new Date(formData.sampai_tgl);
      
      if (!isNaN(mulai.getTime()) && !isNaN(sampai.getTime()) && mulai <= sampai) {
        const diffTime = sampai.getTime() - mulai.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
        
        setLamaCuti(`${diffDays} hari`);
      } else {
        setLamaCuti("");
      }
    } else {
      setLamaCuti("");
    }
  }, [formData.mulai_tgl, formData.sampai_tgl]);

  const validateForm = () => {
    const errors: typeof formErrors = {};
    
    if (!formData.id_pegawai) {
      errors.id_pegawai = "Pegawai harus dipilih";
    }
    
    if (!formData.id_jenis_cuti) {
      errors.id_jenis_cuti = "Jenis cuti harus dipilih";
    }
    
    if (!formData.alasan.trim()) {
      errors.alasan = "Alasan cuti harus diisi";
    }
    
    if (!formData.mulai_tgl) {
      errors.mulai_tgl = "Tanggal mulai harus dipilih";
    }
    
    if (!formData.sampai_tgl) {
      errors.sampai_tgl = "Tanggal selesai harus dipilih";
    }
    
    if (formData.mulai_tgl && formData.sampai_tgl) {
      const mulai = new Date(formData.mulai_tgl);
      const sampai = new Date(formData.sampai_tgl);
      
      if (mulai > sampai) {
        errors.date_range = "Tanggal mulai tidak boleh lebih dari tanggal selesai";
      }
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (file: File | null, fileName: string) => {
    setSelectedFile(file);
  };

  const handlePegawaiSelect = (pegawai: PegawaiForCuti) => {
    setFormData((prev) => ({
      ...prev,
      id_pegawai: pegawai.id_pegawai,
      nip: pegawai.nip,
      nama: pegawai.nama,
    }));
    setSearchTerm(pegawai.nip);
    setShowDropdown(false);
  };

  const handleEdit = async (id: number) => {
    try {
      const item = data.find((d) => d.id_cuti === id);
      if (item) {
        setFormData({
          id_pegawai: item.id_pegawai,
          nip: item.nip,
          nama: item.nama,
          id_jenis_cuti: item.id_jenis_cuti,
          alasan: item.alasan_cuti,
          mulai_tgl: item.mulai_tgl ? new Date(item.mulai_tgl).toISOString().split('T')[0] : '',
          sampai_tgl: item.sampai_tgl ? new Date(item.sampai_tgl).toISOString().split('T')[0] : '',
        });
        setLamaCuti(item.lama_cuti);
        setSearchTerm(item.nip); // Set searchTerm untuk NIP field
        setSelectedFile(null); // Reset selected file
        setFormModal({ isOpen: true, mode: "edit", data: item });
      }
    } catch (error) {
      console.error("Error fetching cuti detail:", error);
    }
  };

  const handleDelete = (id: number) => {
    const item = data.find((d) => d.id_cuti === id);
    if (item) {
      setDeleteModal({ isOpen: true, id, itemName: item.nama });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setSubmitting(true);
    setError("");
    setFormErrors({});
    
    try {
      let fileDokumen = "";
      
      // Upload file only if new file is selected
      if (selectedFile) {
        fileDokumen = await cutiService.uploadFile(selectedFile);
      } else if (formModal.mode === "edit") {
        // Use existing file if no new file uploaded in edit mode
        fileDokumen = formModal.data.file_dokumen || "";
      }

      if (formModal.mode === "tambah") {
        const createData: CreateCutiRequest = {
          id_pegawai: formData.id_pegawai,
          id_jenis_cuti: parseInt(formData.id_jenis_cuti.toString()),
          alasan_cuti: formData.alasan,
          mulai_tgl: formData.mulai_tgl,
          sampai_tgl: formData.sampai_tgl,
          file_dokumen: fileDokumen || undefined,
        };
        await cutiService.createCuti(createData);
        setSuccessModal({
          isOpen: true,
          title: "Data Berhasil Ditambahkan",
          message: "Data cuti berhasil ditambahkan."
        });
      } else {
        const updateData: UpdateCutiRequest = {
          id_jenis_cuti: parseInt(formData.id_jenis_cuti.toString()),
          alasan_cuti: formData.alasan,
          mulai_tgl: formData.mulai_tgl,
          sampai_tgl: formData.sampai_tgl,
          file_dokumen: fileDokumen || undefined,
        };
        await cutiService.updateCuti(formModal.data!.id_cuti, updateData);
        setSuccessModal({
          isOpen: true,
          title: "Data Berhasil Diperbarui",
          message: "Data cuti berhasil diperbarui."
        });
      }

      fetchData();
      setFormModal({ isOpen: false, mode: "tambah", data: null });
      setFormData({
        id_pegawai: 0,
        nip: "",
        nama: "",
        id_jenis_cuti: 0,
        alasan: "",
        mulai_tgl: "",
        sampai_tgl: "",
      });
      setSelectedFile(null);
      setLamaCuti("");
      setSearchTerm("");
    } catch (error) {
      console.error("Error saving cuti:", error);
      setError("Gagal menyimpan data cuti. Silakan periksa kembali data Anda.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      if (deleteModal.id) {
        await cutiService.deleteCuti(deleteModal.id);
        fetchData();
        setDeleteModal({ isOpen: false, id: null, itemName: "" });
        setSuccessModal({
          isOpen: true,
          title: "Data Berhasil Dihapus",
          message: "Data cuti berhasil dihapus."
        });
      }
    } catch (error) {
      console.error("Error deleting cuti:", error);
    }
  };

  const handleViewFile = (filename: string) => {
    if (filename) {
      window.open(cutiService.getFileUrl(filename), "_blank");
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
      label: "Nip",
      minWidth: "min-w-[80px] max-w-[100px]",
      allowBreak: true,
      render: (item: any) => <span className="text-xs">{item.nip || "-"}</span>,
    },
    {
      key: "nama",
      label: "Nama",
      minWidth: "min-w-[80px] max-w-[120px]",
      allowBreak: true,
      render: (item: any) => <span className="text-xs">{item.nama || "-"}</span>,
    },
    {
      key: "jenis_cuti",
      label: "Jenis Cuti",
      minWidth: "min-w-[60px] max-w-[80px]",
      allowBreak: true,
      render: (item: any) => {
        const jenis = jenisCutiList.find((j: JenisCuti) => j.id === item.id_jenis_cuti);
        return <span className="text-xs">{jenis?.nama || "-"}</span>;
      },
    },
    {
      key: "alasan_cuti",
      label: "Alasan",
      minWidth: "min-w-[60px] max-w-[80px]",
      allowBreak: true,
      render: (item: any) => <span className="text-xs">{item.alasan_cuti || "-"}</span>,
    },
    {
      key: "lama_cuti",
      label: "Lama Cuti",
      minWidth: "min-w-[50px] max-w-[70px]",
      textAlign: 'center' as const,
      allowBreak: true,
      render: (item: any) => <span className="text-xs">{item.lama_cuti || "-"}</span>,
    },
    {
      key: "tanggal_cuti",
      label: "Tanggal Cuti",
      minWidth: "min-w-[80px] max-w-[100px]",
      allowBreak: true,
      render: (item: any) => {
        const mulai = item.mulai_tgl ? new Date(item.mulai_tgl).toLocaleDateString('id-ID') : "-";
        const sampai = item.sampai_tgl ? new Date(item.sampai_tgl).toLocaleDateString('id-ID') : "-";
        return <span className="text-xs">{mulai} s/d {sampai}</span>;
      },
    },
    {
      key: "file",
      label: "File",
      minWidth: "min-w-[50px] max-w-[60px]",
      textAlign: 'center' as const,
      render: (item: any) => (
        <div className="flex justify-center">
          <button
            onClick={() => handleViewFile(item.file_dokumen)}
            className="text-primary transition hover:text-primary/80"
            title="Lihat File"
            disabled={!item.file_dokumen}
          >
            <EyeIcon />
          </button>
        </div>
      ),
    },
    {
      key: "detail",
      label: "Detail",
      minWidth: "min-w-[60px] max-w-[80px]",
      textAlign: 'center' as const,
      render: (item: any) => (
        <div className="flex justify-center gap-2">
          <button
            onClick={() => handleEdit(item.id_cuti)}
            className="text-primary transition hover:text-primary/80"
            title="Edit"
          >
            <EditIcon />
          </button>
          <button
            onClick={() => handleDelete(item.id_cuti)}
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
          Data Cuti
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Sistem Informasi Kepegawaian - Data Cuti
        </p>
      </div>

      {/* Error Display */}
      {error && (
        <div className="mb-4 rounded-lg border border-red bg-red/5 p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-red">{error}</p>
            </div>
            <div className="ml-auto pl-3">
              <button
                onClick={() => setError("")}
                className="text-red hover:text-red/80"
              >
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card">
        <div className="p-6">
          <h2 className="mb-4 text-lg font-semibold text-dark dark:text-white">
            Sistem Informasi Kepegawaian - Data Cuti
          </h2>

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
                id_jenis_cuti: 0,
                alasan: "",
                mulai_tgl: "",
                sampai_tgl: "",
              });
              setSelectedFile(null);
              setLamaCuti("");
              setSearchTerm("");
              setFormErrors({});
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
        onClose={() => {
              setFormErrors({});
              setFormModal({ isOpen: false, mode: "tambah", data: null });
            }}
        title={formModal.mode === "tambah" ? "Tambah Cuti" : "Edit Cuti"}
        className="max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* NIP Search Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <InputGroup
              type="text"
              label="NIP"
              placeholder={formModal.mode === "edit" ? "" : "Ketik NIP untuk mencari..."}
              name="nip"
              handleChange={formModal.mode === "tambah" ? (e) => handleNipChange(e.target.value) : undefined}
              value={searchTerm}
              disabled={formModal.mode === "edit"}
              required
              className={formErrors.id_pegawai ? "[&_input]:border-red" : ""}
            />
            {formErrors.id_pegawai && (
              <p className="mt-1 text-sm text-red">{formErrors.id_pegawai}</p>
            )}
            
            {pegawaiSearchLoading && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-stroke rounded-lg shadow-lg dark:bg-dark-2 dark:border-dark-3 px-4 py-2">
                <div className="text-sm text-gray-500 dark:text-gray-400">Mencari...</div>
              </div>
            )}
            
            {formModal.mode === "tambah" && showDropdown && filteredPegawai && filteredPegawai.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-stroke rounded-lg shadow-lg dark:bg-dark-2 dark:border-dark-3 max-h-60 overflow-y-auto">
                {filteredPegawai.map((pegawai) => (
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
          </div>

          <InputGroup
            type="text"
            label="Nama"
            placeholder="Nama akan muncul otomatis"
            name="nama"
            handleChange={handleChange}
            value={formData.nama}
            disabled
          />

          <div>
            <label className="mb-2.5 block text-sm font-medium text-dark dark:text-white">
              Jenis Cuti
            </label>
            <select
              name="id_jenis_cuti"
              value={formData.id_jenis_cuti}
              onChange={(e) => {
                handleChange(e);
                setFormErrors(prev => ({ ...prev, id_jenis_cuti: undefined }));
              }}
              className={`w-full rounded-lg border bg-transparent px-4 py-3 text-dark outline-none transition focus:border-primary dark:text-white dark:bg-dark-2 ${
                formErrors.id_jenis_cuti 
                  ? 'border-red' 
                  : 'border-stroke dark:border-dark-3'
              }`}
              required
            >
              <option value="">Pilih Jenis Cuti</option>
              {jenisCutiList.map((jenis) => (
                <option key={jenis.id} value={jenis.id}>
                  {jenis.nama}
                </option>
              ))}
            </select>
            {formErrors.id_jenis_cuti && (
              <p className="mt-1 text-sm text-red">{formErrors.id_jenis_cuti}</p>
            )}
          </div>

          <InputGroup
            type="text"
            label="Alasan"
            placeholder="Masukkan alasan cuti"
            name="alasan"
            handleChange={(e) => {
              handleChange(e);
              setFormErrors(prev => ({ ...prev, alasan: undefined }));
            }}
            value={formData.alasan}
            required
          />
          {formErrors.alasan && (
            <p className="mt-1 text-sm text-red">{formErrors.alasan}</p>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <InputGroup
                type="date"
                label="Tanggal Mulai"
                placeholder="Pilih tanggal"
                name="mulai_tgl"
                handleChange={(e) => {
                  handleChange(e);
                  setFormErrors(prev => ({ ...prev, mulai_tgl: undefined, date_range: undefined }));
                }}
                value={formData.mulai_tgl}
                required
              />
              {formErrors.mulai_tgl && (
                <p className="mt-1 text-sm text-red">{formErrors.mulai_tgl}</p>
              )}
            </div>
            <div>
              <InputGroup
                type="date"
                label="Tanggal Selesai"
                placeholder="Pilih tanggal"
                name="sampai_tgl"
                handleChange={(e) => {
                  handleChange(e);
                  setFormErrors(prev => ({ ...prev, sampai_tgl: undefined, date_range: undefined }));
                }}
                value={formData.sampai_tgl}
                required
              />
              {formErrors.sampai_tgl && (
                <p className="mt-1 text-sm text-red">{formErrors.sampai_tgl}</p>
              )}
            </div>
          </div>
          {formErrors.date_range && (
            <p className="text-sm text-red">{formErrors.date_range}</p>
          )}

          <InputGroup
            type="text"
            label="Lama Cuti"
            placeholder="Akan dihitung otomatis"
            name="lama_cuti"
            value={lamaCuti}
            disabled
          />

          <FileUpload
            label="File Dokumen"
            name="file"
            value={formModal.mode === "edit" ? formModal.data?.file_dokumen : ""}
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
              disabled={submitting}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? "Menyimpan..." : (formModal.mode === "tambah" ? "Tambah" : "Simpan")}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Modal */}
      <Modal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, id: null, itemName: "" })}
        title="Hapus Cuti"
      >
        <div className="space-y-4">
          <p className="text-dark-6 dark:text-dark-6">
            Apakah Anda yakin ingin menghapus data cuti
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
