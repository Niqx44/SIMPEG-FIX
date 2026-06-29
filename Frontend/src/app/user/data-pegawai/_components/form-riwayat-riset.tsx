"use client";

import InputGroup from "@/components/FormElements/InputGroup";
import { FileUpload } from "@/components/FormElements/FileUpload";
import { Modal } from "@/components/Modal";
import { useState, useEffect } from "react";

type FormRiwayatRisetProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: any) => void;
  initialData?: any;
  mode: "tambah" | "edit";
};

export function FormRiwayatRiset({
  isOpen,
  onClose,
  onConfirm,
  initialData,
  mode,
}: FormRiwayatRisetProps) {
  const [formData, setFormData] = useState({
    publikasi: "",
    tingkat: "",
    jenis: "",
    instansi: "",
    sumber_dana: "",
    ket: "",
    tgl_awal: "",
    tgl_akhir: "",
    file: "",
    catatan: "",
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (mode === "edit" && initialData) {
      setFormData({
        publikasi: initialData.publikasi || "",
        tingkat: initialData.tingkat || "",
        jenis: initialData.jenis || "",
        instansi: initialData.instansi || "",
        sumber_dana: initialData.sumber_dana || "",
        ket: initialData.ket || "",
        tgl_awal: initialData.tgl_awal || "",
        tgl_akhir: initialData.tgl_akhir || "",
        file: initialData.file || "",
        catatan: initialData.catatan || "",
      });
      setSelectedFile(null); // Reset selected file when editing
    } else {
      setFormData({
        publikasi: "",
        tingkat: "",
        jenis: "",
        instansi: "",
        sumber_dana: "",
        ket: "",
        tgl_awal: "",
        tgl_akhir: "",
        file: "",
        catatan: "",
      });
      setSelectedFile(null); // Reset selected file when adding new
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
    setSelectedFile(file);
    setFormData((prev) => ({ ...prev, file: fileName }));
    if (errors.file) {
      setErrors((prev) => ({ ...prev, file: "" }));
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.publikasi) {
      newErrors.publikasi = "Publikasi wajib diisi";
    }
    
    if (!formData.tingkat) {
      newErrors.tingkat = "Tingkat wajib diisi";
    }
    
    if (!formData.tgl_awal) {
      newErrors.tgl_awal = "Tanggal awal wajib diisi";
    }
    
    if (!formData.tgl_akhir) {
      newErrors.tgl_akhir = "Tanggal akhir wajib diisi";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      // Include file in the data
      const submitData = {
        ...formData,
        file: selectedFile || formData.file, // Use selected file if available, otherwise use existing file name
      };
      
      onConfirm(submitData);
    }
  };

  if (!isOpen) {
    return null;
  }
  
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === "tambah" ? "Tambah Riwayat Riset" : "Edit Riwayat Riset"}
      className="max-w-2xl max-h-[90vh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <InputGroup
          type="text"
          label="Publikasi"
          placeholder="Masukkan Nama Publikasi"
          name="publikasi"
          handleChange={handleChange}
          value={formData.publikasi}
          required
          className={errors.publikasi ? "[&_input]:border-red" : ""}
        />
        {errors.publikasi && <p className="text-sm text-red -mt-3">{errors.publikasi}</p>}

        <div className="space-y-3">
          <label className="block text-body-sm font-medium text-dark dark:text-white">
            Tingkat <span className="text-red">*</span>
          </label>
          <select
            name="tingkat"
            value={formData.tingkat}
            onChange={handleChange}
            className={`w-full rounded-lg border border-stroke bg-transparent px-5.5 py-3 outline-none transition focus:border-primary active:border-primary dark:border-dark-3 dark:bg-dark-2 dark:focus:border-primary ${errors.tingkat ? "border-red" : ""}`}
            required
          >
            <option value="">Pilih Tingkat</option>
            <option value="Lokal">Lokal</option>
            <option value="Nasional">Nasional</option>
            <option value="Internasional">Internasional</option>
          </select>
          {errors.tingkat && <p className="text-sm text-red -mt-3">{errors.tingkat}</p>}
        </div>

        <div className="space-y-3">
          <label className="block text-body-sm font-medium text-dark dark:text-white">
            Jenis
          </label>
          <select
            name="jenis"
            value={formData.jenis}
            onChange={handleChange}
            className="w-full rounded-lg border border-stroke bg-transparent px-5.5 py-3 outline-none transition focus:border-primary active:border-primary dark:border-dark-3 dark:bg-dark-2 dark:focus:border-primary"
          >
            <option value="">Pilih Jenis</option>
            <option value="Jurnal">Jurnal</option>
            <option value="Buku">Buku</option>
            <option value="Prosiding">Prosiding</option>
            <option value="Penelitian">Penelitian</option>
          </select>
        </div>

        <InputGroup
          type="text"
          label="Instansi"
          placeholder="Masukkan Instansi"
          name="instansi"
          handleChange={handleChange}
          value={formData.instansi}
        />

        <InputGroup
          type="text"
          label="Sumber Dana"
          placeholder="Masukkan Sumber Dana"
          name="sumber_dana"
          handleChange={handleChange}
          value={formData.sumber_dana}
        />

        <div className="space-y-3">
          <label className="block text-body-sm font-medium text-dark dark:text-white">
            Keterangan
          </label>
          <textarea
            name="ket"
            value={formData.ket}
            onChange={handleChange}
            placeholder="Masukkan Keterangan"
            className="w-full rounded-lg border border-stroke bg-transparent px-5.5 py-3 outline-none transition focus:border-primary active:border-primary dark:border-dark-3 dark:bg-dark-2 dark:focus:border-primary resize-none mt-3"
            rows={3}
          />
        </div>

        <InputGroup
          type="date"
          label="Tanggal Awal"
          placeholder=""
          name="tgl_awal"
          handleChange={handleChange}
          value={formData.tgl_awal}
          required
          className={errors.tgl_awal ? "[&_input]:border-red" : ""}
        />
        {errors.tgl_awal && <p className="text-sm text-red -mt-3">{errors.tgl_awal}</p>}

        <InputGroup
          type="date"
          label="Tanggal Akhir"
          placeholder=""
          name="tgl_akhir"
          handleChange={handleChange}
          value={formData.tgl_akhir}
          required
          className={errors.tgl_akhir ? "[&_input]:border-red" : ""}
        />
        {errors.tgl_akhir && <p className="text-sm text-red -mt-3">{errors.tgl_akhir}</p>}

        <FileUpload
          label="File Dokumen"
          name="file"
          value={formData.file}
          onChange={handleFileChange}
          accept=".pdf,.jpg,.jpeg,.png"
        />

        <div>
          <label className="mb-3 block text-body-sm font-medium text-dark dark:text-white">
            Catatan
          </label>
          <textarea
            name="catatan"
            value={formData.catatan}
            onChange={handleChange}
            placeholder="Masukkan catatan (opsional)"
            rows={3}
            className="w-full rounded-lg border border-stroke bg-transparent px-5.5 py-3 outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:focus:border-primary"
          />
        </div>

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
