import axios, { AxiosInstance, AxiosResponse } from 'axios';

// API Response interface
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data: T;
}

// Create axios instance
const createApiClient = (): AxiosInstance => {
  const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
  
  const client = axios.create({
    baseURL,
    timeout: 10000,
    withCredentials: true,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Request interceptor to add auth token
  client.interceptors.request.use(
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

  // Response interceptor for error handling
  client.interceptors.response.use(
    (response: AxiosResponse) => {
      return response;
    },
    (error: any) => {
      // Handle 401 Unauthorized
      if (error.response?.status === 401) {
        window.location.href = '/auth/sign-in';
      }
      
      return Promise.reject(error);
    }
  );

  return client;
};

export const apiClient = createApiClient();

export interface StatusPegawai {
  id_status: number;
  nama_status: string;
  kategori: 'AKTIF' | 'TIDAK_AKTIF';
  deskripsi: string;
  created_at: string;
  updated_at: string;
}

export interface StatusChangeRequest {
  id_status: number;
  tanggal_mulai: string;
  tanggal_selesai?: string;
  keterangan?: string;
}

export interface StatusChangeResponse {
  id_riwayat: number;
  id_pegawai: number;
  status_lama: string;
  status_baru: string;
  tanggal_mulai: string;
  keterangan: string;
  changed_at: string;
}

export interface RiwayatStatus {
  id_riwayat: number;
  id_pegawai: number;
  id_status: number;
  tanggal_mulai: string;
  tanggal_selesai?: string;
  keterangan?: string;
  created_by: number;
  created_at: string;
  status_detail: StatusPegawai;
}

export interface PegawaiWithStatus {
  id_pegawai: number;
  nip: string;
  nama: string;
  email: string;
  no_hp: string;
  is_active: boolean;
  status_pegawai: string;
  status_detail: StatusPegawai;
  status_history: RiwayatStatus[];
  status_changed_at: string;
  created_at: string;
  updated_at: string;
}

export interface GetAllStatusResponse {
  success: boolean;
  message: string;
  data: {
    status_list: StatusPegawai[];
    total: number;
  };
}

export interface BulkStatusChangeRequest {
  pegawai_ids: number[];
  id_status: number;
  tanggal_mulai: string;
  tanggal_selesai?: string;
  keterangan?: string;
}

export interface BulkStatusChangeResponse {
  success_count: number;
  error_count: number;
  results: StatusChangeResponse[];
  errors: string[];
}

class StatusService {
  // Get all status options
  async getAllStatus(kategori?: string): Promise<GetAllStatusResponse> {
    const params = kategori ? `?kategori=${kategori}` : '';
    console.log(`Making API call to: /status${params}`);
    
    try {
      const axiosResponse = await apiClient.get(`/status${params}`);
      console.log('Raw axios response:', axiosResponse);
      console.log('Response data:', axiosResponse.data);
      
      // The axios response data is the full API response
      const apiResponse = axiosResponse.data;
      return apiResponse; // Return the full response (not nested)
    } catch (error) {
      console.error('API call failed:', error);
      throw error;
    }
  }

  // Get active status options
  async getActiveStatusOptions(): Promise<GetAllStatusResponse> {
    const response = await apiClient.get<GetAllStatusResponse>('/status/active');
    return response.data;
  }

  // Get inactive status options
  async getInactiveStatusOptions(): Promise<GetAllStatusResponse> {
    const response = await apiClient.get<GetAllStatusResponse>('/status/inactive');
    return response.data;
  }

  // Get status by ID
  async getStatusById(id: number): Promise<StatusPegawai> {
    const response = await apiClient.get<StatusPegawai>(`/status/${id}`);
    return response.data;
  }

  // Change pegawai status
  async changePegawaiStatus(id: number, request: StatusChangeRequest): Promise<StatusChangeResponse> {
    console.log(`=== STATUS CHANGE DEBUG ===`);
    console.log(`Making status change API call to: /pegawai/${id}/status`);
    console.log('Request payload:', JSON.stringify(request, null, 2));
    console.log('Request type:', typeof request);
    console.log('Request keys:', Object.keys(request));
    console.log('Request id:', id);
    console.log('Request id_status:', request.id_status);
    console.log('Request tanggal_mulai:', request.tanggal_mulai);
    console.log('Request keterangan:', request.keterangan);
    
    try {
      const response = await apiClient.post<StatusChangeResponse>(`/pegawai/${id}/status`, request);
      console.log('Status change response:', response);
      console.log('Response data:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('=== STATUS CHANGE ERROR ===');
      console.error('Status change API failed:', error);
      console.error('Error details:', error?.message || 'Unknown error');
      console.error('Error config:', error?.config);
      console.error('Error response:', error?.response?.data);
      console.error('Error status:', error?.response?.status);
      console.error('Error status text:', error?.response?.statusText);
      console.error('Full error:', error);
      throw error;
    }
  }

  // Get pegawai status history
  async getPegawaiStatusHistory(id: number): Promise<RiwayatStatus[]> {
    const response = await apiClient.get<RiwayatStatus[]>(`/pegawai/${id}/status-history`);
    return response.data;
  }

  // Get pegawai with status
  async getPegawaiWithStatus(id: number): Promise<PegawaiWithStatus> {
    const response = await apiClient.get<PegawaiWithStatus>(`/pegawai/${id}/status`);
    return response.data;
  }

  // Bulk change pegawai status
  async bulkChangePegawaiStatus(request: BulkStatusChangeRequest): Promise<BulkStatusChangeResponse> {
    const response = await apiClient.post<BulkStatusChangeResponse>('/pegawai/bulk-status', request);
    return response.data;
  }
}

export const statusService = new StatusService();
