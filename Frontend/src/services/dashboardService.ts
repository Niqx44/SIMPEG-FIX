import { apiGet, ApiResponse } from './apiClient';

// Pengumuman interface for dashboard
export interface Pengumuman {
  id: number;
  judul: string;
  isi: string;
  kategori: string;
  tanggal: string;
  penting: boolean;
  is_show: boolean;
  file?: string;
  created_at: string;
  updated_at: string;
}

// Dashboard Statistics interfaces
export interface OverviewCards {
  totalPegawai: number;
  tenagaPendidik: number;
  tenagaKependidikan: number;
  unitKerja: number;
}

export interface GolonganStat {
  name: string;
  amount: number;
}

export interface PendidikanStat {
  x: string;
  y: number;
}

export interface DashboardStatistics {
  overviewCards: OverviewCards;
  golonganChart: GolonganStat[];
  pendidikanChart: PendidikanStat[];
}

// Get dashboard pengumuman (is_show = true only)
export const getDashboardPengumuman = async (page: number = 1, limit: number = 10): Promise<ApiResponse<Pengumuman[]>> => {
  return apiGet<Pengumuman[]>(`/dashboard/pengumuman?page=${page}&limit=${limit}`);
};

// Get dashboard statistics
export const getDashboardStatistics = async (): Promise<ApiResponse<DashboardStatistics>> => {
  return apiGet<DashboardStatistics>('/dashboard/statistics');
};
