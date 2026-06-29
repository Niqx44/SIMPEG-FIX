import { apiGet, ApiResponse } from './apiClient';

export interface KenaikanPangkat {
  nip: string;
  nama: string;
  pendidikan: string;
  golongan: string;
  tmt_golongan: string;
  file: string;
}

export interface KenaikanPangkatResponse {
  success: boolean;
  message: string;
  data: KenaikanPangkat[];
  pagination: {
    current_page: number;
    per_page: number;
    total: number;
    total_pages: number;
  };
}

export const kenaikanPangkatService = {
  // Get all kenaikan pangkat data with pagination and search
  getAll: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<ApiResponse<KenaikanPangkatResponse>> => {
    const queryParams = new URLSearchParams();
    
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.search) queryParams.append('search', params.search);
    
    const url = queryParams.toString() 
      ? `/laporan/kenaikan-pangkat?${queryParams.toString()}`
      : '/laporan/kenaikan-pangkat';
    
    return apiGet<KenaikanPangkatResponse>(url);
  },

  // Export all kenaikan pangkat data
  export: async (): Promise<ApiResponse<{ data: KenaikanPangkat[] }>> => {
    return apiGet('/laporan/kenaikan-pangkat/export');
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

  // Download file
  downloadFile: async (filename: string): Promise<void> => {
    const fileURL = kenaikanPangkatService.getFileUrl(filename);
    
    // Create a temporary link to download the file
    const link = document.createElement('a');
    link.href = fileURL;
    link.target = '_blank';
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },
};
