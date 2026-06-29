"use client";

import { useState, useEffect, Suspense } from "react";
import { createPortal } from "react-dom";
import { useSearchParams } from "next/navigation";
import { DataTable } from "@/components/DataTable";
import { Modal } from "@/components/Modal";
import InputGroup from "@/components/FormElements/InputGroup";
import { FileUpload } from "@/components/FormElements/FileUpload";
import { ppkpService, PPKP, CreatePPKPRequest, UpdatePPKPRequest } from "@/services/ppkpService";
import Link from "next/link";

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
        d="M5.83334 8.33334L10 12.5L14.1667 8.33334"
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

function RiwayatPPKPContent() {
  const searchParams = useSearchParams();
  const nip = searchParams.get("nip") || "";
  const nama = searchParams.get("nama") || "";

  const [ppkpData, setPpkpData] = useState<PPKP[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pegawaiId, setPegawaiId] = useState<number | null>(null);
  const [successModal, setSuccessModal] = useState({ isOpen: false, title: "", message: "" });
  const [warningModal, setWarningModal] = useState({ isOpen: false, title: "", message: "" });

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
    tahun: "",
    kinerja: "",
    orientasiPelayanan: "",
    integritas: "",
    komitmen: "",
    disiplin: "",
    kerjasama: "",
    kepemimpinan: "",
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [tahunWarning, setTahunWarning] = useState<string>("");

  useEffect(() => {
    if (nip && nama) {
      fetchPegawaiId();
    }
  }, [nip, nama]);

  useEffect(() => {
    if (pegawaiId) {
      fetchPpkpData();
    }
  }, [pegawaiId]);

  const fetchPegawaiId = async () => {
    try {
      const response = await ppkpService.getAllPegawai();
      if (response.success) {
        const pegawai = response.data.find(p => p.nip === nip && p.nama === nama);
        if (pegawai) {
          setPegawaiId(pegawai.id_pegawai);
        } else {
          setError("Pegawai not found");
        }
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError("Failed to fetch pegawai data");
      console.error("Error fetching pegawai data:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPpkpData = async () => {
    if (!pegawaiId) return;
    
    try {
      setLoading(true);
      const response = await ppkpService.getByPegawaiId(pegawaiId);
      if (response.success) {
        setPpkpData(response.data);
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError("Failed to fetch PPKP data");
      console.error("Error fetching PPKP data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    // Clear error saat user mengetik
    if (error) {
      setError(null);
    }
    
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    // Handle tahun search
    if (name === 'tahun') {
      searchTahun(value);
    }
    
    // Validasi real-time untuk nilai-nilai
    if (name !== 'tahun' && name !== 'file') {
      const numValue = parseFloat(value);
      if (value && (!isNaN(numValue) && (numValue < 0 || numValue > 100))) {
        // Jangan set error di sini, biarkan user mengetik dulu
        // Validasi akan dilakukan saat submit
      }
    }
  };

  const handleFileChange = (file: File | null, fileName: string) => {
    setSelectedFile(file);
  };

  const handleEdit = (id: number) => {
    const item = ppkpData.find((d) => d.id_ppkp === id);
    if (item) {
      setFormData({
        tahun: item.tahun.toString(),
        kinerja: item.kinerja.toString(),
        orientasiPelayanan: item.orientasi_pelayanan.toString(),
        integritas: item.integritas.toString(),
        komitmen: item.komitmen.toString(),
        disiplin: item.disiplin.toString(),
        kerjasama: item.kerjasama.toString(),
        kepemimpinan: item.kepemimpinan.toString(),
      });
      setSelectedFile(null); // Reset selected file
      setFormModal({ isOpen: true, mode: "edit", data: item });
    }
  };

  const handleDelete = (id: number) => {
    const item = ppkpData.find((d) => d.id_ppkp === id);
    if (item) {
      setDeleteModal({ isOpen: true, id, itemName: item.tahun.toString() });
    }
  };

  const handleDownload = (id: number) => {
    const item = ppkpData.find((d) => d.id_ppkp === id);
    if (item && item.file) {
      // Use getFileUrl from service to get correct URL
      const fileUrl = ppkpService.getFileUrl(item.file);
      window.open(fileUrl, '_blank');
    }
  };

  const [tahunSuggestions, setTahunSuggestions] = useState<number[]>([]);
  const [showTahunSuggestions, setShowTahunSuggestions] = useState(false);
  const [tahunSearchLoading, setTahunSearchLoading] = useState(false);

  // Search tahun function (no range limit)
  const searchTahun = (search: string) => {
    // Clear warning saat user mengetik
    setTahunWarning("");
    
    if (!search) {
      setTahunSuggestions([]);
      setShowTahunSuggestions(false);
      return;
    }

    const searchNum = parseInt(search);
    if (isNaN(searchNum)) {
      setTahunSuggestions([]);
      setShowTahunSuggestions(false);
      setTahunWarning("Mohon masukkan angka untuk tahun (contoh: 2024)");
      return;
    }

    // Validasi reasonable tahun (1900 - current year + 50)
    const currentYear = new Date().getFullYear();
    if (searchNum < 1900 || searchNum > currentYear + 50) {
      setTahunSuggestions([]);
      setShowTahunSuggestions(false);
      setTahunWarning(`Tahun harus antara 1900 - ${currentYear + 50}`);
      return;
    }

    // Cek apakah tahun sudah ada
    const isTahunAvailable = !ppkpData || !ppkpData.some(record => record.tahun === searchNum);
    
    if (isTahunAvailable) {
      setTahunSuggestions([searchNum]);
      setShowTahunSuggestions(true);
    } else {
      setTahunSuggestions([]);
      setShowTahunSuggestions(false);
      setTahunWarning(`Data PPKP untuk tahun ${searchNum} sudah ada`);
    }
  };

  const handleTahunSelect = (tahun: number) => {
    setFormData(prev => ({ ...prev, tahun: tahun.toString() }));
    setShowTahunSuggestions(false);
    setTahunSuggestions([]);
    setTahunWarning(""); // Clear warning when tahun is selected
  };

  const validateForm = () => {
    const errors: string[] = [];
    
    // Validasi tahun
    if (!formData.tahun) {
      errors.push("Tahun harus dipilih");
    }
    
    // Validasi duplikasi tahun untuk pegawai yang sama
    if (pegawaiId && formData.tahun && ppkpData) {
      const existingRecord = ppkpData.find(
        (record) => record.tahun === parseInt(formData.tahun)
      );
      // Exclude current record from validation when editing
      if (existingRecord && (formModal.mode === "tambah" || existingRecord.id_ppkp !== formModal.data?.id_ppkp)) {
        errors.push(`Data PPKP untuk tahun ${formData.tahun} sudah ada`);
      }
    }
    
    // Validasi nilai-nilai (0-100)
    const kinerja = parseFloat(formData.kinerja);
    if (!formData.kinerja || isNaN(kinerja) || kinerja < 0 || kinerja > 100) {
      errors.push("Kinerja harus diisi dengan angka 0-100");
    }
    
    const orientasiPelayanan = parseFloat(formData.orientasiPelayanan);
    if (!formData.orientasiPelayanan || isNaN(orientasiPelayanan) || orientasiPelayanan < 0 || orientasiPelayanan > 100) {
      errors.push("Orientasi Pelayanan harus diisi dengan angka 0-100");
    }
    
    const integritas = parseFloat(formData.integritas);
    if (!formData.integritas || isNaN(integritas) || integritas < 0 || integritas > 100) {
      errors.push("Integritas harus diisi dengan angka 0-100");
    }
    
    const komitmen = parseFloat(formData.komitmen);
    if (!formData.komitmen || isNaN(komitmen) || komitmen < 0 || komitmen > 100) {
      errors.push("Komitmen harus diisi dengan angka 0-100");
    }
    
    const disiplin = parseFloat(formData.disiplin);
    if (!formData.disiplin || isNaN(disiplin) || disiplin < 0 || disiplin > 100) {
      errors.push("Disiplin harus diisi dengan angka 0-100");
    }
    
    const kerjasama = parseFloat(formData.kerjasama);
    if (!formData.kerjasama || isNaN(kerjasama) || kerjasama < 0 || kerjasama > 100) {
      errors.push("Kerjasama harus diisi dengan angka 0-100");
    }
    
    const kepemimpinan = parseFloat(formData.kepemimpinan);
    if (!formData.kepemimpinan || isNaN(kepemimpinan) || kepemimpinan < 0 || kepemimpinan > 100) {
      errors.push("Kepemimpinan harus diisi dengan angka 0-100");
    }
    
    if (errors.length > 0) {
      setWarningModal({
        isOpen: true,
        title: "Peringatan Validasi",
        message: errors.join(", ")
      });
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!pegawaiId) {
      setError("Pegawai ID not found");
      return;
    }

    // Validasi form sebelum submit
    if (!validateForm()) {
      return;
    }

    try {
      let fileUrl = '';
      if (selectedFile) {
        fileUrl = await ppkpService.uploadFile(selectedFile);
      } else if (formModal.mode === "edit") {
        // Use existing file if no new file uploaded in edit mode
        fileUrl = formModal.data.file || "";
      }

      const data: CreatePPKPRequest = {
        id_pegawai: pegawaiId,
        tahun: parseInt(formData.tahun),
        kinerja: parseFloat(formData.kinerja),
        orientasi_pelayanan: parseFloat(formData.orientasiPelayanan),
        integritas: parseFloat(formData.integritas),
        komitmen: parseFloat(formData.komitmen),
        disiplin: parseFloat(formData.disiplin),
        kerjasama: parseFloat(formData.kerjasama),
        kepemimpinan: parseFloat(formData.kepemimpinan),
        file: fileUrl,
      };

      if (formModal.mode === "tambah") {
        await ppkpService.create(data);
        setSuccessModal({
          isOpen: true,
          title: "Data Berhasil Ditambahkan",
          message: "Data PPKP berhasil ditambahkan."
        });
      } else {
        const updateData: UpdatePPKPRequest = {
          tahun: data.tahun,
          kinerja: data.kinerja,
          orientasi_pelayanan: data.orientasi_pelayanan,
          integritas: data.integritas,
          komitmen: data.komitmen,
          disiplin: data.disiplin,
          kerjasama: data.kerjasama,
          kepemimpinan: data.kepemimpinan,
          file: fileUrl,
        };
        await ppkpService.update(formModal.data.id_ppkp, updateData);
        setSuccessModal({
          isOpen: true,
          title: "Data Berhasil Diperbarui",
          message: "Data PPKP berhasil diperbarui."
        });
      }

      setFormModal({ isOpen: false, mode: "tambah", data: null });
      setFormData({
        tahun: "",
        kinerja: "",
        orientasiPelayanan: "",
        integritas: "",
        komitmen: "",
        disiplin: "",
        kerjasama: "",
        kepemimpinan: "",
      });
      setSelectedFile(null);
      setTahunWarning(""); // Clear tahun warning after successful submit
      fetchPpkpData(); // Refresh data
    } catch (err: any) {
      // Don't log to console for handled errors (400 validation errors)
      if (!err.response || err.response.status !== 400) {
        console.error("Error saving PPKP:", err);
      }
      
      // Extract error message from backend response
      let errorMessage = "Failed to save PPKP data";
      if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      // Show error in warning modal instead of setting error state
      setWarningModal({
        isOpen: true,
        title: "Error",
        message: errorMessage
      });
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModal.id) return;
    
    try {
      await ppkpService.delete(deleteModal.id);
      setDeleteModal({ isOpen: false, id: null, itemName: "" });
      setSuccessModal({
        isOpen: true,
        title: "Data Berhasil Dihapus",
        message: "Data PPKP berhasil dihapus."
      });
      fetchPpkpData(); // Refresh data
    } catch (err: any) {
      // Don't log to console for handled errors (400 validation errors)
      if (!err.response || err.response.status !== 400) {
        console.error("Error deleting PPKP:", err);
      }
      
      // Extract error message from backend response
      let errorMessage = "Failed to delete PPKP data";
      if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      // Show error in warning modal instead of setting error state
      setWarningModal({
        isOpen: true,
        title: "Error",
        message: errorMessage
      });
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
      key: "tahun",
      label: "Tahun",
      minWidth: "min-w-[50px] max-w-[60px]",
      textAlign: 'center' as const,
      allowBreak: true,
      render: (item: any) => <span className="text-xs">{item.tahun || "-"}</span>,
    },
    {
      key: "kinerja",
      label: "Kinerja",
      minWidth: "min-w-[50px] max-w-[60px]",
      textAlign: 'center' as const,
      allowBreak: true,
      render: (item: any) => <span className="text-xs">{item.kinerja || "-"}</span>,
    },
    {
      key: "orientasiPelayanan",
      label: "Orientasi Pelayanan",
      minWidth: "min-w-[80px] max-w-[100px]",
      textAlign: 'center' as const,
      allowBreak: true,
      render: (item: any) => <span className="text-xs">{item.orientasi_pelayanan || "-"}</span>,
    },
    {
      key: "integritas",
      label: "Integritas",
      minWidth: "min-w-[60px] max-w-[70px]",
      textAlign: 'center' as const,
      allowBreak: true,
      render: (item: any) => <span className="text-xs">{item.integritas || "-"}</span>,
    },
    {
      key: "komitmen",
      label: "Komitmen",
      minWidth: "min-w-[60px] max-w-[70px]",
      textAlign: 'center' as const,
      allowBreak: true,
      render: (item: any) => <span className="text-xs">{item.komitmen || "-"}</span>,
    },
    {
      key: "disiplin",
      label: "Disiplin",
      minWidth: "min-w-[50px] max-w-[60px]",
      textAlign: 'center' as const,
      allowBreak: true,
      render: (item: any) => <span className="text-xs">{item.disiplin || "-"}</span>,
    },
    {
      key: "kerjasama",
      label: "Kerjasama",
      minWidth: "min-w-[60px] max-w-[70px]",
      textAlign: 'center' as const,
      allowBreak: true,
      render: (item: any) => <span className="text-xs">{item.kerjasama || "-"}</span>,
    },
    {
      key: "kepemimpinan",
      label: "Kepemimpinan",
      minWidth: "min-w-[70px] max-w-[90px]",
      textAlign: 'center' as const,
      allowBreak: true,
      render: (item: any) => <span className="text-xs">{item.kepemimpinan || "-"}</span>,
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
              onClick={() => handleDownload(item.id_ppkp)}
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
      minWidth: "min-w-[70px] max-w-[80px]",
      textAlign: 'center' as const,
      render: (item: any) => (
        <div className="flex justify-center gap-2">
          <button
            onClick={() => handleEdit(item.id_ppkp)}
            className="text-primary transition hover:text-primary/80"
            title="Edit"
          >
            <EditIcon />
          </button>
          <button
            onClick={() => handleDelete(item.id_ppkp)}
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
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center space-x-2 text-sm text-gray-600">
        <Link href="/admin/masterdata" className="hover:text-blue-600">
          Master Data
        </Link>
        <span>/</span>
        <Link href="/admin/masterdata/nilai-ppkp" className="hover:text-blue-600">
          Nilai PPKP
        </Link>
        <span>/</span>
        <span className="text-gray-900 font-medium">Riwayat PPKP</span>
      </div>

      {/* Header */}
      <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card">
        <div className="border-b border-stroke px-6 py-4 dark:border-dark-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Riwayat PPKP
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                {nama} - {nip}
              </p>
            </div>
            <Link
              href="/admin/masterdata/nilai-ppkp"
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
          columns={columns}
          data={ppkpData || []}
          searchPlaceholder="Search..."
          addButtonLabel="Tambah"
          onAddClick={() => setFormModal({ isOpen: true, mode: "tambah", data: null })}
          pageSize={10}
          enableResponsiveFont={true}
        />
      </div>

      {/* Form Modal */}
      <Modal
        isOpen={formModal.isOpen}
        onClose={() => {
          // Reset form saat ditutup
          setFormData({
            tahun: "",
            kinerja: "",
            orientasiPelayanan: "",
            integritas: "",
            komitmen: "",
            disiplin: "",
            kerjasama: "",
            kepemimpinan: "",
          });
          setSelectedFile(null);
          setTahunWarning(""); // Clear tahun warning
          setFormModal({ isOpen: false, mode: "tambah", data: null });
        }}
        title={formModal.mode === "tambah" ? "Tambah Riwayat PPKP" : "Edit Riwayat PPKP"}
        className="max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-2.5 block text-sm font-medium text-dark dark:text-white">
              Tahun <span className="text-meta-1">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                name="tahun"
                placeholder="Ketik tahun (contoh: 2024)"
                value={formData.tahun}
                onChange={handleChange}
                onFocus={() => setShowTahunSuggestions(true)}
                className="w-full rounded-lg border bg-transparent px-4 py-3 text-dark outline-none transition focus:border-primary dark:text-white dark:bg-dark-2 dark:border-dark-3"
                required
              />
              
              {/* Tahun Suggestions Dropdown */}
              {showTahunSuggestions && tahunSuggestions.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-stroke rounded-lg shadow-lg dark:bg-dark-2 dark:border-dark-3 max-h-60 overflow-y-auto">
                  {tahunSuggestions.map(tahun => (
                    <div
                      key={tahun}
                      onClick={() => handleTahunSelect(tahun)}
                      className="px-4 py-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-dark-3 transition-colors"
                    >
                      <div className="text-sm font-medium text-dark dark:text-white">{tahun}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {/* Tahun Warning Message */}
            {tahunWarning && (
              <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-xs text-yellow-800 dark:text-yellow-300">{tahunWarning}</p>
              </div>
            )}
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              * Ketik tahun apa saja. Tahun yang sudah ada tidak dapat dipilih.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <InputGroup
              type="number"
              label="Kinerja"
              placeholder="0"
              name="kinerja"
              handleChange={handleChange}
              value={formData.kinerja}
            />
            <InputGroup
              type="number"
              label="Orientasi Pelayanan"
              placeholder="0"
              name="orientasiPelayanan"
              handleChange={handleChange}
              value={formData.orientasiPelayanan}
            />
            <div className="col-span-2 text-xs text-gray-500 dark:text-gray-400">
              * Nilai harus antara 0-100
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <InputGroup
              type="number"
              label="Integritas"
              placeholder="0"
              name="integritas"
              handleChange={handleChange}
              value={formData.integritas}
            />
            <InputGroup
              type="number"
              label="Komitmen"
              placeholder="0"
              name="komitmen"
              handleChange={handleChange}
              value={formData.komitmen}
            />
            <div className="col-span-2 text-xs text-gray-500 dark:text-gray-400">
              * Nilai harus antara 0-100
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <InputGroup
              type="number"
              label="Disiplin"
              placeholder="0"
              name="disiplin"
              handleChange={handleChange}
              value={formData.disiplin}
            />
            <InputGroup
              type="number"
              label="Kerjasama"
              placeholder="0"
              name="kerjasama"
              handleChange={handleChange}
              value={formData.kerjasama}
            />
            <div className="col-span-2 text-xs text-gray-500 dark:text-gray-400">
              * Nilai harus antara 0-100
            </div>
          </div>
          <InputGroup
            type="number"
            label="Kepemimpinan"
            placeholder="0"
            name="kepemimpinan"
            handleChange={handleChange}
            value={formData.kepemimpinan}
          />
          <div className="text-xs text-gray-500 dark:text-gray-400">
            * Nilai harus antara 0-100
          </div>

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
        title="Hapus Riwayat PPKP"
      >
        <div className="space-y-4">
          <p className="text-dark-6 dark:text-dark-6">
            Apakah Anda yakin ingin menghapus riwayat PPKP tahun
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

      {/* Warning Modal */}
      {warningModal.isOpen && createPortal(
        <div 
          className="fixed inset-0"
          style={{ zIndex: 99999, isolation: "isolate" }}
        >
          <div
            className="absolute inset-0 bg-black bg-opacity-60 backdrop-blur-sm"
            onClick={() => setWarningModal({ isOpen: false, title: "", message: "" })}
            style={{ pointerEvents: "auto" }}
          />
          
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4 shadow-2xl pointer-events-auto">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900 rounded-full flex items-center justify-center mr-4">
                  <svg className="w-6 h-6 text-yellow-600 dark:text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-4.964 0h.015" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{warningModal.title}</h3>
                </div>
              </div>
              
              <div className="mb-6">
                <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                  <p className="text-sm text-yellow-800 dark:text-yellow-300">{warningModal.message}</p>
                </div>
              </div>
              
              <div className="flex justify-end">
                <button
                  onClick={() => setWarningModal({ isOpen: false, title: "", message: "" })}
                  className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors"
                >
                  OK
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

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

export default function RiwayatPPKPPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <RiwayatPPKPContent />
    </Suspense>
  );
}
