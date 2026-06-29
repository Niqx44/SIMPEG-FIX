import { apiClient } from './apiClient';
import { RiwayatJabatan, CreateRiwayatJabatanRequest, UpdateRiwayatJabatanRequest } from './riwayatJabatanService';

export interface UserRiwayatJabatan extends RiwayatJabatan {}

export interface CreateUserRiwayatJabatanRequest extends CreateRiwayatJabatanRequest {}

export interface UpdateUserRiwayatJabatanRequest extends UpdateRiwayatJabatanRequest {}

class UserRiwayatJabatanService {
  // Get riwayat jabatan by pegawai ID
  async getByPegawaiId(pegawaiId: number): Promise<UserRiwayatJabatan[]> {
    console.log('=== GET USER RIWAYAT JABATAN BY PEGAWAI ID ===');
    console.log('Pegawai ID:', pegawaiId);
    
    const response = await apiClient.get(`/pegawai/${pegawaiId}/user-riwayat-jabatan`);
    console.log('Response:', response.data);
    
    return response.data.data || [];
  }

  // Create new riwayat jabatan
  async create(pegawaiId: number, data: CreateUserRiwayatJabatanRequest): Promise<UserRiwayatJabatan> {
    console.log('=== CREATE USER RIWAYAT JABATAN ===');
    console.log('Pegawai ID:', pegawaiId);
    console.log('Data:', data);
    
    const response = await apiClient.post(`/pegawai/${pegawaiId}/user-riwayat-jabatan`, data);
    console.log('Response:', response.data);
    
    return response.data.data;
  }

  // Update riwayat jabatan
  async update(id: number, data: UpdateUserRiwayatJabatanRequest): Promise<UserRiwayatJabatan> {
    console.log('=== UPDATE USER RIWAYAT JABATAN ===');
    console.log('ID:', id);
    console.log('Data:', data);
    
    const response = await apiClient.put(`/user-riwayat-jabatan/${id}`, data);
    console.log('Response:', response.data);
    
    return response.data.data;
  }

  // Delete riwayat jabatan
  async delete(id: number): Promise<void> {
    console.log('=== DELETE USER RIWAYAT JABATAN ===');
    console.log('ID:', id);
    
    await apiClient.delete(`/user-riwayat-jabatan/${id}`);
    console.log('Delete successful');
  }

  // Upload file
  async uploadFile(file: File): Promise<string> {
    console.log('=== UPLOAD FILE USER RIWAYAT JABATAN ===');
    console.log('File:', file.name);
    
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await apiClient.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    console.log('Upload response:', response.data);
    console.log('Response structure:', JSON.stringify(response.data, null, 2));
    
    // Check response structure - backend returns file_url (underscore)
    if (response.data && response.data.data && response.data.data.file_url) {
      console.log('File URL found:', response.data.data.file_url);
      return response.data.data.file_url;
    } else if (response.data && response.data.file_url) {
      console.log('File URL found (alternative):', response.data.file_url);
      return response.data.file_url;
    } else {
      console.log('No file URL found in response');
      return '';
    }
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
}

export const userRiwayatJabatanService = new UserRiwayatJabatanService();
