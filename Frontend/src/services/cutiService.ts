import axios from 'axios';
import { apiClient } from './apiClient';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface ApiResponse<T> {
  error: boolean;
  message: string;
  data: T;
}

// Interfaces untuk API
export interface PegawaiForCuti {
  id_pegawai: number;
  nip: string;
  nama: string;
}

export interface CutiWithPegawai {
  id_cuti: number;
  id_pegawai: number;
  nip: string;
  nama: string;
  id_jenis_cuti: number;
  alasan_cuti: string;
  mulai_tgl: string;
  sampai_tgl: string;
  file_dokumen: string;
  lama_cuti: string;
  c_date: string;
  u_date: string;
}

export interface CreateCutiRequest {
  id_pegawai: number;
  id_jenis_cuti: number;
  alasan_cuti: string;
  mulai_tgl: string;
  sampai_tgl: string;
  file_dokumen?: string;
}

export interface UpdateCutiRequest {
  id_jenis_cuti: number;
  alasan_cuti: string;
  mulai_tgl: string;
  sampai_tgl: string;
  file_dokumen?: string;
}

export interface GetAllPegawaiForCutiResponse {
  data: PegawaiForCuti[];
}

export interface GetAllCutiResponse {
  data: CutiWithPegawai[];
}

// API Service untuk Cuti
class CutiService {
  // Get all pegawai for cuti page
  async getAllPegawai(): Promise<PegawaiForCuti[]> {
    try {
      const response = await apiClient.get('/input-cuti/pegawai');
      return response.data.data.data || [];
    } catch (error) {
      console.error('Error fetching pegawais:', error);
      return [];
    }
  }

  // Search pegawai by NIP or Nama
  async searchPegawai(searchTerm: string): Promise<PegawaiForCuti[]> {
    try {
      const response = await apiClient.get('/input-cuti/pegawai/search', {
        params: { q: searchTerm }
      });
      return response.data.data || [];
    } catch (error) {
      console.error('Error searching pegawai:', error);
      return [];
    }
  }

  // Get all cuti records
  async getAllCuti(): Promise<CutiWithPegawai[]> {
    try {
      const response = await apiClient.get('/input-cuti');
      return response.data.data.data.data;
    } catch (error) {
      console.error('Error fetching cuti records:', error);
      throw error;
    }
  }

  // Get cuti by ID
  async getCutiById(id: number): Promise<CutiWithPegawai> {
    try {
      const response = await apiClient.get(`/input-cuti/${id}`);
      return response.data.data;
    } catch (error) {
      console.error('Error fetching cuti:', error);
      throw error;
    }
  }

  // Create new cuti record
  async createCuti(data: CreateCutiRequest): Promise<CutiWithPegawai> {
    try {
      const response = await apiClient.post('/input-cuti', data);
      return response.data.data;
    } catch (error) {
      console.error('Error creating cuti:', error);
      throw error;
    }
  }

  // Update cuti record
  async updateCuti(id: number, data: UpdateCutiRequest): Promise<CutiWithPegawai> {
    try {
      const response = await apiClient.put(`/input-cuti/${id}`, data);
      return response.data.data;
    } catch (error: any) {
      console.error('Error updating cuti:', error);
      throw error;
    }
  }

  // Delete cuti record
  async deleteCuti(id: number): Promise<void> {
    try {
      await apiClient.delete(`/input-cuti/${id}`);
    } catch (error) {
      console.error('Error deleting cuti:', error);
      throw error;
    }
  }

  // Upload file
  async uploadFile(file: File): Promise<string> {
    try {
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

      if (response.data.error) {
        throw new Error(response.data.message);
      }

      return response.data.data.file_url;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'Failed to upload file');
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
}

export const cutiService = new CutiService();
