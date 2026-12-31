import axios from 'axios';
import { message } from 'antd';
import { isPublicPath } from '../utils/authNavigation';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://api.levoralead.in/api',

  // baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('estateflow_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for unified error formatting & session management
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const data = error.response?.data;

    if (status === 401) {
      const requestUrl = error.config?.url || '';
      const isMetaEndpoint = requestUrl.includes('/meta/') || requestUrl.includes('/instagram/');
      const errMsg = String(data?.message || '');
      const isCrmAuthError =
        errMsg.includes('Authentication required') ||
        errMsg.includes('Account not found') ||
        errMsg.includes('sign in again');

      // Only log out of CRM when the CRM JWT session itself is invalid/expired,
      // not when a third-party Meta Graph API user token needs reauthorization.
      if (!isMetaEndpoint || isCrmAuthError) {
        const currentPath = window.location.pathname;
        if (!currentPath.includes('/login') && !currentPath.includes('/register') && !currentPath.includes('/setup')) {
          localStorage.removeItem('estateflow_token');
          localStorage.removeItem('estateflow_user');
          if (!isPublicPath(currentPath)) {
            message.warning('Session expired. Please sign in again.');
            window.location.href = '/login';
          }
        }
      }
    } else if (status === 403 && data?.code === 'SUBSCRIPTION_EXPIRED') {
      if (!window.location.pathname.startsWith('/subscription')) {
        window.location.href = '/subscription';
      }
    } else if (status === 403 && (data?.message?.includes('deactivated') || data?.message?.includes('restricted by Platform Administration'))) {
      localStorage.removeItem('estateflow_token');
      localStorage.removeItem('estateflow_user');
      message.error(data.message || 'Your account access has been restricted.');
      window.location.href = '/login';
    }

    return Promise.reject(error);
  }
);

export default api;
