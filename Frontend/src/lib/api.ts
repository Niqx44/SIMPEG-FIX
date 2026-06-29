// API client with automatic token handling
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';
import { tokenRefreshManager } from './token-refresh';

export class ApiClient {
  private static async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const config: RequestInit = {
      ...options,
      credentials: 'include', // Send HTTP-only cookies automatically
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    };

    // Try the request
    let response = await fetch(url, config);

    // If 401, try to refresh token and retry once
    if (response.status === 401) {
      const refreshSuccess = await tokenRefreshManager.manualRefresh();
      
      if (refreshSuccess) {
        // Retry the request with new token
        response = await fetch(url, config);
      }
    }

    if (!response.ok) {
      if (response.status === 401) {
        // Still unauthorized after refresh, let components handle auth state
        throw new Error('Authentication required');
      }
      
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || `HTTP ${response.status}`);
    }

    return response.json();
  }

  static async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  static async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  static async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  static async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

// Auth-specific API calls
export const authApi = {
  async login(credentials: { nip: string; password: string }) {
    return ApiClient.post('/auth/login', credentials);
  },

  async getProfile() {
    return ApiClient.get('/profile');
  },

  async refreshToken() {
    return ApiClient.post('/auth/refresh');
  },

  async logout() {
    return ApiClient.post('/auth/logout');
  },

  async changePassword(data: { currentPassword: string; newPassword: string; confirmPassword: string }) {
    return ApiClient.post('/auth/change-password', data);
  }
};
