"use client";

import InputGroup from "@/components/FormElements/InputGroup";
import { FileUpload } from "@/components/FormElements/FileUpload";
import { Modal } from "@/components/Modal";
import { useState, useEffect } from "react";
import { riwayatPenghargaanService } from "@/services/riwayatPenghargaanService";

type FormRiwayatPenghargaanProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: any) => void;
  initialData?: any;
  mode: "tambah" | "edit";
  pegawaiId?: number;
};

export function FormRiwayatPenghargaan({
  isOpen,
  onClose,
  onConfirm,
  initialData,
  mode,
  pegawaiId,
}: FormRiwayatPenghargaanProps) {
  const [formData, setFormData] = useState({
    penghargaan: "",
    tingkat: "",
    penyelenggara: "",
    tgl: "",
    no_penghargaan: "",
    ket: "",
    file: "",
    catatan: "",
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (mode === "edit" && initialData) {
      setFormData({
        penghargaan: initialData.penghargaan || "",
        tingkat: initialData.tingkat || "",
        penyelenggara: initialData.penyelenggara || "",
        tgl: initialData.tgl || "",
        no_penghargaan: initialData.no_penghargaan || "",
        ket: initialData.ket || "",
        file: initialData.file || "",
        catatan: initialData.catatan || "",
      });
      setSelectedFile(null);
    } else {
      setFormData({
        penghargaan: "",
        tingkat: "",
        penyelenggara: "",
        tgl: "",
        no_penghargaan: "",
        ket: "",
        file: "",
        catatan: "",
      });
      setSelectedFile(null);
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

  const validate = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.penghargaan) {
      newErrors.penghargaan = "Penghargaan wajib diisi";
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
      title={mode === "tambah" ? "Tambah Riwayat Penghargaan" : "Edit Riwayat Penghargaan"}
      className="max-w-2xl max-h-[90vh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <InputGroup
          type="text"
          label="Penghargaan"
          placeholder="Masukkan Nama Penghargaan"
          name="penghargaan"
          handleChange={handleChange}
          value={formData.penghargaan}
          required
          className={errors.penghargaan ? "[&_input]:border-red" : ""}
        />
        {errors.penghargaan && <p className="text-sm text-red -mt-3">{errors.penghargaan}</p>}

        <div>
          <label className="mb-3 block text-body-sm font-medium text-dark dark:text-white">
            Tingkat
          </label>
          <select
            name="tingkat"
            value={formData.tingkat}
            onChange={(e) => {
              setFormData((prev) => ({ ...prev, tingkat: e.target.value }));
              if (errors.tingkat) setErrors((prev) => ({ ...prev, tingkat: "" }));
            }}
            className={`w-full rounded-lg border border-stroke bg-transparent px-5.5 py-3 outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:focus:border-primary ${
              errors.tingkat ? "border-red" : ""
            }`}
          >
            <option value="">Pilih Tingkat</option>
            <option value="Lokal">Lokal</option>
            <option value="Nasional">Nasional</option>
            <option value="Internasional">Internasional</option>
          </select>
          {errors.tingkat && <p className="text-sm text-red mt-1">{errors.tingkat}</p>}
        </div>

        <InputGroup
          type="text"
          label="Penyelenggara"
          placeholder="Masukkan Penyelenggara"
          name="penyelenggara"
          handleChange={handleChange}
          value={formData.penyelenggara}
        />

        <InputGroup
          type="date"
          label="Tanggal"
          placeholder=""
          name="tgl"
          handleChange={handleChange}
          value={formData.tgl}
        />

        <InputGroup
          type="text"
          label="No. Penghargaan"
          placeholder="Masukkan Nomor Penghargaan"
          name="no_penghargaan"
          handleChange={handleChange}
          value={formData.no_penghargaan}
        />

        <div>
          <label className="mb-3 block text-body-sm font-medium text-dark dark:text-white">
            Keterangan
          </label>
          <textarea
            name="ket"
            value={formData.ket}
            onChange={handleChange}
            placeholder="Masukkan keterangan (opsional)"
            rows={3}
            className="w-full rounded-lg border border-stroke bg-transparent px-5.5 py-3 outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:focus:border-primary"
          />
        </div>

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
