import axios from 'axios';
import type { AxiosInstance } from 'axios';
import type { ApiEnvelope } from '@/types';

type ApiClient = Omit<AxiosInstance, 'get' | 'post' | 'patch' | 'put' | 'delete'> & {
  get<T = any>(url: string, config?: any): Promise<ApiEnvelope<T>>;
  post<T = any>(url: string, data?: any, config?: any): Promise<ApiEnvelope<T>>;
  patch<T = any>(url: string, data?: any, config?: any): Promise<ApiEnvelope<T>>;
  put<T = any>(url: string, data?: any, config?: any): Promise<ApiEnvelope<T>>;
  delete<T = any>(url: string, config?: any): Promise<ApiEnvelope<T>>;
};

const API_BASE_URL:any =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL, // Fallback local backend endpoint base URL
  headers: {
    'Content-Type': 'application/json',
  },
  timeout : 15000,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

apiClient.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user_role');
      window.location.href = '/login';
    }
    return Promise.reject(error.response?.data || error.message);
  }
);

export default apiClient as ApiClient;
