"use client";

import InputGroup from "@/components/FormElements/InputGroup";
import { Modal } from "@/components/Modal";
import { useState, useEffect } from "react";
import organisasiService from "../../../../services/organisasiService";

type FormOrganisasiProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: any) => void;
  initialData?: any;
  mode: "tambah" | "edit";
};

export function FormOrganisasi({
  isOpen,
  onClose,
  onConfirm,
  initialData,
  mode,
}: FormOrganisasiProps) {
  const [formData, setFormData] = useState({
    kodeOrganisasi: "",
    organisasiUnitKerja: "",
    eselon: "",
    organisasiInduk: "",
    pimpinan: "",
    jabatanPimpinan: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [checkingKode, setCheckingKode] = useState(false);

  // Check for duplicate kode
  const checkDuplicateKode = async (kode: string) => {
    if (!kode.trim()) return;
    
    try {
      setCheckingKode(true);
      const excludeId = mode === "edit" && initialData ? initialData.id_org : 0;
      const response = await organisasiService.checkKodeOrg(kode, excludeId);
      
      if (response.exists) {
        setErrors(prev => ({ ...prev, kodeOrganisasi: "Kode organisasi sudah ada" }));
      } else {
        setErrors(prev => ({ ...prev, kodeOrganisasi: "" }));
      }
    } catch (error) {
      console.error('Error checking kode:', error);
    } finally {
      setCheckingKode(false);
    }
  };

  useEffect(() => {
    if (mode === "edit" && initialData) {
      setFormData({
        kodeOrganisasi: initialData.kodeOrganisasi || "",
        organisasiUnitKerja: initialData.organisasiUnitKerja || "",
        eselon: initialData.eselon || "",
        organisasiInduk: initialData.organisasiInduk || "",
        pimpinan: initialData.pimpinan || "",
        jabatanPimpinan: initialData.jabatanPimpinan || "",
      });
    } else {
      setFormData({
        kodeOrganisasi: "",
        organisasiUnitKerja: "",
        eselon: "",
        organisasiInduk: "",
        pimpinan: "",
        jabatanPimpinan: "",
      });
    }
    setErrors({});
  }, [isOpen, mode, initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    
    // Check for duplicate kode when kodeOrganisasi changes
    if (name === "kodeOrganisasi" && value.trim()) {
      // Debounce the check to avoid too many API calls
      const timeoutId = setTimeout(() => {
        checkDuplicateKode(value);
      }, 500);
      
      // Clear previous timeout if exists
      return () => clearTimeout(timeoutId);
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.kodeOrganisasi) newErrors.kodeOrganisasi = "Kode Organisasi wajib diisi";
    if (!formData.organisasiUnitKerja) newErrors.organisasiUnitKerja = "Organisasi/Unit Kerja wajib diisi";
    if (!formData.eselon) newErrors.eselon = "Eselon wajib diisi";
    if (!formData.organisasiInduk) newErrors.organisasiInduk = "Organisasi Induk wajib diisi";
    if (!formData.pimpinan) newErrors.pimpinan = "Pimpinan wajib diisi";
    if (!formData.jabatanPimpinan) newErrors.jabatanPimpinan = "Jabatan Pimpinan wajib diisi";
    
    // Don't allow submission if there's a duplicate kode error
    if (errors.kodeOrganisasi && errors.kodeOrganisasi.includes("sudah ada")) {
      newErrors.kodeOrganisasi = errors.kodeOrganisasi;
    }
    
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
      title={mode === "tambah" ? "Tambah Organisasi" : "Edit Organisasi"}
      className="max-w-2xl max-h-[90vh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
        <InputGroup
          type="text"
          label="Kode Organisasi"
          placeholder="Masukkan kode organisasi"
          name="kodeOrganisasi"
          handleChange={handleChange}
          value={formData.kodeOrganisasi}
          required
          className={errors.kodeOrganisasi ? "[&_input]:border-red" : ""}
        />
        {checkingKode && (
          <div className="absolute right-3 top-9">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
          </div>
        )}
        </div>
        {errors.kodeOrganisasi && <p className="text-sm text-red -mt-3">{errors.kodeOrganisasi}</p>}

        <InputGroup
          type="text"
          label="Organisasi/Unit Kerja"
          placeholder="Masukkan nama organisasi/unit kerja"
          name="organisasiUnitKerja"
          handleChange={handleChange}
          value={formData.organisasiUnitKerja}
          required
          className={errors.organisasiUnitKerja ? "[&_input]:border-red" : ""}
        />
        {errors.organisasiUnitKerja && <p className="text-sm text-red -mt-3">{errors.organisasiUnitKerja}</p>}

        <div>
          <label className="mb-3 block text-body-sm font-medium text-dark dark:text-white">
            Eselon
          </label>
          <select
            name="eselon"
            value={formData.eselon}
            onChange={handleChange}
            className={`w-full rounded-lg border border-stroke bg-transparent px-5.5 py-3 outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:focus:border-primary ${
              errors.eselon ? "border-red" : ""
            }`}
          >
            <option value="">Pilih Eselon</option>
            <option value="I">I</option>
            <option value="II">II</option>
            <option value="III">III</option>
            <option value="IV">IV</option>
          </select>
          {errors.eselon && <p className="text-sm text-red mt-1">{errors.eselon}</p>}
        </div>

        <InputGroup
          type="text"
          label="Organisasi Induk"
          placeholder="Masukkan organisasi induk"
          name="organisasiInduk"
          handleChange={handleChange}
          value={formData.organisasiInduk}
          required
          className={errors.organisasiInduk ? "[&_input]:border-red" : ""}
        />
        {errors.organisasiInduk && <p className="text-sm text-red -mt-3">{errors.organisasiInduk}</p>}

        <InputGroup
          type="text"
          label="Pimpinan"
          placeholder="Masukkan nama pimpinan"
          name="pimpinan"
          handleChange={handleChange}
          value={formData.pimpinan}
          required
          className={errors.pimpinan ? "[&_input]:border-red" : ""}
        />
        {errors.pimpinan && <p className="text-sm text-red -mt-3">{errors.pimpinan}</p>}

        <InputGroup
          type="text"
          label="Jabatan Pimpinan"
          placeholder="Masukkan jabatan pimpinan"
          name="jabatanPimpinan"
          handleChange={handleChange}
          value={formData.jabatanPimpinan}
          required
          className={errors.jabatanPimpinan ? "[&_input]:border-red" : ""}
        />
        {errors.jabatanPimpinan && <p className="text-sm text-red -mt-3">{errors.jabatanPimpinan}</p>}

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
