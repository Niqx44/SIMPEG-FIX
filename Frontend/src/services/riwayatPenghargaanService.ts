import { apiClient } from "./apiClient";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface RiwayatPenghargaan {
  id_ripeng: number;
  id_pegawai: number;
  penghargaan: string;
  tingkat: string;
  penyelenggara: string;
  tgl: string;
  no_penghargaan: string;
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

export interface CreateRiwayatPenghargaanRequest {
  id_pegawai: number;
  penghargaan: string;
  tingkat: string;
  penyelenggara: string;
  tgl: string;
  no_penghargaan: string;
  ket: string;
  file: string;
  catatan: string;
}

export interface UpdateRiwayatPenghargaanRequest {
  penghargaan: string;
  tingkat: string;
  penyelenggara: string;
  tgl: string;
  no_penghargaan: string;
  ket: string;
  file: string;
  catatan: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

class RiwayatPenghargaanService {
  // Get all riwayat penghargaan by pegawai ID
  async getByPegawaiId(pegawaiId: number): Promise<RiwayatPenghargaan[]> {
    const response = await apiClient.get<ApiResponse<RiwayatPenghargaan[]>>(
      `/pegawai/${pegawaiId}/riwayat-penghargaan` 
    );
    return response.data.data || [];
  }

  // Get riwayat penghargaan by ID
  async getById(id: number): Promise<RiwayatPenghargaan> {
    const response = await apiClient.get<ApiResponse<RiwayatPenghargaan>>(
      `/riwayat-penghargaan/${id}`
    );
    return response.data.data;
  }

  // Create new riwayat penghargaan
  async create(pegawaiId: number, data: CreateRiwayatPenghargaanRequest): Promise<RiwayatPenghargaan> {
    // Set id_pegawai in data if not provided
    const requestData = {
      ...data,
      id_pegawai: data.id_pegawai || pegawaiId
    };
    
    const response = await apiClient.post<ApiResponse<RiwayatPenghargaan>>(
      `/pegawai/${pegawaiId}/riwayat-penghargaan`,
      requestData
    );
    return response.data.data;
  }

  // Update riwayat penghargaan
  async update(id: number, data: UpdateRiwayatPenghargaanRequest): Promise<RiwayatPenghargaan> {
    const response = await apiClient.put<ApiResponse<RiwayatPenghargaan>>(
      `/riwayat-penghargaan/${id}`,
      data
    );
    return response.data.data;
  }

  // Delete riwayat penghargaan
  async delete(id: number): Promise<void> {
    await apiClient.delete(`/riwayat-penghargaan/${id}`);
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
  async getPending(): Promise<RiwayatPenghargaan[]> {
    const response = await apiClient.get<ApiResponse<RiwayatPenghargaan[]>>(
      '/approval/riwayat-penghargaan'
    );
    return response.data.data || [];
  }

  async approve(id: number, note?: string): Promise<void> {
    await apiClient.post(`/approval/riwayat-penghargaan/${id}/approve`, {
      note: note || ''
    });
  }

  async reject(id: number, note?: string): Promise<void> {
    await apiClient.post(`/approval/riwayat-penghargaan/${id}/reject`, {
      note: note || ''
    });
  }

  async sendNotification(id: number, idPegawai: number, judul: string, deskripsi: string): Promise<void> {
    await apiClient.post(`/approval/riwayat-penghargaan/${id}/notification`, {
      id_pegawai: idPegawai,
      judul,
      deskripsi
    });
  }
}

export const riwayatPenghargaanService = new RiwayatPenghargaanService();
