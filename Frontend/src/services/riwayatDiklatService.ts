import { apiClient } from "./apiClient";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface RiwayatDiklat {
  id_diklat: number;
  id_pegawai: number;
  jenis_diklat: string;
  diklat: string;
  tgl_awal: string;
  tgl_akhir: string;
  penyelenggara: string;
  no_sk: string;
  lokasi: string;
  ket: string;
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

export interface CreateRiwayatDiklatRequest {
  id_pegawai: number;
  jenis_diklat: string;
  diklat: string;
  tgl_awal: string;
  tgl_akhir: string;
  penyelenggara: string;
  no_sk: string;
  lokasi: string;
  ket: string;
  file: string;
  catatan: string;
}

export interface UpdateRiwayatDiklatRequest {
  jenis_diklat: string;
  diklat: string;
  tgl_awal: string;
  tgl_akhir: string;
  penyelenggara: string;
  no_sk: string;
  lokasi: string;
  ket: string;
  file: string;
  catatan: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

class RiwayatDiklatService {
  // Get all riwayat diklat by pegawai ID
  async getByPegawaiId(pegawaiId: number): Promise<RiwayatDiklat[]> {
    const response = await apiClient.get<ApiResponse<RiwayatDiklat[]>>(
      `/pegawai/${pegawaiId}/riwayat-diklat` 
    );
    return response.data.data || [];
  }

  // Get riwayat diklat by ID
  async getById(id: number): Promise<RiwayatDiklat> {
    const response = await apiClient.get<ApiResponse<RiwayatDiklat>>(
      `/riwayat-diklat/${id}`
    );
    return response.data.data;
  }

  // Create new riwayat diklat
  async create(pegawaiId: number, data: CreateRiwayatDiklatRequest): Promise<RiwayatDiklat> {
    // Set id_pegawai in data if not provided
    const requestData = {
      ...data,
      id_pegawai: data.id_pegawai || pegawaiId
    };
    
    const response = await apiClient.post<ApiResponse<RiwayatDiklat>>(
      `/pegawai/${pegawaiId}/riwayat-diklat`,
      requestData
    );
    return response.data.data;
  }

  // Update riwayat diklat
  async update(id: number, data: UpdateRiwayatDiklatRequest): Promise<RiwayatDiklat> {
    const response = await apiClient.put<ApiResponse<RiwayatDiklat>>(
      `/riwayat-diklat/${id}`,
      data
    );
    return response.data.data;
  }

  // Delete riwayat diklat
  async delete(id: number): Promise<void> {
    await apiClient.delete(`/riwayat-diklat/${id}`);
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
  async getPending(): Promise<RiwayatDiklat[]> {
    const response = await apiClient.get<ApiResponse<RiwayatDiklat[]>>(
      '/approval/riwayat-diklat'
    );
    return response.data.data || [];
  }

  async approve(id: number, note?: string): Promise<void> {
    await apiClient.post(`/approval/riwayat-diklat/${id}/approve`, {
      note: note || ''
    });
  }

  async reject(id: number, note?: string): Promise<void> {
    await apiClient.post(`/approval/riwayat-diklat/${id}/reject`, {
      note: note || ''
    });
  }

  async sendNotification(id: number, idPegawai: number, judul: string, deskripsi: string): Promise<void> {
    await apiClient.post(`/approval/riwayat-diklat/${id}/notification`, {
      id_pegawai: idPegawai,
      judul,
      deskripsi
    });
  }
}

export const riwayatDiklatService = new RiwayatDiklatService();
