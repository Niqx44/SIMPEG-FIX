import { apiClient, ApiResponse } from './apiClient';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

// PPKP interfaces
export interface PegawaiPPKP {
  id_pegawai: number;
  nip: string;
  nama: string;
}

export interface PPKP {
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
  file: string;
  c_date: string;
  u_date: string;
}

export interface CreatePPKPRequest {
  id_pegawai: number;
  tahun: number;
  kinerja: number;
  orientasi_pelayanan: number;
  integritas: number;
  komitmen: number;
  disiplin: number;
  kerjasama: number;
  kepemimpinan: number;
  file?: string;
}

export interface UpdatePPKPRequest {
  tahun?: number;
  kinerja?: number;
  orientasi_pelayanan?: number;
  integritas?: number;
  komitmen?: number;
  disiplin?: number;
  kerjasama?: number;
  kepemimpinan?: number;
  file?: string;
}

// PPKP Service
export const ppkpService = {
  // Get all pegawai for PPKP page
  getAllPegawai: async (): Promise<ApiResponse<PegawaiPPKP[]>> => {
    const response = await apiClient.get('/nilai-ppkp');
    return response.data;
  },

  // Get PPKP records by pegawai ID
  getByPegawaiId: async (idPegawai: number): Promise<ApiResponse<PPKP[]>> => {
    const response = await apiClient.get(`/pegawai/${idPegawai}/nilai-ppkp`);
    return response.data;
  },

  // Get PPKP by ID
  getById: async (id: number): Promise<ApiResponse<PPKP>> => {
    const response = await apiClient.get(`/nilai-ppkp/${id}`);
    return response.data;
  },

  // Create PPKP record
  create: async (data: CreatePPKPRequest): Promise<ApiResponse<PPKP>> => {
    const response = await apiClient.post('/pegawai/' + data.id_pegawai + '/nilai-ppkp', data);
    return response.data;
  },

  // Update PPKP record
  update: async (id: number, data: UpdatePPKPRequest): Promise<ApiResponse<PPKP>> => {
    const response = await apiClient.put(`/nilai-ppkp/${id}`, data);
    return response.data;
  },

  // Delete PPKP record
  delete: async (id: number): Promise<ApiResponse<void>> => {
    const response = await apiClient.delete(`/nilai-ppkp/${id}`);
    return response.data;
  },

  // Upload file
  uploadFile: async (file: File): Promise<string> => {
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

    if (!response.data.success) {
      throw new Error(response.data.message);
    }

    return response.data.data.file_url;
  },

  // Get file URL
  getFileUrl: (filePath: string): string => {
    if (!filePath) return '';
    if (filePath.startsWith('http')) return filePath;
    
    // Use MinIO endpoint
    const minioEndpoint = process.env.NEXT_PUBLIC_MINIO_ENDPOINT || 'http://localhost:9000';
    const bucketName = process.env.NEXT_PUBLIC_MINIO_BUCKET_NAME || 'simpeg-files';
    return `${minioEndpoint}/${bucketName}/${filePath}`;
  },
};
