import { apiClient } from './apiClient';

export interface Notifikasi {
  id_notif: number;
  id_pegawai: number;
  jenis_notif: string;
  judul: string;
  deskripsi: string;
  is_read: boolean;
  status: string;
  c_date: string;
  u_date: string;
  nip?: string;
  nama?: string;
  foto?: string;
}

export interface CreateNotifikasiRequest {
  id_pegawai: number;
  jenis_notif: string;
  judul: string;
  deskripsi: string;
}

export interface NotifikasiResponse {
  notifications: Notifikasi[];
  statistics?: {
    total: number;
    read: number;
    unread: number;
  };
}

export interface UnreadCountResponse {
  unread_count: number;
}

class NotifikasiService {
  // Admin routes
  async getAllNotifications(): Promise<Notifikasi[]> {
    const response = await apiClient.get('/notifikasi');
    return response.data.data;
  }

  async getNotificationById(id: number): Promise<Notifikasi> {
    const response = await apiClient.get(`/notifikasi/${id}`);
    return response.data.data;
  }

  async createNotification(data: CreateNotifikasiRequest): Promise<Notifikasi> {
    const response = await apiClient.post('/notifikasi', data);
    return response.data.data;
  }

  async markAsRead(id: number): Promise<void> {
    await apiClient.put(`/notifikasi/${id}/read`);
  }

  // User routes
  async getUserNotifications(filter?: string): Promise<NotifikasiResponse> {
    const params = filter ? { filter } : {};
    try {
      const response = await apiClient.get('/user-notifikasi', { params });
      return response.data.data;
    } catch (error) {
      if (error instanceof Error) {
        console.error('Network error details:', {
          message: error.message,
          stack: error.stack,
          config: (error as any).config,
          response: (error as any).response?.data
        });
      }
      throw error;
    }
  }

  async getUserNotificationById(id: number): Promise<Notifikasi> {
    const response = await apiClient.get(`/user-notifikasi/${id}`);
    return response.data.data;
  }

  async markUserNotificationAsRead(id: number): Promise<void> {
    await apiClient.put(`/user-notifikasi/${id}/read`);
  }

  async markAllUserNotificationsAsRead(): Promise<void> {
    await apiClient.put('/user-notifikasi/mark-all-read');
  }

  async getUnreadCount(): Promise<UnreadCountResponse> {
    const response = await apiClient.get('/user-notifikasi/unread-count');
    return response.data.data;
  }
}

export const notifikasiService = new NotifikasiService();
