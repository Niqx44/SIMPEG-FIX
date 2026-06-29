import { apiClient } from './apiClient';

export interface UserArsipDigital {
  id_arsip: number;
  id_pegawai: number;
  id_jenis_arsip: number;
  file: string;
  id_status: number;
  approved_by: number;
  approved_at?: string;
  approval_note: string;
  c_date: string;
  u_date: string;
  deleted_at?: string;
  jenis_arsip_nama: string;
  status_kode: string;
  status_nama: string;
}

export interface JenisArsip {
  id: number;
  nama: string;
  created_at: string;
  updated_at: string;
}

export interface CreateUserArsipDigitalRequest {
  id_pegawai: number;
  id_jenis_arsip: number;
  file: string;
}

export interface UpdateUserArsipDigitalRequest {
  id_jenis_arsip: number;
  file: string;
}

export interface UploadResponse {
  file_url: string;
  message: string;
}

class UserArsipDigitalService {
  private baseUrl = '';

  async getByPegawaiId(pegawaiId: number): Promise<UserArsipDigital[]> {
    const response = await apiClient.get(`${this.baseUrl}/pegawai/${pegawaiId}/user-arsip-digital`);
    return response.data.data || response.data || [];
  }

  async create(pegawaiId: number, data: CreateUserArsipDigitalRequest): Promise<UserArsipDigital> {
    const response = await apiClient.post(`${this.baseUrl}/pegawai/${pegawaiId}/user-arsip-digital`, data);
    return response.data.data || response.data;
  }

  async update(id: number, data: UpdateUserArsipDigitalRequest): Promise<UserArsipDigital> {
    const response = await apiClient.put(`${this.baseUrl}/pegawai/user-arsip-digital/${id}`, data);
    return response.data.data || response.data;
  }

  async delete(id: number): Promise<void> {
    await apiClient.delete(`${this.baseUrl}/pegawai/user-arsip-digital/${id}`);
  }

  async getAllJenisArsip(): Promise<JenisArsip[]> {
    const response = await apiClient.get(`${this.baseUrl}/jenis-arsip`);
    return response.data.data || response.data || [];
  }

  async uploadFile(file: File): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post(`${this.baseUrl}/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data.data || response.data;
  }

  getFileUrl(filePath: string): string {
    if (!filePath) return '';
    if (filePath.startsWith('http')) return filePath;
    
    // Use MinIO endpoint
    const minioEndpoint = process.env.NEXT_PUBLIC_MINIO_ENDPOINT || 'http://localhost:9000';
    const bucketName = process.env.NEXT_PUBLIC_MINIO_BUCKET_NAME || 'simpeg-files';
    return `${minioEndpoint}/${bucketName}/${filePath}`;
  }
}

export const userArsipDigitalService = new UserArsipDigitalService();
