import { apiClient } from './apiClient';

export interface UserRiwayatKGB {
  id_rikgb: number;
  id_pegawai: number;
  tgl_kgb: string;
  masa_kerja: string;
  file: string;
  catatan: string;
  c_date: string;
  u_date: string;
  id_status: number;
  deleted_at?: string;
  approved_by: number;
  approved_at?: string;
  approval_note: string;
  status_kode: string;
  status_nama: string;
}

export interface CreateUserRiwayatKGBRequest {
  id_pegawai: number;
  tgl_kgb: string;
  masa_kerja: string;
  file: string;
  catatan: string;
}

export interface UpdateUserRiwayatKGBRequest {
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

class UserRiwayatKGBService {
  // Get all riwayat kgb by pegawai ID
  async getByPegawaiId(pegawaiId: number): Promise<UserRiwayatKGB[]> {
    console.log('=== GET USER RIWAYAT KGB BY PEGAWAI ID ===');
    console.log('Pegawai ID:', pegawaiId);
    
    const response = await apiClient.get<ApiResponse<UserRiwayatKGB[]>>(
      `/pegawai/${pegawaiId}/user-riwayat-kgb`
    );
    console.log('Response:', response.data);
    return response.data.data || [];
  }

  // Get riwayat kgb by ID
  async getById(id: number): Promise<UserRiwayatKGB> {
    const response = await apiClient.get<ApiResponse<UserRiwayatKGB>>(
      `/riwayat-kgb/${id}`
    );
    return response.data.data;
  }

  // Create new riwayat kgb
  async create(pegawaiId: number, data: CreateUserRiwayatKGBRequest): Promise<UserRiwayatKGB> {
    const response = await apiClient.post<ApiResponse<UserRiwayatKGB>>(
      `/pegawai/${pegawaiId}/user-riwayat-kgb`,
      data
    );
    return response.data.data;
  }

  // Update riwayat kgb
  async update(id: number, data: UpdateUserRiwayatKGBRequest): Promise<UserRiwayatKGB> {
    console.log('=== UPDATE USER RIWAYAT KGB ===');
    console.log('ID:', id);
    console.log('Data:', data);
    
    const response = await apiClient.put<ApiResponse<UserRiwayatKGB>>(
      `/riwayat-kgb/${id}`,
      data
    );
    console.log('Response:', response.data);
    return response.data.data;
  }

  // Delete riwayat kgb
  async delete(id: number): Promise<void> {
    console.log('=== DELETE USER RIWAYAT KGB ===');
    console.log('ID:', id);
    
    await apiClient.delete(`/riwayat-kgb/${id}`);
    console.log('Delete successful');
  }

  // Upload file
  async uploadFile(file: File): Promise<{ file_url: string }> {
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
    return response.data.data;
  }

  // Get file URL
  getFileUrl(filename: string): string {
    if (!filename) return '';
    if (filename.startsWith('http')) return filename;
    
    // Use MinIO endpoint
    const minioEndpoint = process.env.NEXT_PUBLIC_MINIO_ENDPOINT || 'http://localhost:9000';
    const bucketName = process.env.NEXT_PUBLIC_MINIO_BUCKET_NAME || 'simpeg-files';
    return `${minioEndpoint}/${bucketName}/${filename}`;
  }
}

export const userRiwayatKgbService = new UserRiwayatKGBService();
