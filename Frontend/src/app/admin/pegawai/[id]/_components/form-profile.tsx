"use client";

import InputGroup from "@/components/FormElements/InputGroup";
import { TextAreaGroup } from "@/components/FormElements/InputGroup/text-area";
import { Modal } from "@/components/Modal";
import { useState, useEffect } from "react";

type FormProfileProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: any) => void;
  initialData?: any;
  mode: "tambah" | "edit";
};

export function FormProfile({
  isOpen,
  onClose,
  onConfirm,
  initialData,
  mode,
}: FormProfileProps) {
  const [formData, setFormData] = useState({
    nip: "",
    nama: "",
    email: "",
    noHp: "",
    jk: "",
    noKarpeg: "",
    tmtCpns: "",
    tmtPns: "",
    tempatLahir: "",
    tanggalLahir: "",
    noKtp: "",
    agama: "",
    alamat: "",
    nidnNuptk: "",
    jenisKepegawaian: "",
    jenisKetenagaan: "",
    pendidikanTerakhir: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (mode === "edit" && initialData) {
      console.log("FormProfile - InitialData:", initialData);
      console.log("jenis_ketenagaan:", initialData.jenis_ketenagaan);
      console.log("pendidikan_terakhir:", initialData.pendidikan_terakhir);
      setFormData({
        nip: initialData.nip || "",
        nama: initialData.nama || "",
        email: initialData.email || "",
        noHp: initialData.no_hp || "",
        jk: initialData.jk || "",
        noKarpeg: initialData.no_karpeg || "",
        tmtCpns: initialData.tmt_cpns || "",
        tmtPns: initialData.tmt_pns || "",
        tempatLahir: initialData.tmp_lahir || "",
        tanggalLahir: initialData.tgl_lahir || "",
        noKtp: initialData.no_ktp || "",
        agama: initialData.agama || "",
        alamat: initialData.alamat || "",
        nidnNuptk: initialData.nidn || "",
        jenisKepegawaian: initialData.jenis_kepegawaian || "",
        jenisKetenagaan: initialData.jenis_ketenagaan || "",
        pendidikanTerakhir: initialData.pendidikan_terakhir || "",
      });
      console.log("FormProfile - FormData after set:", {
        jenisKetenagaan: initialData.jenis_ketenagaan || "",
        pendidikanTerakhir: initialData.pendidikan_terakhir || "",
      });
    } else {
      setFormData({
        nip: "",
        nama: "",
        email: "",
        noHp: "",
        jk: "",
        noKarpeg: "",
        tmtCpns: "",
        tmtPns: "",
        tempatLahir: "",
        tanggalLahir: "",
        noKtp: "",
        agama: "",
        alamat: "",
        nidnNuptk: "",
        jenisKepegawaian: "",
        jenisKetenagaan: "",
        pendidikanTerakhir: "",
      });
    }
    setErrors({});
  }, [isOpen, mode, initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.nip) newErrors.nip = "NIP wajib diisi";
    if (!formData.nama) newErrors.nama = "Nama wajib diisi";
    if (!formData.email) newErrors.email = "Email wajib diisi";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Email tidak valid";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log("=== FORM SUBMIT DEBUG ===");
    console.log("FormData being submitted:", formData);
    console.log("jenisKetenagaan:", formData.jenisKetenagaan);
    console.log("pendidikanTerakhir:", formData.pendidikanTerakhir);
    
    if (validate()) {
      // Map frontend field names to backend field names
      const mappedData = {
        nip: formData.nip,
        nama: formData.nama,
        email: formData.email,
        no_hp: formData.noHp,
        jk: formData.jk,
        no_karpeg: formData.noKarpeg,
        tmt_cpns: formData.tmtCpns,
        tmt_pns: formData.tmtPns,
        tmp_lahir: formData.tempatLahir,
        tgl_lahir: formData.tanggalLahir,
        no_ktp: formData.noKtp,
        agama: formData.agama,
        alamat: formData.alamat,
        nidn: formData.nidnNuptk,
        status_pegawai: initialData?.status_pegawai || "",
        jenis_kepegawaian: formData.jenisKepegawaian,
        jenis_ketenagaan: formData.jenisKetenagaan,
        pendidikan_terakhir: formData.pendidikanTerakhir,
      };
      onConfirm(mappedData);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === "tambah" ? "Tambah Profile" : "Edit Profile"}
      className="max-w-4xl max-h-[90vh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <InputGroup
            type="text"
            label="NIP"
            placeholder="Masukkan NIP"
            name="nip"
            handleChange={handleChange}
            value={formData.nip}
            required
            className={errors.nip ? "[&_input]:border-red" : ""}
          />
          {errors.nip && <p className="text-sm text-red -mt-3">{errors.nip}</p>}

          <InputGroup
            type="text"
            label="Nama"
            placeholder="Masukkan Nama"
            name="nama"
            handleChange={handleChange}
            value={formData.nama}
            required
            className={errors.nama ? "[&_input]:border-red" : ""}
          />
          {errors.nama && <p className="text-sm text-red -mt-3">{errors.nama}</p>}

          <InputGroup
            type="email"
            label="Email"
            placeholder="Masukkan Email"
            name="email"
            handleChange={handleChange}
            value={formData.email}
            required
            className={errors.email ? "[&_input]:border-red" : ""}
          />
          {errors.email && <p className="text-sm text-red -mt-3">{errors.email}</p>}

          <InputGroup
            type="text"
            label="No HP"
            placeholder="Masukkan No HP"
            name="noHp"
            handleChange={handleChange}
            value={formData.noHp}
          />

          <div>
            <label className="text-body-sm font-medium text-dark dark:text-white mb-3 block">
              Jenis Kelamin
            </label>
            <select
              name="jk"
              value={formData.jk}
              onChange={handleChange}
              className="w-full rounded-lg border-[1.5px] border-stroke bg-transparent px-5.5 py-3 text-dark outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:text-white dark:focus:border-primary"
            >
              <option value="">-- Pilih Jenis Kelamin --</option>
              <option value="L">Laki-laki</option>
              <option value="P">Perempuan</option>
            </select>
          </div>

          <InputGroup
            type="text"
            label="No KARPEG"
            placeholder="Masukkan No KARPEG"
            name="noKarpeg"
            handleChange={handleChange}
            value={formData.noKarpeg}
          />

          <InputGroup
            type="date"
            label="TMT CPNS"
            placeholder=""
            name="tmtCpns"
            handleChange={handleChange}
            value={formData.tmtCpns}
          />

          <InputGroup
            type="date"
            label="TMT PNS"
            placeholder=""
            name="tmtPns"
            handleChange={handleChange}
            value={formData.tmtPns}
          />

          <InputGroup
            type="text"
            label="Tempat Lahir"
            placeholder="Masukkan Tempat Lahir"
            name="tempatLahir"
            handleChange={handleChange}
            value={formData.tempatLahir}
          />

          <InputGroup
            type="date"
            label="Tanggal Lahir"
            placeholder=""
            name="tanggalLahir"
            handleChange={handleChange}
            value={formData.tanggalLahir}
          />

          <InputGroup
            type="text"
            label="No. KTP"
            placeholder="Masukkan No. KTP"
            name="noKtp"
            handleChange={handleChange}
            value={formData.noKtp}
          />

          <div>
            <label className="mb-3 block text-body-sm font-medium text-dark dark:text-white">
              Agama
            </label>
            <select
              name="agama"
              value={formData.agama}
              onChange={(e) => handleSelectChange("agama", e.target.value)}
              className={`mt-3 w-full rounded-lg border border-stroke bg-transparent px-5.5 py-3 outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:focus:border-primary ${
                errors.agama ? "border-red" : ""
              }`}
            >
              <option value="">Pilih Agama</option>
              <option value="Islam">Islam</option>
              <option value="Kristen">Kristen</option>
              <option value="Katolik">Katolik</option>
              <option value="Hindu">Hindu</option>
              <option value="Buddha">Buddha</option>
              <option value="Konghucu">Konghucu</option>
            </select>
            {errors.agama && <p className="text-sm text-red -mt-3">{errors.agama}</p>}
          </div>

          <InputGroup
            type="text"
            label="NIDN/NUPTK"
            placeholder="Masukkan NIDN/NUPTK"
            name="nidnNuptk"
            handleChange={handleChange}
            value={formData.nidnNuptk}
          />

          <div>
            <label className="mb-3 block text-body-sm font-medium text-dark dark:text-white">
              Jenis Kepegawaian
            </label>
            <select
              name="jenisKepegawaian"
              value={formData.jenisKepegawaian}
              onChange={(e) => handleSelectChange("jenisKepegawaian", e.target.value)}
              className={`mt-3 w-full rounded-lg border border-stroke bg-transparent px-5.5 py-3 outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:focus:border-primary ${
                errors.jenisKepegawaian ? "border-red" : ""
              }`}
            >
              <option value="">Pilih Jenis Kepegawaian</option>
              <option value="PNS">PNS</option>
              <option value="PPPK">PPPK</option>
              <option value="Honorer">Honorer</option>
            </select>
            {errors.jenisKepegawaian && <p className="text-sm text-red -mt-3">{errors.jenisKepegawaian}</p>}
          </div>

          <div>
            <label className="mb-3 block text-body-sm font-medium text-dark dark:text-white">
              Jenis Ketenagaan
            </label>
            <select
              name="jenisKetenagaan"
              value={formData.jenisKetenagaan}
              onChange={(e) => handleSelectChange("jenisKetenagaan", e.target.value)}
              className="mt-3 w-full rounded-lg border border-stroke bg-transparent px-5.5 py-3 outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:focus:border-primary"
            >
              <option value="">Pilih Jenis Ketenagaan</option>
              <option value="Tendik">Tendik</option>
              <option value="Tenaga Pendidik">Tenaga Pendidik</option>
            </select>
          </div>

          <div>
            <label className="mb-3 block text-body-sm font-medium text-dark dark:text-white">
              Pendidikan Terakhir
            </label>
            <select
              name="pendidikanTerakhir"
              value={formData.pendidikanTerakhir}
              onChange={(e) => handleSelectChange("pendidikanTerakhir", e.target.value)}
              className="mt-3 w-full rounded-lg border border-stroke bg-transparent px-5.5 py-3 outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:focus:border-primary"
            >
              <option value="">Pilih Pendidikan Terakhir</option>
              <option value="SD">SD</option>
              <option value="SMP">SMP</option>
              <option value="SMA">SMA</option>
              <option value="D1">D1</option>
              <option value="D2">D2</option>
              <option value="D3">D3</option>
              <option value="D4">D4</option>
              <option value="S1">S1</option>
              <option value="S2">S2</option>
              <option value="S3">S3</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-3 block text-body-sm font-medium text-dark dark:text-white">
            Alamat
          </label>
          <textarea
            name="alamat"
            value={formData.alamat}
            onChange={handleChange}
            rows={6}
            placeholder="Masukkan Alamat"
            className="mt-3 w-full rounded-lg border-[1.5px] border-stroke bg-transparent px-5.5 py-3 text-dark outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:text-white dark:focus:border-primary"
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
