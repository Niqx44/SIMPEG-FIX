import { apiClient } from "./apiClient";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface RiwayatJabatan {
  id_rijab: number;
  id_pegawai: number;
  id_jabatan: number;
  id_jenis_jabatan: number;
  kum: number;
  tmt: string;
  file: string;
  catatan: string;
  id_status: number;
  deleted_at?: string;
  approved_by: number;
  approved_at?: string;
  approval_note: string;
  status_kode: string;
  status_nama: string;
  nama_jabatan: string;
  nama_jenis_jabatan: string;
  nip: string;
  nama_pegawai: string;
}

export interface CreateRiwayatJabatanRequest {
  id_pegawai: number;
  id_jabatan: number;
  id_jenis_jabatan: number;
  kum: number;
  tmt: string;
  file: string;
  catatan: string;
}

export interface UpdateRiwayatJabatanRequest {
  id_jabatan: number;
  id_jenis_jabatan: number;
  kum: number;
  tmt: string;
  file: string;
  catatan: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

class RiwayatJabatanService {
  // Get all riwayat jabatan by pegawai ID
  async getByPegawaiId(pegawaiId: number): Promise<RiwayatJabatan[]> {
    const response = await apiClient.get<ApiResponse<RiwayatJabatan[]>>(
      `/pegawai/${pegawaiId}/riwayat-jabatan` 
    );
    return response.data.data || [];
  }

  // Get riwayat jabatan by ID
  async getById(id: number): Promise<RiwayatJabatan> {
    const response = await apiClient.get<ApiResponse<RiwayatJabatan>>(
      `/riwayat-jabatan/${id}`
    );
    return response.data.data;
  }

  // Create new riwayat jabatan
  async create(pegawaiId: number, data: CreateRiwayatJabatanRequest): Promise<RiwayatJabatan> {
    console.log("=== RiwayatJabatanService.create called ===");
    console.log("Pegawai ID:", pegawaiId);
    console.log("Request data:", data);
    console.log("API URL:", `/pegawai/${pegawaiId}/riwayat-jabatan`);
    
    try {
      const response = await apiClient.post<ApiResponse<RiwayatJabatan>>(
        `/pegawai/${pegawaiId}/riwayat-jabatan`,
        data
      );
      console.log("API response:", response);
      console.log("Response data:", response.data);
      return response.data.data;
    } catch (error: any) {
      console.error("API error in create:", error);
      console.error("Error response:", error.response);
      throw error;
    }
  }

  // Update riwayat jabatan
  async update(id: number, data: UpdateRiwayatJabatanRequest): Promise<RiwayatJabatan> {
    const response = await apiClient.put<ApiResponse<RiwayatJabatan>>(
      `/riwayat-jabatan/${id}`,
      data
    );
    return response.data.data;
  }

  // Delete riwayat jabatan
  async delete(id: number): Promise<void> {
    await apiClient.delete(`/riwayat-jabatan/${id}`);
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
  async getPending(): Promise<RiwayatJabatan[]> {
    const response = await apiClient.get<ApiResponse<RiwayatJabatan[]>>(
      '/approval/riwayat-jabatan'
    );
    return response.data.data || [];
  }

  async approve(id: number, note?: string): Promise<void> {
    await apiClient.post(`/approval/riwayat-jabatan/${id}/approve`, {
      note: note || ''
    });
  }

  async reject(id: number, note?: string): Promise<void> {
    await apiClient.post(`/approval/riwayat-jabatan/${id}/reject`, {
      note: note || ''
    });
  }

  async sendNotification(id: number, idPegawai: number, judul: string, deskripsi: string): Promise<void> {
    await apiClient.post(`/approval/riwayat-jabatan/${id}/notification`, {
      id_pegawai: idPegawai,
      judul,
      deskripsi
    });
  }
}

export const riwayatJabatanService = new RiwayatJabatanService();
