import { apiClient } from './apiClient';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface RiwayatGolongan {
  id_rigol: number;
  id_pegawai: number;
  id_jenis_kp: number;
  id_golongan: number;
  nama_jenis_kp: string;
  nama_golongan: string;
  masa_kerja: string;
  gaji_pokok: number;
  no_sk: string;
  pejabat_ttd: string;
  instansi: string;
  tgl_sk: string;
  tmt: string;
  file: string;
  catatan: string;
  id_status: number;
  deleted_at?: string;
  approved_by: number;
  approved_at?: string;
  approval_note: string;
  status_kode: string;
  status_nama: string;
  c_date: string;
  u_date: string;
  nip: string;
  nama_pegawai: string;
}

export interface CreateRiwayatGolonganRequest {
  id_pegawai?: number;
  id_jenis_kp: number;
  id_golongan: number;
  masa_kerja: string;
  gaji_pokok: number;
  no_sk: string;
  pejabat_ttd: string;
  instansi: string;
  tgl_sk: string;
  tmt: string;
  file: string;
  catatan: string;
}

export interface UpdateRiwayatGolonganRequest {
  id_jenis_kp: number;
  id_golongan: number;
  masa_kerja: string;
  gaji_pokok: number;
  no_sk: string;
  pejabat_ttd: string;
  instansi: string;
  tgl_sk: string;
  tmt: string;
  file: string;
  catatan: string;
}

interface ApiResponse<T> {
  status: string;
  message: string;
  data: T;
}

class RiwayatGolonganService {
  async getByPegawaiId(pegawaiId: number): Promise<RiwayatGolongan[]> {
    const response = await apiClient.get<ApiResponse<RiwayatGolongan[]>>(
      `/pegawai/${pegawaiId}/riwayat-golongan`
    );
    return response.data.data || [];
  }

  async getById(id: number): Promise<RiwayatGolongan> {
    const response = await apiClient.get<ApiResponse<RiwayatGolongan>>(
      `/riwayat-golongan/${id}`
    );
    return response.data.data;
  }

  async create(pegawaiId: number, data: CreateRiwayatGolonganRequest): Promise<RiwayatGolongan> {
    const requestData = {
      ...data,
      id_pegawai: data.id_pegawai || pegawaiId
    };
    
    const response = await apiClient.post<ApiResponse<RiwayatGolongan>>(
      `/pegawai/${pegawaiId}/riwayat-golongan`,
      requestData
    );
    return response.data.data;
  }

  async update(id: number, data: UpdateRiwayatGolonganRequest): Promise<RiwayatGolongan> {
    const response = await apiClient.put<ApiResponse<RiwayatGolongan>>(
      `/riwayat-golongan/${id}`,
      data
    );
    return response.data.data;
  }

  async delete(id: number): Promise<void> {
    await apiClient.delete(`/riwayat-golongan/${id}`);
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

  // Approval methods
  async getPending(): Promise<RiwayatGolongan[]> {
    const response = await apiClient.get<ApiResponse<RiwayatGolongan[]>>(
      '/approval/riwayat-golongan'
    );
    return response.data.data || [];
  }

  async approve(id: number, note?: string): Promise<void> {
    await apiClient.post(`/approval/riwayat-golongan/${id}/approve`, {
      note: note || ''
    });
  }

  async reject(id: number, note?: string): Promise<void> {
    await apiClient.post(`/approval/riwayat-golongan/${id}/reject`, {
      note: note || ''
    });
  }

  async sendNotification(id: number, idPegawai: number, judul: string, deskripsi: string): Promise<void> {
    await apiClient.post(`/approval/riwayat-golongan/${id}/notification`, {
      id_pegawai: idPegawai,
      judul,
      deskripsi
    });
  }
}

export const riwayatGolonganService = new RiwayatGolonganService();