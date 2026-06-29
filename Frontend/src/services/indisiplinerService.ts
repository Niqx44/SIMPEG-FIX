import axios from 'axios';
import { apiClient } from './apiClient';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface Indisipliner {
  id_indisipliner: number;
  id_pegawai: number;
  nip: string;
  nama: string;
  judul: string;
  deskripsi: string;
  tanggal: string;
  file: string;
  c_date: string;
  u_date: string;
}

export interface PegawaiForIndisipliner {
  id_pegawai: number;
  nip: string;
  nama: string;
}

export interface CreateIndisiplinerRequest {
  id_pegawai: number;
  judul: string;
  deskripsi: string;
  tanggal: string;
  file?: string;
}

export interface UpdateIndisiplinerRequest {
  id_pegawai: number;
  judul: string;
  deskripsi: string;
  tanggal: string;
  file?: string;
}

export interface ApiResponse<T> {
  error: boolean;
  message: string;
  data: T;
}

export interface IndisiplinerListResponse {
  data: Indisipliner[];
}

export interface PegawaiSearchResponse {
  data: PegawaiForIndisipliner[];
}

class IndisiplinerService {
  async getAllIndisipliner(): Promise<Indisipliner[]> {
    try {
      const response = await apiClient.get<ApiResponse<IndisiplinerListResponse>>(
        '/input-indisipliner'
      );

      if (response.data.error) {
        throw new Error(response.data.message);
      }

      return response.data.data.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch indisipliner data');
    }
  }

  async getIndisiplinerById(id: number): Promise<Indisipliner> {
    try {
      const response = await apiClient.get<ApiResponse<Indisipliner>>(
        `/input-indisipliner/${id}`
      );

      if (response.data.error) {
        throw new Error(response.data.message);
      }

      return response.data.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch indisipliner data');
    }
  }

  async searchPegawai(search: string): Promise<PegawaiForIndisipliner[]> {
    try {
      const response = await apiClient.get<ApiResponse<PegawaiSearchResponse>>(
        `/input-indisipliner/search-pegawai?search=${encodeURIComponent(search)}`
      );

      if (response.data.error) {
        throw new Error(response.data.message);
      }

      return response.data.data.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'Failed to search pegawai');
    }
  }

  async createIndisipliner(data: CreateIndisiplinerRequest): Promise<Indisipliner> {
    try {
      const response = await apiClient.post<ApiResponse<Indisipliner>>(
        '/input-indisipliner',
        data
      );

      if (response.data.error) {
        throw new Error(response.data.message);
      }

      return response.data.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'Failed to create indisipliner');
    }
  }

  async updateIndisipliner(id: number, data: UpdateIndisiplinerRequest): Promise<Indisipliner> {
    try {
      const response = await apiClient.put<ApiResponse<Indisipliner>>(
        `/input-indisipliner/${id}`,
        data
      );

      if (response.data.error) {
        throw new Error(response.data.message);
      }

      return response.data.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'Failed to update indisipliner');
    }
  }

  async deleteIndisipliner(id: number): Promise<void> {
    try {
      const response = await apiClient.delete<ApiResponse<null>>(
        `/input-indisipliner/${id}`
      );

      if (response.data.error) {
        throw new Error(response.data.message);
      }
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'Failed to delete indisipliner');
    }
  }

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

  getFileUrl(filePath: string): string {
    if (!filePath) return '';
    if (filePath.startsWith('http')) return filePath;
    
    // Use MinIO endpoint
    const minioEndpoint = process.env.NEXT_PUBLIC_MINIO_ENDPOINT || 'http://localhost:9000';
    const bucketName = process.env.NEXT_PUBLIC_MINIO_BUCKET_NAME || 'simpeg-files';
    return `${minioEndpoint}/${bucketName}/${filePath}`;
  }
}

export const indisiplinerService = new IndisiplinerService();
