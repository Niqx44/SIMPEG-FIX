"use client";

import { FileUpload } from "@/components/FormElements/FileUpload";
import { Modal } from "@/components/Modal";
import { useState, useEffect } from "react";
import { type JenisArsip } from "@/services/userArsipDigitalService";

type FormArsipDigitalProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: any) => void;
  initialData?: any;
  mode: "tambah" | "edit";
  pegawaiId?: number;
  jenisArsipOptions?: JenisArsip[];
};

export function FormArsipDigital({
  isOpen,
  onClose,
  onConfirm,
  initialData,
  mode,
  pegawaiId = 0,
  jenisArsipOptions = [],
}: FormArsipDigitalProps) {
  const [formData, setFormData] = useState({
    id_jenis_arsip: "",
    file: "",
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (mode === "edit" && initialData) {
      setFormData({
        id_jenis_arsip: initialData.id_jenis_arsip?.toString() || "",
        file: initialData.file || "",
      });
      setSelectedFile(null); // Reset selected file when editing
    } else {
      setFormData({
        id_jenis_arsip: "",
        file: "",
      });
      setSelectedFile(null); // Reset selected file when adding new
    }
    setErrors({});
  }, [isOpen, mode, initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleFileChange = (file: File | null, fileName: string) => {
    setSelectedFile(file);
    if (file) {
      setFormData((prev) => ({ ...prev, file: fileName }));
    }
    if (errors.file) {
      setErrors((prev) => ({ ...prev, file: "" }));
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    const idJenisArsipNum = parseInt(formData.id_jenis_arsip);
    if (!formData.id_jenis_arsip || isNaN(idJenisArsipNum) || idJenisArsipNum === 0) {
      newErrors.id_jenis_arsip = "Jenis Arsip wajib diisi";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      // Convert id_jenis_arsip to number before sending
      const submitData = {
        ...formData,
        id_jenis_arsip: parseInt(formData.id_jenis_arsip) || 0,
      };
      console.log('Form submit data:', submitData);
      onConfirm({
        ...submitData,
        file: selectedFile || formData.file, // Use selected file if available, otherwise use existing file name
      });
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === "tambah" ? "Tambah Arsip Digital" : "Edit Arsip Digital"}
      className="max-w-2xl max-h-[90vh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-3 block text-body-sm font-medium text-dark dark:text-white">
            Jenis Arsip <span className="text-red">*</span>
          </label>
          <select
            name="id_jenis_arsip"
            value={formData.id_jenis_arsip}
            onChange={(e) => handleSelectChange("id_jenis_arsip", e.target.value)}
            className={`w-full rounded-lg border border-stroke bg-transparent px-5.5 py-3 outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:focus:border-primary ${
              errors.id_jenis_arsip ? "border-red" : ""
            }`}
          >
            <option value="">Pilih Jenis Arsip</option>
            {jenisArsipOptions.map((item) => (
              <option key={item.id} value={item.id}>
                {item.nama}
              </option>
            ))}
          </select>
          {errors.id_jenis_arsip && <p className="text-sm text-red -mt-3">{errors.id_jenis_arsip}</p>}
        </div>

        <FileUpload
          label="File"
          name="file"
          value={formData.file}
          onChange={handleFileChange}
          accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.gif"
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
