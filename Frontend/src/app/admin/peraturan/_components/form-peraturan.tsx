"use client";

import InputGroup from "@/components/FormElements/InputGroup";
import { FileUpload } from "@/components/FormElements/FileUpload";
import { Modal } from "@/components/Modal";
import { useState, useEffect } from "react";

type FormPeraturanProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: any) => void;
  initialData?: any;
  mode: "tambah" | "edit";
  selectedFile?: File | null;
  setSelectedFile?: (file: File | null) => void;
};

export function FormPeraturan({
  isOpen,
  onClose,
  onConfirm,
  initialData,
  mode,
  selectedFile,
  setSelectedFile,
}: FormPeraturanProps) {
  const [formData, setFormData] = useState({
    judul: "",
    peraturan: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (mode === "edit" && initialData) {
      setFormData({
        judul: initialData.judul || "",
        peraturan: initialData.peraturan || "",
      });
    } else {
      setFormData({
        judul: "",
        peraturan: "",
      });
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
    if (setSelectedFile) {
      setSelectedFile(file);
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.judul) newErrors.judul = "Judul wajib diisi";
    if (!formData.peraturan) newErrors.peraturan = "Peraturan wajib diisi";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onConfirm(formData);
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === "tambah" ? "Tambah Peraturan" : "Edit Peraturan"}
      className="max-w-2xl max-h-[90vh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <InputGroup
          type="text"
          label="Judul"
          placeholder="Masukkan judul peraturan"
          name="judul"
          handleChange={handleChange}
          value={formData.judul}
          required
          className={errors.judul ? "[&_input]:border-red" : ""}
        />
        {errors.judul && <p className="text-sm text-red -mt-3">{errors.judul}</p>}

        <InputGroup
          type="text"
          label="Peraturan"
          placeholder="Masukkan nama peraturan"
          name="peraturan"
          handleChange={handleChange}
          value={formData.peraturan}
          required
          className={errors.peraturan ? "[&_input]:border-red" : ""}
        />
        {errors.peraturan && <p className="text-sm text-red -mt-3">{errors.peraturan}</p>}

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
