"use client";

import InputGroup from "@/components/FormElements/InputGroup";
import { FileUpload } from "@/components/FormElements/FileUpload";
import { Modal } from "@/components/Modal";
import { useState, useEffect } from "react";

type FormRiwayatPendidikanProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: any) => void;
  initialData?: any;
  mode: "tambah" | "edit";
};

export function FormRiwayatPendidikan({
  isOpen,
  onClose,
  onConfirm,
  initialData,
  mode,
}: FormRiwayatPendidikanProps) {
  const [formData, setFormData] = useState({
    jenjang: "",
    lembaga: "",
    prodi: "",
    tgl_lulus: "",
    no_ijazah: "",
    ijazah_cpns: "",
    ijazah_terakhir: "",
    file: "",
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (mode === "edit" && initialData) {
      setFormData({
        jenjang: initialData.jenjang || "",
        lembaga: initialData.lembaga || "",
        prodi: initialData.prodi || "",
        tgl_lulus: initialData.tgl_lulus || "",
        no_ijazah: initialData.no_ijazah || "",
        ijazah_cpns: initialData.ijazah_cpns || "",
        ijazah_terakhir: initialData.ijazah_terakhir || "",
        file: initialData.file || "",
      });
      setSelectedFile(null); // Reset selected file when editing
    } else {
      setFormData({
        jenjang: "",
        lembaga: "",
        prodi: "",
        tgl_lulus: "",
        no_ijazah: "",
        ijazah_cpns: "",
        ijazah_terakhir: "",
        file: "",
      });
      setSelectedFile(null); // Reset selected file when adding new
    }
    setErrors({});
  }, [isOpen, mode, initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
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

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.jenjang) newErrors.jenjang = "Jenjang wajib diisi";
    if (!formData.lembaga) newErrors.lembaga = "Lembaga wajib diisi";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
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

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === "tambah" ? "Tambah Riwayat Pendidikan" : "Edit Riwayat Pendidikan"}
      className="max-w-2xl max-h-[90vh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-dark dark:text-white">
            Jenjang <span className="text-red">*</span>
          </label>
          <select
            name="jenjang"
            value={formData.jenjang}
            onChange={handleSelectChange}
            className={`w-full rounded-lg border border-stroke bg-white px-4 py-3 outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:text-white ${errors.jenjang ? "border-red" : ""}`}
          >
            <option value="">Pilih Jenjang</option>
            <option value="SD">SD</option>
            <option value="SMP">SMP</option>
            <option value="SMA">SMA</option>
            <option value="D3">D3</option>
            <option value="S1">S1</option>
            <option value="S2">S2</option>
            <option value="S3">S3</option>
          </select>
          {errors.jenjang && <p className="text-sm text-red -mt-1">{errors.jenjang}</p>}
        </div>

        <InputGroup
          type="text"
          label="Lembaga"
          placeholder="Masukkan Nama Lembaga"
          name="lembaga"
          handleChange={handleChange}
          value={formData.lembaga}
          required
          className={errors.lembaga ? "[&_input]:border-red" : ""}
        />
        {errors.lembaga && <p className="text-sm text-red -mt-3">{errors.lembaga}</p>}

        <InputGroup
          type="text"
          label="Prodi"
          placeholder="Masukkan Program Studi"
          name="prodi"
          handleChange={handleChange}
          value={formData.prodi}
        />

        <InputGroup
          type="date"
          label="Tanggal Lulus"
          placeholder=""
          name="tgl_lulus"
          handleChange={handleChange}
          value={formData.tgl_lulus}
        />

        <InputGroup
          type="text"
          label="No Ijazah"
          placeholder="Masukkan No Ijazah"
          name="no_ijazah"
          handleChange={handleChange}
          value={formData.no_ijazah}
        />

        <div>
          <label className="mb-3 block text-body-sm font-medium text-dark dark:text-white">
            Ijazah CPNS
          </label>
          <select
            name="ijazah_cpns"
            value={formData.ijazah_cpns}
            onChange={handleSelectChange}
            className="w-full rounded-lg border border-stroke bg-transparent px-5.5 py-3 outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:focus:border-primary"
          >
            <option value="">Pilih Status</option>
            <option value="Ya">Ya</option>
            <option value="Tidak">Tidak</option>
          </select>
        </div>

        <div>
          <label className="mb-3 block text-body-sm font-medium text-dark dark:text-white">
            Ijazah Terakhir
          </label>
          <select
            name="ijazah_terakhir"
            value={formData.ijazah_terakhir}
            onChange={handleSelectChange}
            className="w-full rounded-lg border border-stroke bg-transparent px-5.5 py-3 outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:focus:border-primary"
          >
            <option value="">Pilih Status</option>
            <option value="Ya">Ya</option>
            <option value="Tidak">Tidak</option>
          </select>
        </div>

        <FileUpload
          label="File Dokumen"
          name="file"
          value={formData.file}
          onChange={handleFileChange}
          accept=".pdf,.jpg,.jpeg,.png"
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
