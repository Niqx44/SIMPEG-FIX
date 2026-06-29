import axios from 'axios';
import { apiClient } from './apiClient';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface Peraturan {
  id: number;
  judul: string;
  peraturan: string;
  file: string;
  created_at: string;
  updated_at: string;
}

export interface CreatePeraturanRequest {
  judul: string;
  peraturan: string;
  file?: string;
}

export interface UpdatePeraturanRequest {
  judul: string;
  peraturan: string;
  file?: string;
}

export interface PeraturanListResponse {
  success: boolean;
  message: string;
  data: Peraturan[];
}

export interface PeraturanDetailResponse {
  success: boolean;
  message: string;
  data: Peraturan;
}

export interface PeraturanCreateResponse {
  success: boolean;
  message: string;
  data: Peraturan;
}

export interface PeraturanUpdateResponse {
  success: boolean;
  message: string;
  data: Peraturan;
}

export interface PeraturanDeleteResponse {
  success: boolean;
  message: string;
}

class PeraturanService {
  async getAllPeraturan(): Promise<PeraturanListResponse> {
    try {
      console.log('Making request to:', '/peraturan');
      
      const response = await apiClient.get<PeraturanListResponse>('/peraturan');
      console.log('API Response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('Error fetching peraturan:', error);
      console.error('Error response:', error.response?.data);
      throw error.response?.data || { success: false, message: 'Gagal mengambil data peraturan' };
    }
  }

  async getPeraturanById(id: number): Promise<PeraturanDetailResponse> {
    try {
      const response = await apiClient.get<PeraturanDetailResponse>(`/peraturan/${id}`);
      return response.data;
    } catch (error: any) {
      console.error('Error fetching peraturan by id:', error);
      throw error.response?.data || { success: false, message: 'Gagal mengambil data peraturan' };
    }
  }

  async createPeraturan(data: CreatePeraturanRequest): Promise<PeraturanCreateResponse> {
    try {
      const response = await apiClient.post<PeraturanCreateResponse>('/peraturan', data);
      return response.data;
    } catch (error: any) {
      console.error('Error creating peraturan:', error);
      throw error.response?.data || { success: false, message: 'Gagal menambahkan peraturan' };
    }
  }

  async updatePeraturan(id: number, data: UpdatePeraturanRequest): Promise<PeraturanUpdateResponse> {
    try {
      const response = await apiClient.put<PeraturanUpdateResponse>(`/peraturan/${id}`, data);
      return response.data;
    } catch (error: any) {
      console.error('Error updating peraturan:', error);
      throw error.response?.data || { success: false, message: 'Gagal mengupdate peraturan' };
    }
  }

  async deletePeraturan(id: number): Promise<PeraturanDeleteResponse> {
    try {
      const response = await apiClient.delete<PeraturanDeleteResponse>(`/peraturan/${id}`);
      return response.data;
    } catch (error: any) {
      console.error('Error deleting peraturan:', error);
      throw error.response?.data || { success: false, message: 'Gagal menghapus peraturan' };
    }
  }

  async uploadFile(file: File): Promise<string> {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await apiClient.post<{
        success: boolean;
        message: string;
        data: { file_url: string };
      }>(
        '/upload',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      return response.data.data.file_url;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'Failed to upload file');
    }
  }

  getFileUrl(filePath: string): string {
    if (!filePath) return '';
    if (filePath.startsWith('http')) return filePath;
    
    // Use MinIO endpoint
    const minioEndpoint = process.env.NEXT_PUBLIC_MINIO_ENDPOINT || 'http://localhost:9000';
    const bucketName = process.env.NEXT_PUBLIC_MINIO_BUCKET_NAME || 'simpeg-files';
    return `${minioEndpoint}/${bucketName}/${filePath}`;
  }

  async downloadFile(filename: string): Promise<Blob> {
    try {
      // Use MinIO endpoint for download
      const minioEndpoint = process.env.NEXT_PUBLIC_MINIO_ENDPOINT || 'http://localhost:9000';
      const bucketName = process.env.NEXT_PUBLIC_MINIO_BUCKET_NAME || 'simpeg-files';
      const url = `${minioEndpoint}/${bucketName}/${filename}`;
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to download file: ${response.statusText}`);
      }
      
      return await response.blob();
    } catch (error: any) {
      console.error('Error downloading file:', error);
      throw error;
    }
  }
}

export const peraturanService = new PeraturanService();
export default peraturanService;
