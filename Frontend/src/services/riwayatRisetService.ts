import { apiClient } from "./apiClient";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface RiwayatRiset {
  id_riset: number;
  id_pegawai: number;
  publikasi: string;
  tingkat: string;
  jenis: string;
  instansi: string;
  sumber_dana: string;
  ket: string;
  tgl_awal: string;
  tgl_akhir: string;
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

export interface CreateRiwayatRisetRequest {
  id_pegawai: number;
  publikasi: string;
  tingkat: string;
  jenis: string;
  instansi: string;
  sumber_dana: string;
  ket: string;
  tgl_awal: string;
  tgl_akhir: string;
  file: string;
  catatan: string;
}

export interface UpdateRiwayatRisetRequest {
  publikasi: string;
  tingkat: string;
  jenis: string;
  instansi: string;
  sumber_dana: string;
  ket: string;
  tgl_awal: string;
  tgl_akhir: string;
  file: string;
  catatan: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

class RiwayatRisetService {
  // Get all riwayat riset by pegawai ID
  async getByPegawaiId(pegawaiId: number): Promise<RiwayatRiset[]> {
    const response = await apiClient.get<ApiResponse<RiwayatRiset[]>>(
      `/pegawai/${pegawaiId}/riwayat-riset` 
    );
    return response.data.data || [];
  }

  // Get riwayat riset by ID
  async getById(id: number): Promise<RiwayatRiset> {
    const response = await apiClient.get<ApiResponse<RiwayatRiset>>(
      `/riwayat-riset/${id}`
    );
    return response.data.data;
  }

  // Create new riwayat riset
  async create(pegawaiId: number, data: CreateRiwayatRisetRequest): Promise<RiwayatRiset> {
    // Set id_pegawai in data if not provided
    const requestData = {
      ...data,
      id_pegawai: data.id_pegawai || pegawaiId
    };
    
    const response = await apiClient.post<ApiResponse<RiwayatRiset>>(
      `/pegawai/${pegawaiId}/riwayat-riset`,
      requestData
    );
    return response.data.data;
  }

  // Update riwayat riset
  async update(id: number, data: UpdateRiwayatRisetRequest): Promise<RiwayatRiset> {
    const response = await apiClient.put<ApiResponse<RiwayatRiset>>(
      `/riwayat-riset/${id}`,
      data
    );
    return response.data.data;
  }

  // Delete riwayat riset
  async delete(id: number): Promise<void> {
    await apiClient.delete(`/riwayat-riset/${id}`);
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
  async getPending(): Promise<RiwayatRiset[]> {
    const response = await apiClient.get<ApiResponse<RiwayatRiset[]>>(
      '/approval/riwayat-riset'
    );
    return response.data.data || [];
  }

  async approve(id: number, note?: string): Promise<void> {
    await apiClient.post(`/approval/riwayat-riset/${id}/approve`, {
      note: note || ''
    });
  }

  async reject(id: number, note?: string): Promise<void> {
    await apiClient.post(`/approval/riwayat-riset/${id}/reject`, {
      note: note || ''
    });
  }

  async sendNotification(id: number, idPegawai: number, judul: string, deskripsi: string): Promise<void> {
    await apiClient.post(`/approval/riwayat-riset/${id}/notification`, {
      id_pegawai: idPegawai,
      judul,
      deskripsi
    });
  }
}

export const riwayatRisetService = new RiwayatRisetService();
