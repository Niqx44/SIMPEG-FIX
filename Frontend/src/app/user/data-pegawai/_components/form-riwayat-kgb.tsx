"use client";

import InputGroup from "@/components/FormElements/InputGroup";
import { FileUpload } from "@/components/FormElements/FileUpload";
import { useState, useEffect } from "react";
import { userRiwayatKgbService } from "@/services/userRiwayatKgbService";

type FormRiwayatKgbProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: any) => void;
  initialData?: any;
  mode: "tambah" | "edit";
};

export function FormRiwayatKgb({
  isOpen,
  onClose,
  onConfirm,
  initialData,
  mode,
}: FormRiwayatKgbProps) {
  const [formData, setFormData] = useState({
    tgl_kgb: "",
    masa_kerja_value: "",
    masa_kerja_unit: "tahun",
    file: "",
    catatan: "",
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (mode === "edit" && initialData) {
      // Parse existing masa_kerja value if available
      let masaKerjaValue = "";
      let masaKerjaUnit = "tahun";
      
      if (initialData.masa_kerja) {
        // Try to parse "X tahun/minggu/bulan/hari" format
        const match = initialData.masa_kerja.match(/^(\d+)\s+(tahun|minggu|bulan|hari)$/);
        if (match) {
          masaKerjaValue = match[1];
          masaKerjaUnit = match[2];
        } else {
          // Fallback: just use the raw value
          masaKerjaValue = initialData.masa_kerja;
        }
      }

      // Convert SQL Null objects to plain strings
      const convertedData = {
        tgl_kgb: typeof initialData.tgl_kgb === 'object' && initialData.tgl_kgb !== null ? 
          (initialData.tgl_kgb as any).String || "" : initialData.tgl_kgb || "",
        masa_kerja_value: masaKerjaValue,
        masa_kerja_unit: masaKerjaUnit,
        file: typeof initialData.file === 'object' && initialData.file !== null ? 
          (initialData.file as any).String || "" : initialData.file || "",
        catatan: typeof initialData.catatan === 'object' && initialData.catatan !== null ? 
          (initialData.catatan as any).String || "" : initialData.catatan || "",
      };
      
      setFormData(convertedData);
      setSelectedFile(null); // Reset selected file when editing
    } else {
      setFormData({
        tgl_kgb: "",
        masa_kerja_value: "",
        masa_kerja_unit: "tahun",
        file: "",
        catatan: "",
      });
      setSelectedFile(null); // Reset selected file when adding new
    }
    setErrors({});
  }, [isOpen, mode, initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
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
    if (!formData.tgl_kgb) newErrors.tgl_kgb = "Tanggal KGB wajib diisi";
    if (!formData.masa_kerja_value) newErrors.masa_kerja_value = "Nilai masa kerja wajib diisi";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      // Prepare data according to backend interface
      const requestData = {
        tgl_kgb: formData.tgl_kgb,
        masa_kerja: `${formData.masa_kerja_value} ${formData.masa_kerja_unit}`,
        file: selectedFile || formData.file, // Use selected file if available, otherwise use existing file name
        catatan: formData.catatan,
      };
      
      onConfirm(requestData);
    }
  };

  const handleCancel = () => {
    setFormData({
      tgl_kgb: "",
      masa_kerja_value: "",
      masa_kerja_unit: "tahun",
      file: "",
      catatan: "",
    });
    setSelectedFile(null);
    setErrors({});
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
          <InputGroup
            type="date"
            label="Tanggal KGB"
            placeholder=""
            name="tgl_kgb"
            handleChange={handleChange}
            value={formData.tgl_kgb}
            required
            className={errors.tgl_kgb ? "[&_input]:border-red-500" : ""}
          />
          {errors.tgl_kgb && <p className="text-sm text-red-500 -mt-3">{errors.tgl_kgb}</p>}

        <div className="space-y-2">
          <label className="block text-sm font-medium text-dark dark:text-white">
            Masa Kerja <span className="text-red-500">*</span>
          </label>
          <div className="flex gap-2">
            <div className="flex-1">
              <input
                type="number"
                name="masa_kerja_value"
                value={formData.masa_kerja_value}
                onChange={handleChange}
                placeholder="Masukkan angka"
                className={`w-full rounded-lg border-[1.5px] border-stroke bg-transparent px-5.5 py-3 text-dark outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:text-white dark:focus:border-primary ${
                  errors.masa_kerja_value ? "border-red-500" : ""
                }`}
                required
              />
            </div>
            <div className="flex-1">
              <select
                name="masa_kerja_unit"
                value={formData.masa_kerja_unit}
                onChange={handleChange}
                className="w-full rounded-lg border-[1.5px] border-stroke bg-transparent px-5.5 py-3 text-dark outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:text-white dark:focus:border-primary"
              >
                <option value="hari">Hari</option>
                <option value="minggu">Minggu</option>
                <option value="bulan">Bulan</option>
                <option value="tahun">Tahun</option>
              </select>
            </div>
          </div>
          {errors.masa_kerja_value && <p className="text-sm text-red-500 -mt-3">{errors.masa_kerja_value}</p>}
        </div>

        <FileUpload
          label="File Dokumen"
          name="file"
          value={formData.file}
          onChange={handleFileChange}
          accept=".pdf,.jpg,.jpeg,.png"
        />

        <div className="space-y-2">
          <label className="block text-sm font-medium text-dark dark:text-white">
            Catatan
          </label>
          <textarea
            name="catatan"
            value={formData.catatan}
            onChange={handleChange}
            placeholder="Masukkan catatan (opsional)"
            className="w-full rounded-lg border-[1.5px] border-stroke bg-transparent px-5.5 py-3 text-dark outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:text-white dark:focus:border-primary resize-none"
            rows={3}
          />
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={handleCancel}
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
  );
}
