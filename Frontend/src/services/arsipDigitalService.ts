import { apiClient } from './apiClient';
import { FileService } from './fileService';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface ArsipDigital {
  id_arsip: number;
  id_pegawai: number;
  id_jenis_arsip: number;
  file: string;
  id_status: number;
  deleted_at?: string;
  approved_by: number;
  approved_at?: string;
  approval_note: string;
  c_date: string;
  u_date: string;
  jenis_arsip_nama: string;
  status_kode: string;
  status_nama: string;
  nip: string;
  nama_pegawai: string;
}

export interface JenisArsip {
  id: number;
  nama: string;
  created_at: string;
  updated_at: string;
}

export interface CreateArsipDigitalRequest {
  id_pegawai: number;
  id_jenis_arsip: number;
  file?: string;
}

export interface UpdateArsipDigitalRequest {
  id_jenis_arsip: number;
  file?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const arsipDigitalService = {
  // Get arsip digital by pegawai ID
  getByPegawaiId: async (pegawaiId: number): Promise<ArsipDigital[]> => {
    const response = await apiClient.get(`/pegawai/${pegawaiId}/arsip-digital`);
    return response.data.data || [];
  },

  // Get arsip digital by ID
  getById: async (id: number): Promise<ArsipDigital> => {
    const response = await apiClient.get(`/arsip-digital/${id}`);
    return response.data.data;
  },

  // Create new arsip digital
  create: async (data: CreateArsipDigitalRequest): Promise<ArsipDigital> => {
    const response = await apiClient.post('/arsip-digital', data);
    return response.data.data;
  },

  // Update arsip digital
  update: async (id: number, data: UpdateArsipDigitalRequest): Promise<ArsipDigital> => {
    const response = await apiClient.put(`/arsip-digital/${id}`, data);
    return response.data.data;
  },

  // Delete arsip digital
  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/arsip-digital/${id}`);
  },

  // Upload file
  uploadFile: async (file: File): Promise<string> => {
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
  },

  // Get file URL
  getFileUrl: (filePath: string): string => {
    if (!filePath) return '';
    if (filePath.startsWith('http')) return filePath;
    
    // Use MinIO endpoint
    const minioEndpoint = process.env.NEXT_PUBLIC_MINIO_ENDPOINT || 'http://localhost:9000';
    const bucketName = process.env.NEXT_PUBLIC_MINIO_BUCKET_NAME || 'simpeg-files';
    return `${minioEndpoint}/${bucketName}/${filePath}`;
  },

  // Get all jenis arsip
  getAllJenisArsip: async (): Promise<JenisArsip[]> => {
    const response = await apiClient.get('/jenis-arsip');
    return response.data.data;
  },

  // Get jenis arsip by ID
  getJenisArsipById: async (id: number): Promise<JenisArsip> => {
    const response = await apiClient.get(`/jenis-arsip/${id}`);
    return response.data.data;
  },

  // Approval methods
  getPending: async (): Promise<ArsipDigital[]> => {
    const response = await apiClient.get<ApiResponse<ArsipDigital[]>>(
      '/approval/arsip'
    );
    return response.data.data || [];
  },

  approve: async (id: number, note?: string): Promise<void> => {
    await apiClient.post(`/approval/arsip/${id}/approve`, {
      note: note || ''
    });
  },

  reject: async (id: number, note?: string): Promise<void> => {
    await apiClient.post(`/approval/arsip/${id}/reject`, {
      note: note || ''
    });
  },

  sendNotification: async (id: number, idPegawai: number, judul: string, deskripsi: string): Promise<void> => {
    await apiClient.post(`/approval/arsip/${id}/notification`, {
      id_pegawai: idPegawai,
      judul,
      deskripsi
    });
  },
};
