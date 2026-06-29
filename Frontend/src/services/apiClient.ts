import axios, { AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios';

// API Response interface
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data: T;
}

type RetryableRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
};

// Create axios instance
const createApiClient = (): AxiosInstance => {
  const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';
  let refreshRequest: Promise<void> | null = null;

  const client = axios.create({
    baseURL,
    timeout: 10000,
    withCredentials: true,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  const refreshSession = async () => {
    if (!refreshRequest) {
      refreshRequest = axios
        .post(`${baseURL}/auth/refresh`, {}, { withCredentials: true })
        .then(() => undefined)
        .finally(() => {
          refreshRequest = null;
        });
    }

    return refreshRequest;
  };

  const redirectToLogin = () => {
    if (typeof window === 'undefined') return;

    localStorage.removeItem('token');
    localStorage.removeItem('user-session');
    sessionStorage.clear();
    window.location.href = '/auth/sign-in';
  };

  // Request interceptor for cookie-based auth and FormData handling.
  client.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      config.withCredentials = true;

      if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
        delete config.headers['Content-Type'];
      }

      return config;
    },
    (error: any) => {
      return Promise.reject(error);
    }
  );

  // Response interceptor for automatic token refresh.
  client.interceptors.response.use(
    (response: AxiosResponse) => {
      return response;
    },
    async (error: any) => {
      if (error.response?.status === 401) {
        const originalRequest = error.config as RetryableRequestConfig | undefined;
        const requestUrl = originalRequest?.url || '';
        const isAuthRequest =
          requestUrl.includes('/auth/login') ||
          requestUrl.includes('/auth/refresh') ||
          requestUrl.includes('/auth/logout');

        if (originalRequest && !originalRequest._retry && !isAuthRequest) {
          originalRequest._retry = true;

          try {
            await refreshSession();
            return client.request(originalRequest);
          } catch {
            redirectToLogin();
          }
        } else if (!isAuthRequest) {
          redirectToLogin();
        }
      }

      return Promise.reject(error);
    }
  );

  return client;
};

export const apiClient = createApiClient();

// Helper functions for common API calls
export const apiGet = async <T>(url: string): Promise<ApiResponse<T>> => {
  const response = await apiClient.get<ApiResponse<T>>(url);
  return response.data;
};

export const apiPost = async <T>(url: string, data?: any): Promise<ApiResponse<T>> => {
  const response = await apiClient.post<ApiResponse<T>>(url, data);
  return response.data;
};

export const apiPut = async <T>(url: string, data?: any): Promise<ApiResponse<T>> => {
  const response = await apiClient.put<ApiResponse<T>>(url, data);
  return response.data;
};

export const apiDelete = async <T>(url: string): Promise<ApiResponse<T>> => {
  const response = await apiClient.delete<ApiResponse<T>>(url);
  return response.data;
};
