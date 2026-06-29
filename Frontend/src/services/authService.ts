import { apiPost, ApiResponse } from './apiClient';

// Change password request interface
export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
  confirm_password: string;
}

// Change password response interface
export interface ChangePasswordResponse {
  success: boolean;
  message: string;
  data: null;
}

// Auth service
export const authService = {
  /**
   * Change user password
   * @param data - Password change request data
   * @returns Promise<ChangePasswordResponse>
   */
  changePassword: async (data: ChangePasswordRequest): Promise<ChangePasswordResponse> => {
    try {
      const response = await apiPost<null>('/auth/change-password', data);
      return {
        success: response.success,
        message: response.message,
        data: response.data
      };
    } catch (error: any) {
      // Handle specific error messages from backend
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Gagal mengubah password. Silakan coba lagi.');
    }
  }
};
