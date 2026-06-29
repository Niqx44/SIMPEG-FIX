import { apiClient } from "./apiClient";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface RiwayatKGB {
  id_rikgb: number;
  id_pegawai: number;
  tgl_kgb: string;
  masa_kerja: string;
  file: string;
  catatan: string;
  id_status: number;
  deleted_at?: string;
  approved_by: number;
  approved_at?: string;
  approval_note: string;
  status_kode: string;
  status_nama: string;
  nip: string;
  nama_pegawai: string;
}

export interface CreateRiwayatKGBRequest {
  id_pegawai: number;
  tgl_kgb: string;
  masa_kerja: string;
  file: string;
  catatan: string;
}

export interface UpdateRiwayatKGBRequest {
  tgl_kgb: string;
  masa_kerja: string;
  file: string;
  catatan: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

class RiwayatKGBService {
  // Get all riwayat KGB by pegawai ID
  async getByPegawaiId(pegawaiId: number): Promise<RiwayatKGB[]> {
    const response = await apiClient.get<ApiResponse<RiwayatKGB[]>>(
      `/pegawai/${pegawaiId}/riwayat-kgb` 
    );
    return response.data.data || [];
  }

  // Get riwayat KGB by ID
  async getById(id: number): Promise<RiwayatKGB> {
    const response = await apiClient.get<ApiResponse<RiwayatKGB>>(
      `/riwayat-kgb/${id}`
    );
    return response.data.data;
  }

  // Create new riwayat KGB
  async create(pegawaiId: number, data: CreateRiwayatKGBRequest): Promise<RiwayatKGB> {
    // Set id_pegawai in data if not provided
    const requestData = {
      ...data,
      id_pegawai: data.id_pegawai || pegawaiId
    };
    
    const response = await apiClient.post<ApiResponse<RiwayatKGB>>(
      `/pegawai/${pegawaiId}/riwayat-kgb`,
      requestData
    );
    return response.data.data;
  }

  // Update riwayat KGB
  async update(id: number, data: UpdateRiwayatKGBRequest): Promise<RiwayatKGB> {
    const response = await apiClient.put<ApiResponse<RiwayatKGB>>(
      `/riwayat-kgb/${id}`,
      data
    );
    return response.data.data;
  }

  // Delete riwayat KGB
  async delete(id: number): Promise<void> {
    await apiClient.delete(`/riwayat-kgb/${id}`);
  }

  // Upload file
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

  // Get file URL
  getFileUrl(filePath: string): string {
    if (!filePath) return '';
    if (filePath.startsWith('http')) return filePath;
    
    // Use MinIO endpoint
    const minioEndpoint = process.env.NEXT_PUBLIC_MINIO_ENDPOINT || 'http://localhost:9000';
    const bucketName = process.env.NEXT_PUBLIC_MINIO_BUCKET_NAME || 'simpeg-files';
    return `${minioEndpoint}/${bucketName}/${filePath}`;
  }

  // Approval methods
  async getPending(): Promise<RiwayatKGB[]> {
    const response = await apiClient.get<ApiResponse<RiwayatKGB[]>>(
      '/approval/riwayat-kgb'
    );
    return response.data.data || [];
  }

  async approve(id: number, note?: string): Promise<void> {
    await apiClient.post(`/approval/riwayat-kgb/${id}/approve`, {
      note: note || ''
    });
  }

  async reject(id: number, note?: string): Promise<void> {
    await apiClient.post(`/approval/riwayat-kgb/${id}/reject`, {
      note: note || ''
    });
  }

  async sendNotification(id: number, idPegawai: number, judul: string, deskripsi: string): Promise<void> {
    await apiClient.post(`/approval/riwayat-kgb/${id}/notification`, {
      id_pegawai: idPegawai,
      judul,
      deskripsi
    });
  }
}

export const riwayatKGBService = new RiwayatKGBService();
