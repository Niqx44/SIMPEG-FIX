"use client";

import InputGroup from "@/components/FormElements/InputGroup";
import { FileUpload } from "@/components/FormElements/FileUpload";
import { Modal } from "@/components/Modal";
import { useState, useEffect } from "react";

type FormRiwayatGolonganProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: any) => void;
  initialData?: any;
  mode: "tambah" | "edit";
};

// Master data options from database
const jenisKpOptions = [
  { id: 1, nama: "Pengangkatan CPNS" },
  { id: 2, nama: "Pengangkatan PNS" },
  { id: 3, nama: "Penyesuaian Masa Kerja" },
  { id: 4, nama: "KP Reguler" },
  { id: 5, nama: "KP Pilihan (Jabatan Fungsional Tertentu)" },
  { id: 6, nama: "KGB (Kenaikan Gaji Berkala)" },
  { id: 7, nama: "Pilihan (Penyesuaian Ijazah)" },
  { id: 8, nama: "Pilihan (Jabatan Struktural)" },
  { id: 9, nama: "Pilihan (Sedang Melaksanakan Tugas Belajar)" },
  { id: 10, nama: "Pilihan (Setelah Selesai Tugas Belajar)" },
  { id: 11, nama: "Pilihan (Diperbantukan/Dipekerjakan Instansi Lain)" },
  { id: 12, nama: "Pilihan (Penemuan Baru)" },
  { id: 13, nama: "Pilihan (Prestasi Luar Biasa)" },
  { id: 14, nama: "Pilihan (Pejabat Negara)" },
  { id: 15, nama: "Pilihan (Selama DPK/DPB)" },
];

const golonganOptions = [
  { id: 1, nama: "I/a" },
  { id: 2, nama: "I/b" },
  { id: 3, nama: "I/c" },
  { id: 4, nama: "I/d" },
  { id: 5, nama: "II/a" },
  { id: 6, nama: "II/b" },
  { id: 7, nama: "II/c" },
  { id: 8, nama: "II/d" },
  { id: 9, nama: "III/a" },
  { id: 10, nama: "III/b" },
  { id: 11, nama: "III/c" },
  { id: 12, nama: "III/d" },
  { id: 13, nama: "IV/a" },
  { id: 14, nama: "IV/b" },
  { id: 15, nama: "IV/c" },
  { id: 16, nama: "IV/d" },
  { id: 17, nama: "IV/e" },
];

