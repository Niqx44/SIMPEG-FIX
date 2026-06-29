import { apiClient } from "./apiClient";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface RiwayatPendidikan {
  id_ripen: number;
  id_pegawai: number;
  jenjang: string;
  lembaga: string;
  prodi: string;
  tgl_lulus: string;
  no_ijazah: string;
  ijazah_cpns: string;
  ijazah_terakhir: string;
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

export interface CreateRiwayatPendidikanRequest {
  id_pegawai: number;
  jenjang: string;
  lembaga: string;
  prodi: string;
  tgl_lulus: string;
  no_ijazah: string;
  ijazah_cpns: string;
  ijazah_terakhir: string;
  file: string;
  catatan: string;
}

export interface UpdateRiwayatPendidikanRequest {
  jenjang: string;
  lembaga: string;
  prodi: string;
  tgl_lulus: string;
  no_ijazah: string;
  ijazah_cpns: string;
  ijazah_terakhir: string;
  file: string;
  catatan: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

class RiwayatPendidikanService {
  // Get all riwayat pendidikan by pegawai ID
  async getByPegawaiId(pegawaiId: number): Promise<RiwayatPendidikan[]> {
    const response = await apiClient.get<ApiResponse<RiwayatPendidikan[]>>(
      `/pegawai/${pegawaiId}/riwayat-pendidikan` 
    );
    return response.data.data || [];
  }

  // Get riwayat pendidikan by ID
  async getById(id: number): Promise<RiwayatPendidikan> {
    const response = await apiClient.get<ApiResponse<RiwayatPendidikan>>(
      `/riwayat-pendidikan/${id}`
    );
    return response.data.data;
  }

  // Create new riwayat pendidikan
  async create(pegawaiId: number, data: CreateRiwayatPendidikanRequest): Promise<RiwayatPendidikan> {
    // Set id_pegawai in data if not provided
    const requestData = {
      ...data,
      id_pegawai: data.id_pegawai || pegawaiId
    };
    
    const response = await apiClient.post<ApiResponse<RiwayatPendidikan>>(
      `/pegawai/${pegawaiId}/riwayat-pendidikan`,
      requestData
    );
    return response.data.data;
  }

  // Update riwayat pendidikan
  async update(id: number, data: UpdateRiwayatPendidikanRequest): Promise<RiwayatPendidikan> {
    const response = await apiClient.put<ApiResponse<RiwayatPendidikan>>(
      `/riwayat-pendidikan/${id}`,
      data
    );
    return response.data.data;
  }

  // Delete riwayat pendidikan
  async delete(id: number): Promise<void> {
    await apiClient.delete(`/riwayat-pendidikan/${id}`);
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
  async getPending(): Promise<RiwayatPendidikan[]> {
    const response = await apiClient.get<ApiResponse<RiwayatPendidikan[]>>(
      '/approval/riwayat-pendidikan'
    );
    return response.data.data || [];
  }

  async approve(id: number, note?: string): Promise<void> {
    await apiClient.post(`/approval/riwayat-pendidikan/${id}/approve`, {
      note: note || ''
    });
  }

  async reject(id: number, note?: string): Promise<void> {
    await apiClient.post(`/approval/riwayat-pendidikan/${id}/reject`, {
      note: note || ''
    });
  }

  async sendNotification(id: number, idPegawai: number, judul: string, deskripsi: string): Promise<void> {
    await apiClient.post(`/approval/riwayat-pendidikan/${id}/notification`, {
      id_pegawai: idPegawai,
      judul,
      deskripsi
    });
  }
}

export const riwayatPendidikanService = new RiwayatPendidikanService();
