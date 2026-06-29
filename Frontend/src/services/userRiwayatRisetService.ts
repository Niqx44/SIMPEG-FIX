import { apiClient } from './apiClient';
import { RiwayatRiset, CreateRiwayatRisetRequest, UpdateRiwayatRisetRequest } from './riwayatRisetService';

export interface UserRiwayatRiset extends RiwayatRiset {}

export interface CreateUserRiwayatRisetRequest extends CreateRiwayatRisetRequest {}

export interface UpdateUserRiwayatRisetRequest extends UpdateRiwayatRisetRequest {}

class UserRiwayatRisetService {
  // Get riwayat riset by pegawai ID
  async getByPegawaiId(pegawaiId: number): Promise<UserRiwayatRiset[]> {
    console.log('=== GET USER RIWAYAT RISET BY PEGAWAI ID ===');
    console.log('Pegawai ID:', pegawaiId);
    
    const response = await apiClient.get(`/pegawai/${pegawaiId}/user-riwayat-riset`);
    console.log('Response:', response.data);
    
    return response.data.data || [];
  }

  // Create new riwayat riset
  async create(pegawaiId: number, data: CreateUserRiwayatRisetRequest): Promise<UserRiwayatRiset> {
    console.log('=== CREATE USER RIWAYAT RISET ===');
    console.log('Pegawai ID:', pegawaiId);
    console.log('Data:', data);
    
    const response = await apiClient.post(`/pegawai/${pegawaiId}/user-riwayat-riset`, data);
    console.log('Response:', response.data);
    
    return response.data.data;
  }

  // Update riwayat riset
  async update(id: number, data: UpdateUserRiwayatRisetRequest): Promise<UserRiwayatRiset> {
    console.log('=== UPDATE USER RIWAYAT RISET ===');
    console.log('ID:', id);
    console.log('Data:', data);
    
    const response = await apiClient.put(`/user-riwayat-riset/${id}`, data);
    console.log('Response:', response.data);
    
    return response.data.data;
  }

  // Delete riwayat riset
  async delete(id: number): Promise<void> {
    console.log('=== DELETE USER RIWAYAT RISET ===');
    console.log('ID:', id);
    
    await apiClient.delete(`/user-riwayat-riset/${id}`);
    console.log('Delete successful');
  }

  // Upload file
  async uploadFile(file: File): Promise<string> {
    console.log('=== UPLOAD FILE USER RIWAYAT RISET ===');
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

export const userRiwayatRisetService = new UserRiwayatRisetService();
