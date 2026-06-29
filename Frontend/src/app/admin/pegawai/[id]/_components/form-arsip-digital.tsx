"use client";

import InputGroup from "@/components/FormElements/InputGroup";
import { FileUpload } from "@/components/FormElements/FileUpload";
import { Modal } from "@/components/Modal";
import { useState, useEffect } from "react";
import { arsipDigitalService, JenisArsip } from "@/services/arsipDigitalService";

type FormArsipDigitalProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: any) => void;
  initialData?: any;
  mode: "tambah" | "edit";
  pegawaiId: number;
};

export function FormArsipDigital({
  isOpen,
  onClose,
  onConfirm,
  initialData,
  mode,
  pegawaiId,
}: FormArsipDigitalProps) {
  const [formData, setFormData] = useState({
    id_jenis_arsip: "",
    file: "",
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [jenisArsipList, setJenisArsipList] = useState<JenisArsip[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchJenisArsip();
  }, []);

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

  const fetchJenisArsip = async () => {
    try {
      const data = await arsipDigitalService.getAllJenisArsip();
      setJenisArsipList(data);
    } catch (error) {
      console.error("Failed to fetch jenis arsip:", error);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
    if (!formData.id_jenis_arsip) newErrors.id_jenis_arsip = "Jenis Arsip wajib diisi";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      setLoading(true);
      try {
        let submitData: any = {
          id_pegawai: pegawaiId,
          id_jenis_arsip: parseInt(formData.id_jenis_arsip),
        };

        // Include file in the data
        submitData.file = selectedFile || formData.file;

        await onConfirm(submitData);
      } catch (error) {
        console.error("Submit error:", error);
      } finally {
        setLoading(false);
      }
    }
  };

  const jenisArsipOptions = jenisArsipList.map((item) => ({
    value: item.id.toString(),
    label: item.nama,
  }));

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === "tambah" ? "Tambah Arsip Digital" : "Edit Arsip Digital"}
      className="max-w-2xl max-h-[90vh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-body-sm font-medium text-dark dark:text-white">
            Jenis Arsip <span className="text-red">*</span>
          </label>
          <select
            name="id_jenis_arsip"
            value={formData.id_jenis_arsip}
            onChange={(e) => handleSelectChange("id_jenis_arsip", e.target.value)}
            className={`w-full rounded-lg border border-stroke bg-transparent px-5.5 py-3 outline-none transition focus:border-primary active:border-primary dark:border-dark-3 dark:bg-dark-2 dark:focus:border-primary [&>option]:text-dark-5 dark:[&>option]:text-dark-6 ${
              errors.id_jenis_arsip ? "border-red" : ""
            }`}
          >
            <option value="">Pilih Jenis Arsip</option>
            {jenisArsipOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {errors.id_jenis_arsip && <p className="text-sm text-red -mt-3">{errors.id_jenis_arsip}</p>}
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
            disabled={loading}
          >
            Batal
          </button>
          <button
            type="submit"
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-opacity-90 disabled:opacity-50"
            disabled={loading}
          >
            {loading ? "Menyimpan..." : mode === "tambah" ? "Tambah" : "Simpan"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
