"use client";

import InputGroup from "@/components/FormElements/InputGroup";
import { FileUpload } from "@/components/FormElements/FileUpload";
import { Modal } from "@/components/Modal";
import { useState, useEffect } from "react";

type FormRiwayatDiklatProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: any) => void;
  initialData?: any;
  mode: "tambah" | "edit";
  pegawaiId?: number;
};

export function FormRiwayatDiklat({
  isOpen,
  onClose,
  onConfirm,
  initialData,
  mode,
  pegawaiId,
}: FormRiwayatDiklatProps) {
  const [formData, setFormData] = useState({
    jenis_diklat: "",
    diklat: "",
    tgl_awal: "",
    tgl_akhir: "",
    penyelenggara: "",
    no_sk: "",
    lokasi: "",
    ket: "",
    file: "",
    catatan: "",
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (mode === "edit" && initialData) {
      setFormData({
        jenis_diklat: initialData.jenis_diklat || "",
        diklat: initialData.diklat || "",
        tgl_awal: initialData.tgl_awal || "",
        tgl_akhir: initialData.tgl_akhir || "",
        penyelenggara: initialData.penyelenggara || "",
        no_sk: initialData.no_sk || "",
        lokasi: initialData.lokasi || "",
        ket: initialData.ket || "",
        file: initialData.file || "",
        catatan: initialData.catatan || "",
      });
      setSelectedFile(null);
    } else {
      setFormData({
        jenis_diklat: "",
        diklat: "",
        tgl_awal: "",
        tgl_akhir: "",
        penyelenggara: "",
        no_sk: "",
        lokasi: "",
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

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.jenis_diklat) newErrors.jenis_diklat = "Jenis Diklat wajib diisi";
    if (!formData.diklat) newErrors.diklat = "Diklat wajib diisi";
    if (!formData.tgl_awal) newErrors.tgl_awal = "Tanggal Awal wajib diisi";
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
      title={mode === "tambah" ? "Tambah Riwayat Diklat" : "Edit Riwayat Diklat"}
      className="max-w-2xl max-h-[90vh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-3 block text-body-sm font-medium text-dark dark:text-white">
            Jenis Diklat <span className="text-red">*</span>
          </label>
          <select
            name="jenis_diklat"
            value={formData.jenis_diklat}
            onChange={(e) => handleSelectChange("jenis_diklat", e.target.value)}
            className={`w-full rounded-lg border border-stroke bg-transparent px-5.5 py-3 outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:focus:border-primary ${
              errors.jenis_diklat ? "border-red" : ""
            }`}
          >
            <option value="">Pilih Jenis Diklat</option>
            <option value="Diklat Prajabatan">Diklat Prajabatan</option>
            <option value="Diklat Kepemimpinan">Diklat Kepemimpinan</option>
            <option value="Diklat Teknis">Diklat Teknis</option>
            <option value="Diklat Fungsional">Diklat Fungsional</option>
          </select>
          {errors.jenis_diklat && <p className="text-sm text-red -mt-3">{errors.jenis_diklat}</p>}
        </div>

        <InputGroup
          type="text"
          label="Diklat"
          placeholder="Masukkan Nama Diklat"
          name="diklat"
          handleChange={handleChange}
          value={formData.diklat}
          required
          className={errors.diklat ? "[&_input]:border-red" : ""}
        />
        {errors.diklat && <p className="text-sm text-red -mt-3">{errors.diklat}</p>}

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
        />

        <InputGroup
          type="text"
          label="Penyelenggara"
          placeholder="Masukkan Penyelenggara"
          name="penyelenggara"
          handleChange={handleChange}
          value={formData.penyelenggara}
        />

        <InputGroup
          type="text"
          label="No. SK"
          placeholder="Masukkan No. SK"
          name="no_sk"
          handleChange={handleChange}
          value={formData.no_sk}
        />

        <InputGroup
          type="text"
          label="Lokasi"
          placeholder="Masukkan Lokasi"
          name="lokasi"
          handleChange={handleChange}
          value={formData.lokasi}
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
