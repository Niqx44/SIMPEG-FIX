import axios from 'axios';
import { apiClient } from './apiClient';

export interface Pengumuman {
  id: number;
  judul: string;
  isi: string;
  kategori: string;
  tanggal: string;
  penting: boolean;
  is_show: boolean;
  file: string | null;
  created_at: string;
  updated_at: string;
}

export interface PengumumanListResponse {
  success: boolean;
  message: string;
  data: Pengumuman[];
}

export interface PengumumanDetailResponse {
  success: boolean;
  message: string;
  data: Pengumuman;
}

class PengumumanUserService {
  async getAllPengumuman(): Promise<PengumumanListResponse> {
    try {
      const response = await apiClient.get<PengumumanListResponse>('/pengumuman');
      return response.data;
    } catch (error: any) {
      console.error('Error fetching pengumuman:', error);
      throw error.response?.data || { success: false, message: 'Gagal mengambil data pengumuman' };
    }
  }

  async getPengumumanById(id: number): Promise<PengumumanDetailResponse> {
    try {
      const response = await apiClient.get<PengumumanDetailResponse>(`/pengumuman/${id}`);
      return response.data;
    } catch (error: any) {
      console.error('Error fetching pengumuman by id:', error);
      throw error.response?.data || { success: false, message: 'Gagal mengambil data pengumuman' };
    }
  }

  async searchPengumuman(keyword: string): Promise<PengumumanListResponse> {
    try {
      const response = await apiClient.get<PengumumanListResponse>(`/pengumuman/search?q=${encodeURIComponent(keyword)}`);
      return response.data;
    } catch (error: any) {
      console.error('Error searching pengumuman:', error);
      throw error.response?.data || { success: false, message: 'Gagal mencari pengumuman' };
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

export const pengumumanUserService = new PengumumanUserService();
export default pengumumanUserService;
