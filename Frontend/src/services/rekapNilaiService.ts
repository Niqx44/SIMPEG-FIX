import { apiClient, ApiResponse } from './apiClient';

// Interface untuk Rekap Nilai
export interface RekapNilai {
  id_ppkp: number;
  id_pegawai: number;
  nip: string;
  nama: string;
  tahun: number;
  kinerja: number;
  orientasi_pelayanan: number;
  integritas: number;
  komitmen: number;
  disiplin: number;
  kerjasama: number;
  kepemimpinan: number;
}

// API Response interface
export interface RekapNilaiResponse {
  data: RekapNilai[];
}

class RekapNilaiService {
  // Get all rekap nilai data
  async getAllRekapNilai(): Promise<RekapNilai[]> {
    try {
      const response = await apiClient.get<RekapNilaiResponse>('/rekap-nilai');
      return response.data.data;
    } catch (error) {
      console.error('Error fetching rekap nilai:', error);
      throw error;
    }
  }

  // Get rekap nilai by tahun
  async getRekapNilaiByTahun(tahun: number): Promise<RekapNilai[]> {
    try {
      const response = await apiClient.get<RekapNilaiResponse>(`/rekap-nilai?tahun=${tahun}`);
      
      // Handle null data case
      const data = response.data.data || [];
      return data;
    } catch (error) {
      console.error('Error fetching rekap nilai by tahun:', error);
      throw error;
    }
  }
}

export const rekapNilaiService = new RekapNilaiService();
