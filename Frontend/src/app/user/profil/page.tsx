"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Modal } from "@/components/Modal";
import { SuccessModal } from "@/components/SuccessModal";
import { profileService, ProfileResponse, UpdateProfileRequest, UpdateKepegawaianRequest } from "@/services/profileService";
import { uploadService } from "@/services/uploadService";

// Icon Edit
function EditIcon({ className }: { className?: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M11.716 2.5L17.5 8.284L6.216 19.568H0.432V13.784L11.716 2.5ZM14.284 3.932L12.568 5.648L14.352 7.432L16.068 5.716L14.284 3.932Z"
        fill="currentColor"
      />
    </svg>
  );
}

// Icon Camera
function CameraIcon({ className }: { className?: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M10 13C11.7259 13 13.125 11.7259 13.125 10C13.125 8.27411 11.7259 6.875 10 6.875C8.27411 6.875 6.875 8.27411 6.875 10C6.875 11.7259 8.27411 13 10 13Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.875 7.5H15.625L14.375 5H5.625L4.375 7.5H3.125C2.62772 7.5 2.15081 7.69754 1.79917 8.04917C1.44754 8.40081 1.25 8.87772 1.25 9.375V14.375C1.25 14.8723 1.44754 15.3492 1.79917 15.7008C2.15081 16.0525 2.62772 16.25 3.125 16.25H16.875C17.3723 16.25 17.8492 16.0525 18.2008 15.7008C18.5525 15.3492 18.75 14.8723 18.75 14.375V9.375C18.75 8.87772 18.5525 8.40081 18.2008 8.04917C17.8492 7.69754 17.3723 7.5 16.875 7.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Icon Download
function DownloadIcon({ className }: { className?: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M17.5 12.5V15.8333C17.5 16.2754 17.3244 16.6993 17.0118 17.0118C16.6993 17.3244 16.2754 17.5 15.8333 17.5H4.16667C3.72464 17.5 3.30072 17.3244 2.98816 17.0118C2.67559 16.6993 2.5 16.2754 2.5 15.8333V12.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.83334 8.33334L10 12.5L14.1667 8.33334"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 12.5V2.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function ProfilPegawai() {
  const [editModal, setEditModal] = useState(false);
  const [photoModal, setPhotoModal] = useState(false);
  const [successModal, setSuccessModal] = useState({ isOpen: false, title: "", message: "" });
  const [warningModal, setWarningModal] = useState({ isOpen: false, title: "", message: "" });
  const [activeTab, setActiveTab] = useState("data-pribadi");
  
  // Profile data state
  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    // Data Diri
    nip: "",
    nama: "",
    email: "",
    tempatLahir: "",
    tanggalLahir: "",
    noKTP: "",
    agama: "",
    alamat: "",
    noHandphone: "",
  });

  // Load profile data
  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await profileService.getFullProfile();
      
      if (response.success && response.data) {
        setProfile(response.data);
        
        // Set form data from profile (data diri only)
        setFormData({
          nip: response.data.nip || "",
          nama: response.data.nama || "",
          email: response.data.email || "",
          tempatLahir: response.data.tmp_lahir || "",
          tanggalLahir: profileService.formatDateForFrontend(response.data.tgl_lahir) || "",
          noKTP: response.data.no_ktp || "",
          agama: response.data.agama || "",
          alamat: response.data.alamat || "",
          noHandphone: response.data.no_hp || "",
        });
      } else {
        setError(response.message || "Failed to load profile");
      }
    } catch (err: any) {
      console.error("Error loading profile:", err);
      setError(err.response?.data?.message || "Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  // Helper function to format image URL (same as header)
  const formatImageUrl = (imageUrl: string) => {
    if (!imageUrl) return "/images/user/user.jpg";
    
    // Use uploadService to get the proper file URL from database
    return uploadService.getFileUrl(imageUrl);
  };

  // Function to handle success modal close with refresh
  const handleSuccessModalClose = () => {
    setSuccessModal({ isOpen: false, title: "", message: "" });
    // Refresh page to update header image
    window.location.reload();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setWarningModal({
          isOpen: true,
          title: "Error",
          message: "Harap pilih file gambar (JPG, PNG)"
        });
        return;
      }
      
      // Validate file size (2MB)
      if (file.size > 2 * 1024 * 1024) {
        setWarningModal({
          isOpen: true,
          title: "Error",
          message: "Ukuran file maksimal 2MB"
        });
        return;
      }
      
      setSelectedPhoto(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setPhotoPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePhotoUpload = async () => {
    if (!selectedPhoto) {
      setWarningModal({
        isOpen: true,
        title: "Error",
        message: "Pilih foto terlebih dahulu"
      });
      return;
    }

    try {
      setUploadingPhoto(true);
      
      // Upload file using uploadService
      const fileUrl = await uploadService.uploadFile(selectedPhoto);
      
      // Update profile with new photo URL
      const profileUpdate = {
        foto: fileUrl,
      };
      
      await profileService.updateProfile(profileUpdate);
      
      // Reload profile data
      await loadProfile();
      
      // Reset photo modal
      setSelectedPhoto(null);
      setPhotoPreview("");
      setPhotoModal(false);
      
      // Show success modal
      setSuccessModal({
        isOpen: true,
        title: "Foto Berhasil Diperbarui",
        message: "Foto profil berhasil diperbarui."
      });
    } catch (err: any) {
      // Don't log to console for handled errors (400 validation errors)
      if (!err.response || err.response.status !== 400) {
        console.error('Error uploading photo:', err);
      }
      
      // Extract error message from backend response
      let errorMessage = 'Gagal mengupload foto';
      if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      // Show error in warning modal instead of alert
      setWarningModal({
        isOpen: true,
        title: "Error",
        message: errorMessage
      });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!profile) return;
    
    try {
      setSaving(true);
      
      // Prepare update request for data diri only
      const profileUpdate: UpdateProfileRequest = {
        nama: formData.nama || undefined,
        email: formData.email || undefined,
        tmp_lahir: formData.tempatLahir || undefined,
        tgl_lahir: formData.tanggalLahir ? profileService.formatDateForBackend(formData.tanggalLahir) : undefined,
        no_ktp: formData.noKTP || undefined,
        agama: formData.agama || undefined,
        alamat: formData.alamat || undefined,
        no_hp: formData.noHandphone || undefined,
      };
      
      // Update profile data diri only
      await profileService.updateProfile(profileUpdate);
      
      // Reload profile data
      await loadProfile();
      
      setEditModal(false);
      
      // Show success modal
      setSuccessModal({
        isOpen: true,
        title: "Profil Berhasil Diperbarui",
        message: "Data diri berhasil diperbarui."
      });
      
    } catch (err: any) {
      // Don't log to console for handled errors (400 validation errors)
      if (!err.response || err.response.status !== 400) {
        console.error("Error updating profile:", err);
      }
      
      // Extract error message from backend response
      let errorMessage = "Gagal memperbarui profil";
      if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      // Show error in warning modal instead of alert
      setWarningModal({
        isOpen: true,
        title: "Error",
        message: errorMessage
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-dark dark:text-white">
          Profil Pegawai
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Informasi data pribadi dan kepegawaian
        </p>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
          <button 
            onClick={loadProfile}
            className="ml-4 bg-red-100 hover:bg-red-200 px-3 py-1 rounded text-sm"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Profile Content */}
      {!loading && !error && profile && (
        <>
        {/* Profile Card */}
        <div className="rounded-[10px] border border-stroke bg-white shadow-1 dark:border-dark-3 dark:bg-gray-dark dark:shadow-card">
        <div className="p-6">
          {/* Profile Header */}
          <div className="flex flex-col md:flex-row gap-6 mb-6">
            {/* Photo Section */}
            <div className="flex flex-col items-center">
              <div className="relative group">
                <img
                  src={formatImageUrl(profile.foto)}
                  alt="Profile"
                  className="w-32 h-32 rounded-full object-cover border-4 border-white dark:border-dark-3"
                  onError={(e) => {
                    console.error("Profile image failed to load:", formatImageUrl(profile.foto));
                    const fallbackUrl = "/images/user/user.jpg";
                    console.error("Fallback to:", fallbackUrl);
                    (e.target as HTMLImageElement).src = fallbackUrl;
                  }}
                />
                <button
                  onClick={() => setPhotoModal(true)}
                  className="absolute bottom-0 right-0 bg-primary text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <CameraIcon className="w-4 h-4" />
                </button>
              </div>
              <h3 className="mt-3 text-lg font-semibold text-dark dark:text-white">
                {profile.nama}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {profile.nip}
              </p>
            </div>

            {/* Basic Info */}
            <div className="flex-1">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-xl font-bold text-dark dark:text-white">
                    {profile.nama}
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400">
                    {profile.kepegawaian?.nama_jabatan}
                  </p>
                </div>
                <button
                  onClick={() => setEditModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-opacity-90 transition-colors"
                >
                  <EditIcon className="w-4 h-4" />
                  Edit Profil
                </button>
              </div>

              {/* Quick Info Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-3 bg-gray-50 dark:bg-dark-2 rounded-lg">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Golongan</p>
                  <p className="font-semibold text-dark dark:text-white">{profile.kepegawaian?.id_golongan || '-'}</p>
                </div>
                <div className="text-center p-3 bg-gray-50 dark:bg-dark-2 rounded-lg">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Pangkat</p>
                  <p className="font-semibold text-dark dark:text-white">{profile.kepegawaian?.id_pangkat || '-'}</p>
                </div>
                <div className="text-center p-3 bg-gray-50 dark:bg-dark-2 rounded-lg">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Pendidikan</p>
                  <p className="font-semibold text-dark dark:text-white">{profile.pendidikan?.[0]?.pendidikan || '-'}</p>
                </div>
                <div className="text-center p-3 bg-gray-50 dark:bg-dark-2 rounded-lg">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Status</p>
                  <p className="font-semibold text-green-600">{profile.is_active ? 'Aktif' : 'Tidak Aktif'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs Navigation */}
          <div className="border-b border-stroke dark:border-dark-3">
            <nav className="flex space-x-8 overflow-x-auto">
              <button
                onClick={() => setActiveTab("data-pribadi")}
                className={`py-2 px-1 border-b-2 font-medium transition-colors whitespace-nowrap ${
                  activeTab === "data-pribadi"
                    ? "border-primary text-primary"
                    : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                }`}
              >
                Data Diri
              </button>
              <button
                onClick={() => setActiveTab("data-kepegawaian")}
                className={`py-2 px-1 border-b-2 font-medium transition-colors whitespace-nowrap ${
                  activeTab === "data-kepegawaian"
                    ? "border-primary text-primary"
                    : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                }`}
              >
                Data Kepegawaian
              </button>
            </nav>
          </div>

          {/* Tab Content */}
          <div className="mt-6">
            {/* Data Diri Tab */}
            {activeTab === "data-pribadi" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Left Column - 5 fields */}
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                      NIP
                    </label>
                    <p className="text-dark dark:text-white">{profile.nip}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                      Nama
                    </label>
                    <p className="text-dark dark:text-white">{profile.nama}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                      Email
                    </label>
                    <p className="text-dark dark:text-white">{profile.email}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                      Tempat Lahir
                    </label>
                    <p className="text-dark dark:text-white">{profile.tmp_lahir || '-'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                      Tanggal Lahir
                    </label>
                    <p className="text-dark dark:text-white">{profileService.formatDateForDisplay(profile.tgl_lahir) || '-'}</p>
                  </div>
                </div>
                
                {/* Right Column - 4 fields */}
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                      No. KTP
                    </label>
                    <p className="text-dark dark:text-white">{profile.no_ktp || '-'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                      Agama
                    </label>
                    <p className="text-dark dark:text-white">{profile.agama || '-'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                      Alamat
                    </label>
                    <p className="text-dark dark:text-white">{profile.alamat || '-'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                      No. Handphone
                    </label>
                    <p className="text-dark dark:text-white">{profile.no_hp || '-'}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Data Kepegawaian Tab */}
            {activeTab === "data-kepegawaian" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                    Jenis Kepegawaian
                  </label>
                  <p className="text-dark dark:text-white">{profile.kepegawaian?.jenis_kepegawaian || '-'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                    Jenis ASN
                  </label>
                  <p className="text-dark dark:text-white">{profile.kepegawaian?.jenis_asn || '-'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                    Jabatan
                  </label>
                  <p className="text-dark dark:text-white">{profile.kepegawaian?.nama_jabatan || '-'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                    Golongan
                  </label>
                  <p className="text-dark dark:text-white">{profile.kepegawaian?.id_golongan || '-'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                    Pangkat
                  </label>
                  <p className="text-dark dark:text-white">{profile.kepegawaian?.id_pangkat || '-'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                    TMT CPNS
                  </label>
                  <p className="text-dark dark:text-white">{profile.kepegawaian?.tmt_cpns ? profileService.formatDateForDisplay(profile.kepegawaian.tmt_cpns) : '-'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                    TMT PNS
                  </label>
                  <p className="text-dark dark:text-white">{profile.kepegawaian?.tmt_pns ? profileService.formatDateForDisplay(profile.kepegawaian.tmt_pns) : '-'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                    Masa Kerja
                  </label>
                  <p className="text-dark dark:text-white">{profile.kepegawaian?.masa_kerja ? `${profile.kepegawaian.masa_kerja} tahun` : '-'}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
        </>
      )}

      {/* Edit Profile Modal */}
      <Modal
        isOpen={editModal}
        onClose={() => setEditModal(false)}
        title="Edit Profil Pegawai"
        className="max-w-4xl max-h-[90vh] overflow-y-auto"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Data Diri Section */}
          <div>
            <h3 className="text-lg font-semibold text-dark dark:text-white mb-4">
              Data Diri
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-dark dark:text-white mb-2">
                  NIP
                </label>
                <input
                  type="text"
                  name="nip"
                  value={formData.nip}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-stroke bg-gray-100 px-4 py-3 text-dark outline-none transition focus:border-primary dark:border-dark-3 dark:bg-gray-700 dark:text-gray-400 cursor-not-allowed"
                  readOnly
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-dark dark:text-white mb-2">
                  Nama
                </label>
                <input
                  type="text"
                  name="nama"
                  value={formData.nama}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-stroke bg-white px-4 py-3 text-dark outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-dark dark:text-white mb-2">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-stroke bg-white px-4 py-3 text-dark outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-dark dark:text-white mb-2">
                  Tempat Lahir
                </label>
                <input
                  type="text"
                  name="tempatLahir"
                  value={formData.tempatLahir}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-stroke bg-white px-4 py-3 text-dark outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-dark dark:text-white mb-2">
                  Tanggal Lahir
                </label>
                <input
                  type="date"
                  name="tanggalLahir"
                  value={formData.tanggalLahir}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-stroke bg-white px-4 py-3 text-dark outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-dark dark:text-white mb-2">
                  No. KTP
                </label>
                <input
                  type="text"
                  name="noKTP"
                  value={formData.noKTP}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-stroke bg-white px-4 py-3 text-dark outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-dark dark:text-white mb-2">
                  Agama
                </label>
                <select
                  name="agama"
                  value={formData.agama}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-stroke bg-white px-4 py-3 text-dark outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:text-white"
                >
                  <option value="Islam">Islam</option>
                  <option value="Kristen">Kristen</option>
                  <option value="Katolik">Katolik</option>
                  <option value="Hindu">Hindu</option>
                  <option value="Budha">Budha</option>
                  <option value="Konghucu">Konghucu</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-dark dark:text-white mb-2">
                  Alamat
                </label>
                <textarea
                  name="alamat"
                  value={formData.alamat}
                  onChange={handleChange}
                  rows={3}
                  className="w-full rounded-lg border border-stroke bg-white px-4 py-3 text-dark outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-dark dark:text-white mb-2">
                  No. Handphone
                </label>
                <input
                  type="tel"
                  name="noHandphone"
                  value={formData.noHandphone}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-stroke bg-white px-4 py-3 text-dark outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:text-white"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-stroke dark:border-dark-3">
            <button
              type="button"
              onClick={() => setEditModal(false)}
              className="rounded-lg border border-stroke bg-white px-4 py-2 text-sm font-medium text-dark transition hover:bg-gray-50 dark:border-dark-3 dark:bg-dark-2 dark:text-white dark:hover:bg-dark-3"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-opacity-90 disabled:opacity-50"
            >
              {saving ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Photo Modal */}
      <Modal
        isOpen={photoModal}
        onClose={() => {
          setPhotoModal(false);
          setSelectedPhoto(null);
          setPhotoPreview("");
        }}
        title="Ubah Foto Profil"
        className="max-w-md"
      >
        <div className="space-y-4">
          <div className="flex justify-center">
            <img
              src={photoPreview || formatImageUrl(profile?.foto || "")}
              alt="Profile Preview"
              className="w-32 h-32 rounded-full object-cover border-4 border-gray-200 dark:border-dark-3"
              onError={(e) => {
                console.error("Modal image failed to load:", photoPreview || formatImageUrl(profile?.foto || ""));
                (e.target as HTMLImageElement).src = "/images/user/user.jpg";
              }}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-dark dark:text-white mb-2">
              Pilih Foto Baru
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="w-full rounded-lg border border-stroke bg-white px-4 py-3 text-dark outline-none transition focus:border-primary dark:border-dark-3 dark:bg-dark-2 dark:text-white"
            />
          </div>

          {selectedPhoto && (
            <div className="text-sm text-gray-600 dark:text-gray-400">
              <p>File: {selectedPhoto.name}</p>
              <p>Ukuran: {(selectedPhoto.size / 1024 / 1024).toFixed(2)} MB</p>
              <p>Tipe: {selectedPhoto.type}</p>
            </div>
          )}

          <div className="text-sm text-gray-500 dark:text-gray-400">
            <p>Format: JPG, PNG</p>
            <p>Ukuran maksimal: 2MB</p>
            <p>Resolusi yang disarankan: 300x300px</p>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              onClick={() => {
                setPhotoModal(false);
                setSelectedPhoto(null);
                setPhotoPreview("");
              }}
              className="rounded-lg border border-stroke bg-white px-4 py-2 text-sm font-medium text-dark transition hover:bg-gray-50 dark:border-dark-3 dark:bg-dark-2 dark:text-white dark:hover:bg-dark-3"
            >
              Batal
            </button>
            <button
              onClick={handlePhotoUpload}
              disabled={!selectedPhoto || uploadingPhoto}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-opacity-90 disabled:opacity-50"
            >
              {uploadingPhoto ? "Mengupload..." : "Upload Foto"}
            </button>
          </div>
        </div>
      </Modal>

      {/* Success Modal */}
      <SuccessModal
        isOpen={successModal.isOpen}
        onClose={handleSuccessModalClose}
        title={successModal.title}
        message={successModal.message}
      />

      {/* Warning Modal */}
      {warningModal.isOpen && createPortal(
        <div 
          className="fixed inset-0"
          style={{ zIndex: 99999, isolation: "isolate" }}
        >
          <div
            className="absolute inset-0 bg-black bg-opacity-60 backdrop-blur-sm"
            onClick={() => setWarningModal({ isOpen: false, title: "", message: "" })}
            style={{ pointerEvents: "auto" }}
          />
          
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4 shadow-2xl pointer-events-auto">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900 rounded-full flex items-center justify-center mr-4">
                  <svg className="w-6 h-6 text-yellow-600 dark:text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-4.964 0h.015" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{warningModal.title}</h3>
                </div>
              </div>
              
              <div className="mb-6">
                <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                  <p className="text-sm text-yellow-800 dark:text-yellow-300">{warningModal.message}</p>
                </div>
              </div>
              
              <div className="flex justify-end">
                <button
                  onClick={() => setWarningModal({ isOpen: false, title: "", message: "" })}
                  className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors"
                >
                  OK
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
