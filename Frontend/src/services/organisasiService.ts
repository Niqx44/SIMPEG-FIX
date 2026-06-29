import axios from 'axios';
import { apiClient } from './apiClient';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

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

export interface CreateOrganisasiRequest {
  kode_org: string;
  nama_org: string;
  eselon?: string;
  org_induk?: string;
  pimpinan?: string;
  jab_pimpinan?: string;
}

export interface UpdateOrganisasiRequest {
  kode_org: string;
  nama_org: string;
  eselon?: string;
  org_induk?: string;
  pimpinan?: string;
  jab_pimpinan?: string;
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

export interface OrganisasiCreateResponse {
  success: boolean;
  message: string;
  data: Organisasi;
}

export interface OrganisasiUpdateResponse {
  success: boolean;
  message: string;
  data: Organisasi;
}

export interface OrganisasiDeleteResponse {
  success: boolean;
  message: string;
}

export interface CheckKodeOrgResponse {
  success: boolean;
  exists: boolean;
  message: string;
}

class OrganisasiService {
  async getAllOrganisasi(): Promise<OrganisasiListResponse> {
    try {
      console.log('=== SERVICE DEBUG: Starting getAllOrganisasi ===');
      console.log('API URL:', '/admin/organisasi');
      
      const response = await apiClient.get<OrganisasiListResponse>('/admin/organisasi');
      
      console.log('=== SERVICE DEBUG: Raw axios response ===');
      console.log('Status:', response.status);
      console.log('Data:', response.data);
      
      return response.data;
    } catch (error: any) {
      console.error('=== SERVICE DEBUG: Error in getAllOrganisasi ===');
      console.error('Error:', error);
      console.error('Error response:', error.response?.data);
      throw error.response?.data || { success: false, message: 'Gagal mengambil data organisasi' };
    }
  }

  async getOrganisasiById(id: number): Promise<OrganisasiDetailResponse> {
    try {
      const response = await apiClient.get<OrganisasiDetailResponse>(`/admin/organisasi/${id}`);
      return response.data;
    } catch (error: any) {
      console.error('Error fetching organisasi by id:', error);
      throw error.response?.data || { success: false, message: 'Gagal mengambil data organisasi' };
    }
  }

  async createOrganisasi(data: CreateOrganisasiRequest): Promise<OrganisasiCreateResponse> {
    try {
      const response = await apiClient.post<OrganisasiCreateResponse>('/admin/organisasi', data);
      return response.data;
    } catch (error: any) {
      console.error('Error creating organisasi:', error);
      throw error.response?.data || { success: false, message: 'Gagal menambahkan organisasi' };
    }
  }

  async updateOrganisasi(id: number, data: UpdateOrganisasiRequest): Promise<OrganisasiUpdateResponse> {
    try {
      const response = await apiClient.put<OrganisasiUpdateResponse>(`/admin/organisasi/${id}`, data);
      return response.data;
    } catch (error: any) {
      console.error('Error updating organisasi:', error);
      throw error.response?.data || { success: false, message: 'Gagal mengupdate organisasi' };
    }
  }

  async deleteOrganisasi(id: number): Promise<OrganisasiDeleteResponse> {
    try {
      const response = await apiClient.delete<OrganisasiDeleteResponse>(`/admin/organisasi/${id}`);
      return response.data;
    } catch (error: any) {
      console.error('Error deleting organisasi:', error);
      throw error.response?.data || { success: false, message: 'Gagal menghapus organisasi' };
    }
  }

  async checkKodeOrg(kodeOrg: string, excludeId?: number): Promise<CheckKodeOrgResponse> {
    try {
      const response = await apiClient.post<CheckKodeOrgResponse>('/admin/organisasi/check-kode', {
        kode_org: kodeOrg,
        exclude_id: excludeId || 0,
      });
      return response.data;
    } catch (error: any) {
      console.error('Error checking kode organisasi:', error);
      throw error.response?.data || { success: false, message: 'Gagal memeriksa kode organisasi' };
    }
  }
}

export const organisasiService = new OrganisasiService();
export default organisasiService;
