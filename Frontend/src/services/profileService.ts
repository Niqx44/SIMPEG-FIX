import { apiClient, ApiResponse } from './apiClient';

// Profile interfaces matching backend models
export interface ProfileResponse {
  id_pegawai: number;
  nip: string;
  nama: string;
  email: string;
  no_hp: string;
  foto: string;
  nik: string;
  no_ktp: string;
  npwp: string;
  nidn: string;
  jk: string;
  tgl_lahir: string;
  tmp_lahir: string;
  agama: string;
  alamat: string;
  status_pegawai: string;
  id_status_detail: number;
  status_changed_at: string;
  status_changed_by: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  kepegawaian?: KepegawaianProfile;
  pendidikan?: PendidikanProfile[];
  status_detail?: StatusPegawaiDetail;
}

export interface KepegawaianProfile {
  id_kepegawaian: number;
  jenis_kepegawaian: string;
  jenis_asn: string;
  tmt_cpns: string;
  tmt_pns: string;
  masa_kerja: number;
  masa_pensiun: string;
  id_golongan: number;
  tmt_gol: string;
  id_pangkat: number;
  tmt_pangkat: string;
  id_jns_jabatan: number;
  nama_jabatan: string;
}

export interface PendidikanProfile {
  id_pendidikan: number;
  pendidikan: string;
}

export interface StatusPegawaiDetail {
  id_status: number;
  nama_status: string;
  kategori: string;
  deskripsi: string;
  created_at: string;
  updated_at: string;
  is_active: boolean;
}

export interface UpdateProfileRequest {
  nama?: string;
  email?: string;
  no_hp?: string;
  foto?: string;
  nik?: string;
  no_ktp?: string;
  npwp?: string;
  nidn?: string;
  jk?: string;
  tgl_lahir?: string;
  tmp_lahir?: string;
  agama?: string;
  alamat?: string;
}

export interface UpdateKepegawaianRequest {
  jenis_kepegawaian?: string;
  jenis_asn?: string;
  tmt_cpns?: string;
  tmt_pns?: string;
  masa_kerja?: number;
  masa_pensiun?: string;
  id_golongan?: number;
  tmt_gol?: string;
  id_pangkat?: number;
  tmt_pangkat?: string;
  id_jns_jabatan?: number;
  nama_jabatan?: string;
}

class ProfileService {
  // Get full profile data
  async getFullProfile(): Promise<ApiResponse<ProfileResponse>> {
    const response = await apiClient.get('/profile/full');
    return response.data;
  }

  // Get profile data (alternative endpoint)
  async getProfile(): Promise<ApiResponse<ProfileResponse>> {
    const response = await apiClient.get('/profile');
    return response.data;
  }

  // Update profile data
  async updateProfile(request: UpdateProfileRequest): Promise<ApiResponse<ProfileResponse>> {
    const response = await apiClient.put('/profile', request);
    return response.data;
  }

  // Update kepegawaian data
  async updateKepegawaian(request: UpdateKepegawaianRequest): Promise<ApiResponse<ProfileResponse>> {
    const response = await apiClient.put('/profile/kepegawaian', request);
    return response.data;
  }

  // Helper method to format date for backend (YYYY-MM-DD)
  formatDateForBackend(dateString: string): string {
    if (!dateString) return '';
    
    // Handle DD-MM-YYYY format (from frontend date inputs)
    if (dateString.includes('-')) {
      const parts = dateString.split('-');
      if (parts.length === 3) {
        // Convert DD-MM-YYYY to YYYY-MM-DD
        return `${parts[2]}-${parts[1]}-${parts[0]}`;
      }
    }
    
    return dateString;
  }

  // Helper method to format date for frontend (YYYY-MM-DD for input type="date")
  formatDateForFrontend(dateString: string): string {
    if (!dateString) return '';
    
    try {
      const date = new Date(dateString);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    } catch {
      return dateString;
    }
  }

  // Helper method to format date for display (DD-MM-YYYY)
  formatDateForDisplay(dateString: string): string {
    if (!dateString) return '';
    
    try {
      const date = new Date(dateString);
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      return `${day}-${month}-${year}`;
    } catch {
      return dateString;
    }
  }

  // Helper method to validate email
  validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Helper method to validate phone number
  validatePhoneNumber(phone: string): boolean {
    const phoneRegex = /^[0-9]{10,15}$/;
    return phoneRegex.test(phone);
  }

  // Helper method to get agama options
  getAgamaOptions(): { value: string; label: string }[] {
    return [
      { value: 'Islam', label: 'Islam' },
      { value: 'Kristen', label: 'Kristen' },
      { value: 'Katolik', label: 'Katolik' },
      { value: 'Hindu', label: 'Hindu' },
      { value: 'Budha', label: 'Budha' },
      { value: 'Konghucu', label: 'Konghucu' },
    ];
  }

  // Helper method to get gender options
  getGenderOptions(): { value: string; label: string }[] {
    return [
      { value: 'L', label: 'Laki-laki' },
      { value: 'P', label: 'Perempuan' },
    ];
  }

  // Helper method to get jenis kepegawaian options
  getJenisKepegawaianOptions(): { value: string; label: string }[] {
    return [
      { value: 'PNS', label: 'PNS' },
      { value: 'CPNS', label: 'CPNS' },
      { value: 'Honorer', label: 'Honorer' },
      { value: 'Kontrak', label: 'Kontrak' },
      { value: 'Tendik', label: 'Tenaga Kependidikan' },
      { value: 'Dosen', label: 'Dosen' },
    ];
  }

  // Helper method to get jenis ASN options
  getJenisASNOptions(): { value: string; label: string }[] {
    return [
      { value: 'PNS', label: 'PNS' },
      { value: 'PPPK', label: 'PPPK' },
      { value: 'Non-ASN', label: 'Non-ASN' },
    ];
  }
}

export const profileService = new ProfileService();
