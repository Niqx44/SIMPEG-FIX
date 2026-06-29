import axios, { AxiosInstance, AxiosResponse, isAxiosError } from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

// API Response interface
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data: T;
}

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
  timeout: 10000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include auth token
apiClient.interceptors.request.use(
  (config) => {
    config.withCredentials = true;
    
    console.log('Making API call to:', config.url);
    console.log('Request data:', config.data);
    
    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => {
    console.log('Raw axios response:', response);
    console.log('Response data:', response.data);
    return response;
  },
  (error) => {
    // Check if this is a duplicate NIP error - don't log it
    const isDuplicateNIPError = 
      (error.response?.status === 409) ||
      (error.response?.status === 400 && error.response?.data?.message?.includes('NIP')) ||
      (error.message?.includes('duplicate key value violates unique constraint')) ||
      (error.message?.includes('t_pegawai_nip_key'));
    
    if (!isDuplicateNIPError) {
      console.error('Response interceptor error:', error);
    }
    
    if (error.response?.status === 401) {
      // Token expired or invalid - redirect to sign-in.
      localStorage.removeItem('token');
      window.location.href = '/auth/sign-in';
    }
    
    return Promise.reject(error);
  }
);

// Pegawai interfaces
export interface Pegawai {
  id_pegawai: number;
  nip: string;
  nama: string;
  email: string;
  no_hp: string;
  jk: string;
  no_karpeg: string;
  tmt_cpns: string;
  tmt_pns: string;
  tmp_lahir: string;
  tgl_lahir: string;
  no_ktp: string;
  agama: string;
  alamat: string;
  nidn: string;
  status_pegawai: string;
  jenis_kepegawaian: string;
  jenis_ketenagaan: string;
  pendidikan_terakhir: string;
  is_active: boolean;
  status_detail?: StatusPegawai;
  created_at: string;
  updated_at: string;
}

export interface StatusPegawai {
  id_status: number;
  nama_status: string;
  kategori: string;
  deskripsi: string;
  created_at: string;
  updated_at: string;
}

export interface CreatePegawaiRequest {
  nip: string;
  nama: string;
  email: string;
  no_hp?: string;
  foto?: string;
  nik?: string;
  no_ktp?: string;
  npwp?: string;
  nidn?: string;
  jk?: string;
  tgl_lahir: string;
  tmp_lahir: string;
  agama?: string;
  alamat?: string;
  status_pegawai: string;
  jenis_kepegawaian: string;
  jenis_ketenagaan?: string;
  pendidikan_terakhir?: string;
  no_karpeg?: string;
  tmt_cpns?: string;
  tmt_pns?: string;
}

export interface UpdatePegawaiRequest {
  nip: string;
  nama: string;
  email: string;
  no_hp?: string;
  jk?: string;
  no_karpeg?: string;
  tmt_cpns?: string;
  tmt_pns?: string;
  tmp_lahir: string;
  tgl_lahir: string;
  no_ktp?: string;
  agama?: string;
  alamat?: string;
  nidn?: string;
  status_pegawai: string;
  jenis_kepegawaian: string;
  jenis_ketenagaan?: string;
  pendidikan_terakhir?: string;
  foto?: string;
}

export interface CreatePegawaiResponse {
  id_pegawai: number;
  nip: string;
  nama: string;
  email: string;
  status_pegawai: string;
  created_at: string;
}

// Pegawai Service Class
class PegawaiService {
  // Get all pegawai
  async getAllPegawai(): Promise<ApiResponse<{ pegawai_list: Pegawai[], total: number }>> {
    const response = await apiClient.get('/pegawai');
    return response.data;
  }

  // Get pegawai by ID
  async getPegawaiById(id: number): Promise<Pegawai> {
    const response = await apiClient.get(`/pegawai/${id}`);
    return response.data;
  }

  // Get pegawai by NIP
  async getPegawaiByNIP(nip: string): Promise<Pegawai> {
    const response = await apiClient.get(`/pegawai/nip/${nip}`);
    // Handle both response formats: direct data or wrapped in data property
    if (response.data.data) {
      return response.data.data;
    }
    return response.data;
  }

  // Check if NIP exists (returns null if not found, doesn't throw)
  async checkNIPExists(nip: string): Promise<Pegawai | null> {
    // Use native fetch to avoid axios interceptor throwing errors
    const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';
    const response = await fetch(`${baseURL}/pegawai/nip/${nip}`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (response.ok) {
      const data = await response.json();
      return data;
    }
    
    // Return null for any error (404 = NIP not found, which is expected)
    return null;
  }

  // Create new pegawai
  async createPegawai(request: CreatePegawaiRequest): Promise<CreatePegawaiResponse> {
    console.log('=== CREATE PEGAWAI DEBUG ===');
    console.log('Request payload:', request);
    
    try {
      // Use pegawai endpoint (now using pegawai-full handler)
      const response = await apiClient.post<ApiResponse<CreatePegawaiResponse>>('/pegawai', request);
      console.log('Create pegawai response:', response.data);
      return response.data.data;
    } catch (error: any) {
      console.error('Create pegawai error:', error);
      throw error;
    }
  }

  // Update pegawai
  async updatePegawai(id: number, request: Partial<CreatePegawaiRequest>): Promise<Pegawai> {
    const response = await apiClient.put(`/pegawai/${id}`, request);
    return response.data;
  }

  // Update pegawai by NIP
  async updatePegawaiByNIP(nip: string, request: UpdatePegawaiRequest): Promise<Pegawai> {
    try {
      const response = await apiClient.put(`/pegawai/nip/${nip}`, request);
      return response.data;
    } catch (error) {
      if (isAxiosError(error)) {
        // Handle duplicate NIP error silently
        if (error.response?.status === 400 || error.response?.status === 409) {
          const errorMessage = error.response.data?.message || 'NIP sudah terdaftar. Mohon gunakan NIP lain.';
          throw new Error(errorMessage);
        }
        
        // Check if the error message contains database constraint violation
        const errorMessage = error.message || '';
        if (errorMessage.includes('duplicate key value violates unique constraint') || 
            errorMessage.includes('t_pegawai_nip_key')) {
          throw new Error('NIP sudah terdaftar. Mohon gunakan NIP lain.');
        }
        
        // For other errors, re-throw without console logs
        throw error;
      }
      
      // For non-axios errors, re-throw without console logs
      throw error;
    }
  }

  // Delete pegawai
  async deletePegawai(id: number): Promise<void> {
    await apiClient.delete(`/pegawai/${id}`);
  }

  // Reset password
  async resetPassword(id: number, newPassword: string): Promise<void> {
    await apiClient.post(`/pegawai/${id}/reset-password`, { password: newPassword });
  }

  // Change pegawai status
  async changePegawaiStatus(id: number, request: any): Promise<any> {
    const response = await apiClient.post(`/pegawai/${id}/status`, request);
    return response.data;
  }

  // Upload file (for foto pegawai)
  async uploadFile(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post<ApiResponse<{ file_url: string }>>(
      '/upload',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    if (!response.data.success) {
      throw new Error(response.data.message);
    }

    return response.data.data.file_url;
  }

  // Get pegawai pensiun data
  async getPegawaiPensiun(): Promise<any[]> {
    console.log('=== GET PEGAWAI PENSIUN DEBUG ===');
    console.log('Base URL:', process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001');
    console.log('Endpoint: /pegawai/pensiun');
    
    const response = await apiClient.get('/pegawai/pensiun');
    console.log('Pensiun response:', response.data);
    return response.data.data || [];
  }

  // Update pegawai status (for pensiun to aktif)
  async updatePegawaiStatus(id: number, idStatusDetail: number): Promise<void> {
    await apiClient.put(`/pegawai/${id}/status`, {
      id_status_detail: idStatusDetail
    });
  }

  // Get file URL
  getFileUrl(filePath: string): string {
    if (!filePath) return '';
    if (filePath.startsWith('http')) return filePath;
    return `${API_BASE_URL}/uploads/${filePath}`;
  }
}

export const pegawaiService = new PegawaiService();
