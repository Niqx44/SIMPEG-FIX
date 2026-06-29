import axios from 'axios';
import { apiClient } from './apiClient';

export interface JenisCuti {
  id: number;
  nama: string;
}

export interface GetAllJenisCutiResponse {
  data: JenisCuti[];
}

// API Service untuk Jenis Cuti
class JenisCutiService {
  // Get all jenis cuti for dropdown
  async getAllJenisCuti(): Promise<JenisCuti[]> {
    try {
      const response = await apiClient.get('/input-cuti/jenis-cuti');
      return response.data.data.data;
    } catch (error) {
      console.error('Error fetching jenis cuti:', error);
      throw error;
    }
  }
}

export const jenisCutiService = new JenisCutiService();
