"use client";

import { Modal } from "@/components/Modal";
import InputGroup from "@/components/FormElements/InputGroup";
import { useState } from "react";

type NotifikasiModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: { judul: string; deskripsi: string }) => void;
  pegawaiNama?: string;
};

export function NotifikasiModal({
  isOpen,
  onClose,
  onConfirm,
  pegawaiNama,
}: NotifikasiModalProps) {
  const [formData, setFormData] = useState({
    judul: "",
    deskripsi: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.judul) newErrors.judul = "Judul wajib diisi";
    if (!formData.deskripsi) newErrors.deskripsi = "Deskripsi wajib diisi";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onConfirm(formData);
      setFormData({ judul: "", deskripsi: "" });
      onClose();
    }
  };

  const handleClose = () => {
    setFormData({ judul: "", deskripsi: "" });
    setErrors({});
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Kirim Notifikasi"
      className="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {pegawaiNama && (
          <div className="mb-4 rounded-lg bg-gray-50 p-3 dark:bg-dark-2">
            <p className="text-sm text-dark-6 dark:text-dark-6">
              Untuk: <span className="font-medium text-dark dark:text-white">{pegawaiNama}</span>
            </p>
          </div>
        )}

        <InputGroup
          type="text"
          label="Judul"
          placeholder="Masukkan Judul Notifikasi"
          name="judul"
          handleChange={handleChange}
          value={formData.judul}
          required
          className={errors.judul ? "[&_input]:border-red" : ""}
        />
        {errors.judul && <p className="text-sm text-red -mt-3">{errors.judul}</p>}

        <div>
          <label className="mb-3 block text-body-sm font-medium text-dark dark:text-white">
            Deskripsi
            <span className="ml-1 select-none text-red">*</span>
          </label>
          <textarea
            name="deskripsi"
            value={formData.deskripsi}
            onChange={handleChange}
            rows={6}
            placeholder="Masukkan Deskripsi Notifikasi"
            className={`mt-3 w-full rounded-lg border-[1.5px] border-stroke bg-transparent px-5.5 py-3 text-dark outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:text-white dark:focus:border-primary ${
              errors.deskripsi ? "border-red" : ""
            }`}
            required
          />
          {errors.deskripsi && <p className="text-sm text-red -mt-3">{errors.deskripsi}</p>}
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg border border-stroke bg-white px-4 py-2 text-sm font-medium text-dark transition hover:bg-gray-50 dark:border-dark-3 dark:bg-dark-2 dark:text-white dark:hover:bg-dark-3"
          >
            Batal
          </button>
          <button
            type="submit"
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-opacity-90"
          >
            Kirim
          </button>
        </div>
      </form>
    </Modal>
  );
}
