import axios from 'axios';
import { apiClient } from './apiClient';

export interface Organisasi {
  id_org: number;
  kode_org: string;
  nama_org: string;
  eselon: string;
  org_induk: string;
  pimpinan: string;
  jab_pimpinan: string;
  c_date: string;
}

export interface OrganisasiListResponse {
  success: boolean;
  message: string;
  data: Organisasi[];
}

export interface OrganisasiDetailResponse {
  success: boolean;
  message: string;
  data: Organisasi;
}

class OrganisasiUserService {
  async getAllOrganisasi(): Promise<OrganisasiListResponse> {
    try {
      const response = await apiClient.get<OrganisasiListResponse>('/organisasi');
      return response.data;
    } catch (error: any) {
      console.error('Error fetching organisasi:', error);
      throw error.response?.data || { success: false, message: 'Gagal mengambil data organisasi' };
    }
  }

  async getOrganisasiById(id: number): Promise<OrganisasiDetailResponse> {
    try {
      const response = await apiClient.get<OrganisasiDetailResponse>(`/organisasi/${id}`);
      return response.data;
    } catch (error: any) {
      console.error('Error fetching organisasi by id:', error);
      throw error.response?.data || { success: false, message: 'Gagal mengambil data organisasi' };
    }
  }
}

export const organisasiUserService = new OrganisasiUserService();
export default organisasiUserService;
