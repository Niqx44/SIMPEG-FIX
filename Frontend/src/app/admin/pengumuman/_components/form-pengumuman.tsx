"use client";

import InputGroup from "@/components/FormElements/InputGroup";
import { FileUpload } from "@/components/FormElements/FileUpload";
import { Modal } from "@/components/Modal";
import { useState, useEffect } from "react";

type FormPengumumanProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: any) => void;
  initialData?: any;
  mode: "tambah" | "edit";
  selectedFile?: File | null;
  setSelectedFile?: (file: File | null) => void;
};

export function FormPengumuman({
  isOpen,
  onClose,
  onConfirm,
  initialData,
  mode,
  selectedFile,
  setSelectedFile,
}: FormPengumumanProps) {
  const [formData, setFormData] = useState({
    judul: "",
    isi: "",
    kategori: "",
    tanggal: "",
    penting: false,
    is_show: false, // Changed to false - unchecked by default
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (mode === "edit" && initialData) {
      setFormData({
        judul: initialData.judul || "",
        isi: initialData.isi || "",
        kategori: initialData.kategori || "",
        tanggal: initialData.tanggal || "",
        penting: initialData.penting || false,
        is_show: initialData.is_show !== undefined ? initialData.is_show : true,
      });
    } else {
      setFormData({
        judul: "",
        isi: "",
        kategori: "",
        tanggal: "",
        penting: false,
        is_show: false, // Changed to false - unchecked by default
      });
    }
    setErrors({});
  }, [isOpen, mode, initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleFileChange = (file: File | null, fileName: string) => {
    if (setSelectedFile) {
      setSelectedFile(file);
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.judul) newErrors.judul = "Judul wajib diisi";
    if (!formData.isi) newErrors.isi = "Konten wajib diisi";
    if (!formData.kategori) newErrors.kategori = "Kategori wajib diisi";
    if (!formData.tanggal) newErrors.tanggal = "Tanggal pengumuman wajib diisi";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      // Ensure is_show is always boolean, never null
      const submitData = {
        ...formData,
        is_show: Boolean(formData.is_show), // More explicit boolean conversion
      };
      onConfirm(submitData);
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === "tambah" ? "Tambah Pengumuman" : "Edit Pengumuman"}
      className="max-w-2xl max-h-[90vh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <InputGroup
          type="text"
          label="Judul"
          placeholder="Masukkan judul pengumuman"
          name="judul"
          handleChange={handleChange}
          value={formData.judul}
          required
          className={errors.judul ? "[&_input]:border-red" : ""}
        />
        {errors.judul && <p className="text-sm text-red -mt-3">{errors.judul}</p>}

        <div>
          <label className="mb-3 block text-body-sm font-medium text-dark dark:text-white">
            Konten Pengumuman
          </label>
          <textarea
            name="isi"
            value={formData.isi}
            onChange={handleChange}
            placeholder="Masukkan konten/deskripsi pengumuman lengkap"
            rows={4}
            className={`w-full rounded-lg border border-stroke bg-transparent px-5.5 py-3 outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:focus:border-primary ${
              errors.isi ? "border-red" : ""
            }`}
          />
          {errors.isi && <p className="text-sm text-red mt-1">{errors.isi}</p>}
        </div>

        <div>
          <label className="mb-3 block text-body-sm font-medium text-dark dark:text-white">
            Kategori
          </label>
          <select
            name="kategori"
            value={formData.kategori}
            onChange={handleChange}
            className={`w-full rounded-lg border border-stroke bg-transparent px-5.5 py-3 outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:focus:border-primary ${
              errors.kategori ? "border-red" : ""
            }`}
          >
            <option value="">Pilih Kategori</option>
            <option value="Kenaikan Pangkat">Kenaikan Pangkat</option>
            <option value="Sistem">Sistem</option>
            <option value="Umum">Umum</option>
            <option value="Pelatihan">Pelatihan</option>
            <option value="Libur">Libur</option>
          </select>
          {errors.kategori && <p className="text-sm text-red mt-1">{errors.kategori}</p>}
        </div>

        <InputGroup
          type="date"
          label="Tanggal Pengumuman"
          placeholder=""
          name="tanggal"
          handleChange={handleChange}
          value={formData.tanggal}
          required
          className={errors.tanggal ? "[&_input]:border-red" : ""}
        />
        {errors.tanggal && <p className="text-sm text-red -mt-3">{errors.tanggal}</p>}

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Penting
          </label>
          <div className="flex items-center">
            <input
              type="checkbox"
              checked={formData.penting}
              onChange={(e) => setFormData(prev => ({ ...prev, penting: e.target.checked }))}
              className="w-4 h-4 rounded border border-stroke text-primary focus:ring-primary dark:border-dark-3 dark:bg-dark-2"
            />
            <span className="ml-2 text-sm text-dark dark:text-gray-300">
              Tandai sebagai pengumuman penting
            </span>
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Tampilkan Pengumuman
          </label>
          <div className="flex items-center">
            <input
              type="checkbox"
              name="is_show"
              checked={formData.is_show}
              onChange={(e) => setFormData(prev => ({ ...prev, is_show: e.target.checked }))}
              className="w-4 h-4 rounded border border-stroke text-primary focus:ring-primary dark:border-dark-3 dark:bg-dark-2"
            />
            <span className="ml-2 text-sm text-dark dark:text-gray-300">
              Tampilkan pengumuman ini
            </span>
          </div>
        </div>

        <FileUpload
          label="File"
          name="file"
          value={mode === "edit" ? initialData?.file : ""}
          onChange={handleFileChange}
          accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
        />

        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-stroke bg-white px-4 py-2 text-sm font-medium text-dark transition hover:bg-gray-50 dark:border-dark-3 dark:bg-dark-2 dark:text-white dark:hover:bg-dark-3"
          >
            Batal
          </button>
          <button
            type="submit"
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-opacity-90"
          >
            {mode === "tambah" ? "Tambah" : "Simpan"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
