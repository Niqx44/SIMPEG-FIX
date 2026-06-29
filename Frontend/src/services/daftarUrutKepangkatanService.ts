import { apiClient, ApiResponse } from './apiClient';

// Interface untuk Daftar Urut Kepangkatan
export interface DaftarUrutKepangkatan {
  nip: string;
  nama: string;
  pangkat: string;
  golongan: string;
  tmt_golongan: string;
  jabatan: string;
  masa_kerja: string;
}

// API Response interface
export interface DaftarUrutKepangkatanResponse {
  data: DaftarUrutKepangkatan[];
}

class DaftarUrutKepangkatanService {
  // Get all daftar urut kepangkatan data
  async getAllDaftarUrutKepangkatan(): Promise<DaftarUrutKepangkatan[]> {
    try {
      const response = await apiClient.get<DaftarUrutKepangkatanResponse>('/laporan/daftar-urut-kepangkatan');
      return response.data.data;
    } catch (error) {
      console.error('Error fetching daftar urut kepangkatan:', error);
      throw error;
    }
  }
}

export const daftarUrutKepangkatanService = new DaftarUrutKepangkatanService();
