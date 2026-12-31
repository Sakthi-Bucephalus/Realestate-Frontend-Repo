import axios from 'axios';
import { message } from 'antd';
import { isPublicPath } from '../utils/authNavigation';

const superAdminApi = axios.create({
  // baseURL: (import.meta.env.VITE_API_URL || 'http://localhost:5000/api') + '/superadmin',
    baseURL: (import.meta.env.VITE_API_URL || 'https://api.levoralead.in/api') + '/superadmin',

  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach independent Super Admin JWT  
superAdminApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('levoralead_superadmin_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for unified Super Admin session management
superAdminApi.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const data = error.response?.data;

    if (status === 401) {
      const currentPath = window.location.pathname;
      if (!currentPath.includes('/superadmin/login') && !currentPath.includes('/superadmin/register') && !currentPath.includes('/superadmin/verify-email')) {
        localStorage.removeItem('levoralead_superadmin_token');
        localStorage.removeItem('levoralead_superadmin_user');
        if (!isPublicPath(currentPath)) {
          message.warning('Super Admin session expired. Please sign in again.');
          window.location.href = '/superadmin/login';
        }
      }
    } else if (status === 403 && (data?.message?.includes('suspended') || data?.message?.includes('deactivated'))) {
      localStorage.removeItem('levoralead_superadmin_token');
      localStorage.removeItem('levoralead_superadmin_user');
      message.error(data.message || 'Super Admin access restricted.');
      window.location.href = '/superadmin/login';
    }

    return Promise.reject(error);
  }
);

export default superAdminApi;
