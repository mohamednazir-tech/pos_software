import axios from 'axios';
import { API_CONFIG, buildUrl } from '../config/api';
import { refreshAccessToken } from './authService';

// Create axios instance
const api = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If error is 401 and we haven't tried refreshing yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      // Check if it's a password changed error
      if (error.response?.data?.code === 'PASSWORD_CHANGED') {
        // Clear tokens and redirect to login
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(error);
      }

      originalRequest._retry = true;

      try {
        // Try to refresh the token
        const newToken = await refreshAccessToken();
        
        if (newToken) {
          // Update the authorization header with new token
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          // Retry the original request
          return api(originalRequest);
        }
      } catch (refreshError) {
        console.error('Token refresh failed:', refreshError);
      }

      // If refresh failed, redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      window.location.href = '/login';
    }
    
    return Promise.reject(error);
  }
);

// Dashboard API
export const dashboardAPI = {
  getStats: async () => {
    try {
      const response = await api.get('/reports/daily-sales');
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        console.warn('Dashboard stats endpoint not found, returning default values');
        return { todaySales: 0, cashSales: 0, upiSales: 0 };
      }
      throw error;
    }
  },
};

// Menu API
export const menuAPI = {
  getAll: async () => {
    const response = await api.get(API_CONFIG.ENDPOINTS.MENU);
    return response.data;
  },
  create: async (data: any) => {
    const response = await api.post(API_CONFIG.ENDPOINTS.MENU, data);
    return response.data;
  },
  update: async (id: number, data: any) => {
    const response = await api.put(`${API_CONFIG.ENDPOINTS.MENU}/${id}`, data);
    return response.data;
  },
  delete: async (id: number) => {
    const response = await api.delete(`${API_CONFIG.ENDPOINTS.MENU}/${id}`);
    return response.data;
  },
  toggleAvailability: async (id: number, available: boolean) => {
    const response = await api.patch(`${API_CONFIG.ENDPOINTS.MENU}/${id}`, { available });
    return response.data;
  },
};

// Staff API
export const staffAPI = {
  getAll: async () => {
    const response = await api.get(API_CONFIG.ENDPOINTS.STAFF);
    return response.data;
  },
  create: async (data: any) => {
    const response = await api.post(API_CONFIG.ENDPOINTS.STAFF, data);
    return response.data;
  },
  update: async (id: number, data: any) => {
    const response = await api.put(`${API_CONFIG.ENDPOINTS.STAFF}/${id}`, data);
    return response.data;
  },
  delete: async (id: number) => {
    const response = await api.delete(`${API_CONFIG.ENDPOINTS.STAFF}/${id}`);
    return response.data;
  },
  toggleStatus: async (id: number, is_active: boolean) => {
    const response = await api.patch(`${API_CONFIG.ENDPOINTS.STAFF}/${id}`, { is_active });
    return response.data;
  },
};

// Orders API
export const ordersAPI = {
  getAll: async () => {
    const response = await api.get(API_CONFIG.ENDPOINTS.ORDERS);
    return response.data;
  },
  getById: async (id: number) => {
    const response = await api.get(`${API_CONFIG.ENDPOINTS.ORDERS}/${id}`);
    return response.data;
  },
  updateStatus: async (id: number, status: string) => {
    const response = await api.patch(`${API_CONFIG.ENDPOINTS.ORDERS}/${id}`, { status });
    return response.data;
  },
};

// Rooms API
export const roomsAPI = {
  getAll: async () => {
    const response = await api.get('/rooms');
    return response.data;
  },
  getAvailable: async () => {
    const response = await api.get('/rooms/available');
    return response.data;
  },
  create: async (data: any) => {
    const response = await api.post('/rooms', data);
    return response.data;
  },
  update: async (id: number, data: any) => {
    const response = await api.put(`/rooms/${id}`, data);
    return response.data;
  },
  delete: async (id: number) => {
    const response = await api.delete(`/rooms/${id}`);
    return response.data;
  },
  toggleStatus: async (id: number, status: string) => {
    const response = await api.patch(`/rooms/${id}`, { status });
    return response.data;
  },
  toggleActive: async (id: number, is_active: boolean) => {
    const response = await api.patch(`/rooms/${id}`, { is_active });
    return response.data;
  },
};

// Dining Tables API
export const diningTablesAPI = {
  getAll: async () => {
    const response = await api.get('/dining-tables');
    return response.data;
  },
  getAvailable: async () => {
    const response = await api.get('/dining-tables/available');
    return response.data;
  },
  create: async (data: any) => {
    const response = await api.post('/dining-tables', data);
    return response.data;
  },
  update: async (id: number, data: any) => {
    const response = await api.put(`/dining-tables/${id}`, data);
    return response.data;
  },
  delete: async (id: number) => {
    const response = await api.delete(`/dining-tables/${id}`);
    return response.data;
  },
  toggleStatus: async (id: number, status: string) => {
    const response = await api.patch(`/dining-tables/${id}`, { status });
    return response.data;
  },
  toggleActive: async (id: number, is_active: boolean) => {
    const response = await api.patch(`/dining-tables/${id}`, { is_active });
    return response.data;
  },
};

// Auth API
export const authAPI = {
  login: async (credentials: { username: string; password: string }) => {
    const response = await api.post(API_CONFIG.ENDPOINTS.AUTH.LOGIN, credentials);
    return response.data;
  },
  logout: async () => {
    const response = await api.post(API_CONFIG.ENDPOINTS.AUTH.LOGOUT);
    return response.data;
  },
  getMe: async () => {
    const response = await api.get(API_CONFIG.ENDPOINTS.AUTH.ME);
    return response.data;
  },
  profile: {
    update: async (data: { username?: string; currentPassword?: string; newPassword?: string }) => {
      const response = await api.put('/auth/profile', data);
      return response.data;
    }
  },
  requestPasswordReset: async (data: { mobile: string }) => {
    const response = await api.post('/auth/forgot-password', data);
    return response.data;
  },
  verifyOTP: async (data: { mobile: string; otp: string }) => {
    const response = await api.post('/auth/verify-otp', data);
    return response.data;
  },
  resetPassword: async (data: { mobile: string; otp: string; newPassword: string }) => {
    const response = await api.post('/auth/reset-password', data);
    return response.data;
  },
};

// 3D Menu API
export const menu3DAPI = {
  get3DMenuItems: async () => {
    const response = await api.get('/menu3d');
    return response.data;
  },
  get3DMenuItem: async (id: number) => {
    const response = await api.get(`/menu3d/${id}`);
    return response.data;
  },
  update3DMenuItem: async (id: number, data: any) => {
    const response = await api.put(`/menu3d/${id}`, data);
    return response.data;
  },
  delete3DMenuItem: async (id: number) => {
    const response = await api.delete(`/menu3d/${id}`);
    return response.data;
  },
  generateQRCode: async (id: number) => {
    const response = await api.post(`/menu3d/${id}/qrcode`);
    return response.data;
  },
  generateRestaurantQRCode: async () => {
    const response = await api.post('/menu3d/restaurant-qrcode');
    return response.data;
  },
  getARItems: async () => {
    const response = await api.get('/menu3d/ar');
    return response.data;
  },
  getComboSuggestions: async (id: number) => {
    const response = await api.get(`/menu3d/${id}/combos`);
    return response.data;
  },
};

export default api;