export function FormRiwayatGolongan({
  isOpen,
  onClose,
  onConfirm,
  initialData,
  mode,
}: FormRiwayatGolonganProps) {
  const [formData, setFormData] = useState({
    id_jenis_kp: 0,
    id_golongan: 0,
    tmt: "",
    masa_kerja_nilai: 0,
    masa_kerja_satuan: "tahun",
    gaji_pokok: 0,
    no_sk: "",
    pejabat_ttd: "",
    instansi: "",
    tgl_sk: "",
    file: "",
    catatan: "",
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (mode === "edit" && initialData) {
      // Parse existing masa_kerja if it exists
      let masaKerjaNilai = 0;
      let masaKerjaSatuan = "tahun";
      
      if (initialData.masa_kerja) {
        const parts = initialData.masa_kerja.split(' ');
        if (parts.length >= 2) {
          masaKerjaNilai = parseInt(parts[0]) || 0;
          masaKerjaSatuan = parts[1] || "tahun";
        }
      }
      
      setFormData({
        id_jenis_kp: initialData.id_jenis_kp || 0,
        id_golongan: initialData.id_golongan || 0,
        tmt: initialData.tmt || "",
        masa_kerja_nilai: masaKerjaNilai,
        masa_kerja_satuan: masaKerjaSatuan,
        gaji_pokok: initialData.gaji_pokok || 0,
        no_sk: initialData.no_sk || "",
        pejabat_ttd: initialData.pejabat_ttd || "",
        instansi: initialData.instansi || "",
        tgl_sk: initialData.tgl_sk || "",
        file: initialData.file || "",
        catatan: initialData.catatan || "",
      });
      setSelectedFile(null); // Reset selected file when editing
    } else {
      setFormData({
        id_jenis_kp: 0,
        id_golongan: 0,
        tmt: "",
        masa_kerja_nilai: 0,
        masa_kerja_satuan: "tahun",
        gaji_pokok: 0,
        no_sk: "",
        pejabat_ttd: "",
        instansi: "",
        tgl_sk: "",
        file: "",
        catatan: "",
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

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.id_jenis_kp || formData.id_jenis_kp === 0) newErrors.id_jenis_kp = "Jenis KP wajib diisi";
    if (!formData.id_golongan || formData.id_golongan === 0) newErrors.id_golongan = "Golongan wajib diisi";
    if (!formData.tmt) newErrors.tmt = "TMT wajib diisi";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      // Include file in the data and combine masa kerja fields
      const { masa_kerja_nilai, masa_kerja_satuan, ...restData } = formData;
      const submitData = {
        ...restData,
        masa_kerja: `${masa_kerja_nilai} ${masa_kerja_satuan}`,
        file: selectedFile || formData.file, // Use selected file if available, otherwise use existing file name
      };
      
      onConfirm(submitData);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === "tambah" ? "Tambah Riwayat Golongan" : "Edit Riwayat Golongan"}
      className="max-w-2xl max-h-[90vh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-3 block text-body-sm font-medium text-dark dark:text-white">
            Jenis KP <span className="text-red">*</span>
          </label>
          <select
            name="id_jenis_kp"
            value={formData.id_jenis_kp}
            onChange={(e) => {
              setFormData((prev) => ({ ...prev, id_jenis_kp: parseInt(e.target.value) || 0 }));
              if (errors.id_jenis_kp) setErrors((prev) => ({ ...prev, id_jenis_kp: "" }));
            }}
            className={`w-full rounded-lg border border-stroke bg-transparent px-5.5 py-3 outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:focus:border-primary ${
              errors.id_jenis_kp ? "border-red" : ""
            }`}
          >
            <option value={0}>Pilih Jenis KP</option>
            {jenisKpOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>{opt.nama}</option>
            ))}
          </select>
          {errors.id_jenis_kp && <p className="text-sm text-red mt-1">{errors.id_jenis_kp}</p>}
        </div>

        <div>
          <label className="mb-3 block text-body-sm font-medium text-dark dark:text-white">
            Golongan <span className="text-red">*</span>
          </label>
          <select
            name="id_golongan"
            value={formData.id_golongan}
            onChange={(e) => {
              setFormData((prev) => ({ ...prev, id_golongan: parseInt(e.target.value) || 0 }));
              if (errors.id_golongan) setErrors((prev) => ({ ...prev, id_golongan: "" }));
            }}
            className={`w-full rounded-lg border border-stroke bg-transparent px-5.5 py-3 outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:focus:border-primary ${
              errors.id_golongan ? "border-red" : ""
            }`}
          >
            <option value={0}>Pilih Golongan</option>
            {golonganOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>{opt.nama}</option>
            ))}
          </select>
          {errors.id_golongan && <p className="text-sm text-red mt-1">{errors.id_golongan}</p>}
        </div>

        <InputGroup
          type="date"
          label="TMT"
          placeholder=""
          name="tmt"
          handleChange={handleChange}
          value={formData.tmt}
          required
          className={errors.tmt ? "[&_input]:border-red" : ""}
        />
        {errors.tmt && <p className="text-sm text-red -mt-3">{errors.tmt}</p>}

        <div>
          <label className="mb-3 block text-body-sm font-medium text-dark dark:text-white">
            Masa Kerja
          </label>
          <div className="flex gap-2">
            <input
              type="number"
              name="masa_kerja_nilai"
              value={formData.masa_kerja_nilai}
              onChange={(e) => {
                setFormData((prev) => ({ ...prev, masa_kerja_nilai: parseInt(e.target.value) || 0 }));
              }}
              placeholder="0"
              className="w-1/3 rounded-lg border border-stroke bg-transparent px-5.5 py-3 outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:focus:border-primary"
              min="0"
            />
            <select
              name="masa_kerja_satuan"
              value={formData.masa_kerja_satuan}
              onChange={(e) => {
                setFormData((prev) => ({ ...prev, masa_kerja_satuan: e.target.value }));
              }}
              className="flex-1 rounded-lg border border-stroke bg-transparent px-5.5 py-3 outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:focus:border-primary"
            >
              <option value="hari">Hari</option>
              <option value="minggu">Minggu</option>
              <option value="bulan">Bulan</option>
              <option value="tahun">Tahun</option>
            </select>
          </div>
        </div>

        <InputGroup
          type="text"
          label="No. SK"
          placeholder="Masukkan No. SK"
          name="no_sk"
          handleChange={handleChange}
          value={formData.no_sk}
        />

        <InputGroup
          type="date"
          label="Tanggal SK"
          placeholder=""
          name="tgl_sk"
          handleChange={handleChange}
          value={formData.tgl_sk}
        />

        <InputGroup
          type="text"
          label="Pejabat TTD"
          placeholder="Masukkan Pejabat TTD"
          name="pejabat_ttd"
          handleChange={handleChange}
          value={formData.pejabat_ttd}
        />

        <InputGroup
          type="text"
          label="Instansi"
          placeholder="Masukkan Instansi"
          name="instansi"
          handleChange={handleChange}
          value={formData.instansi}
        />

        <InputGroup
          type="number"
          label="Gaji Pokok"
          placeholder="Masukkan Gaji Pokok"
          name="gaji_pokok"
          handleChange={(e) => setFormData((prev) => ({ ...prev, gaji_pokok: parseInt(e.target.value) || 0 }))}
          value={formData.gaji_pokok.toString()}
        />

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
