import axios from 'axios';
import { apiClient } from './apiClient';

// Base URL for API
const API_BASE_URL = 'http://localhost:3001/api';

// Types for Pengumuman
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

export interface CreatePengumumanRequest {
  judul: string;
  isi: string;
  kategori: string;
  tanggal: string;
  penting: boolean;
  is_show: boolean;
  file?: string;
}

export interface UpdatePengumumanRequest {
  judul: string;
  isi: string;
  kategori: string;
  tanggal: string;
  penting: boolean;
  is_show: boolean;
  file?: string;
}

export interface PengumumanResponse {
  success: boolean;
  message: string;
  data: Pengumuman;
}

export interface PengumumanListResponse {
  success: boolean;
  message: string;
  data: Pengumuman[];
}

// Create axios instance with default configuration
const api = apiClient;

// Request interceptor to add cache-busting timestamp
api.interceptors.request.use((config) => {
  if (config.method === 'get') {
    config.params = {
      ...config.params,
      t: Date.now(), // Add timestamp to prevent caching
    };
  }
  return config;
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    if (error.response) {
      // Server responded with error status
      console.error('Error Response:', error.response.data);
    } else if (error.request) {
      // Request was made but no response received
      console.error('No Response:', error.request);
    } else {
      // Something else happened
      console.error('Error:', error.message);
    }
    return Promise.reject(error);
  }
);

class PengumumanService {
  // Get all pengumuman
  async getAllPengumuman(): Promise<Pengumuman[]> {
    try {
      const response = await apiClient.get<PengumumanListResponse>('/admin/pengumuman');
      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Failed to fetch pengumuman');
      }
    } catch (error) {
      console.error('Error fetching all pengumuman:', error);
      throw error;
    }
  }

  // Get pengumuman by ID
  async getPengumumanById(id: number): Promise<Pengumuman> {
    try {
      const response = await apiClient.get<PengumumanResponse>(`/admin/pengumuman/${id}`);
      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Failed to fetch pengumuman');
      }
    } catch (error) {
      console.error('Error fetching pengumuman by ID:', error);
      throw error;
    }
  }

  // Create new pengumuman
  async createPengumuman(data: CreatePengumumanRequest): Promise<Pengumuman> {
    try {
      const response = await apiClient.post<PengumumanResponse>('/admin/pengumuman', data);
      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Failed to create pengumuman');
      }
    } catch (error) {
      console.error('Error creating pengumuman:', error);
      throw error;
    }
  }

  // Update pengumuman
  async updatePengumuman(id: number, data: UpdatePengumumanRequest): Promise<Pengumuman> {
    try {
      const response = await apiClient.put<PengumumanResponse>(`/admin/pengumuman/${id}`, data);
      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Failed to update pengumuman');
      }
    } catch (error) {
      console.error('Error updating pengumuman:', error);
      throw error;
    }
  }

  // Delete pengumuman
  async deletePengumuman(id: number): Promise<void> {
    try {
      const response = await apiClient.delete(`/admin/pengumuman/${id}`);
      if (!response.data.success) {
        throw new Error(response.data.message || 'Failed to delete pengumuman');
      }
    } catch (error) {
      console.error('Error deleting pengumuman:', error);
      throw error;
    }
  }

  // Search pengumuman
  async searchPengumuman(keyword: string): Promise<Pengumuman[]> {
    try {
      const response = await apiClient.get<PengumumanListResponse>('/admin/pengumuman/search', {
        params: { q: keyword }
      });
      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Failed to search pengumuman');
      }
    } catch (error) {
      console.error('Error searching pengumuman:', error);
      throw error;
    }
  }

  // Upload file (if needed)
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
          timeout: 30000, // 30 seconds timeout for file upload
        }
      );

      if (response.data.success) {
        return response.data.data.file_url;
      } else {
        throw new Error(response.data.message || 'Failed to upload file');
      }
    } catch (error) {
      console.error('Error uploading file:', error);
      throw error;
    }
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

  // Download file
  downloadFile(filename: string): void {
    const url = this.getFileUrl(filename);
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

// Create and export singleton instance
export const pengumumanService = new PengumumanService();

export default pengumumanService;
