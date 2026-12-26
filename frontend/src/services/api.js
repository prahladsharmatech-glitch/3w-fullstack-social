import axios from 'axios';
import { getStoredToken, clearAuthStorage } from '../utils/storage';

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const USE_MOCK_DATA =
  String(import.meta.env.VITE_USE_MOCK_DATA || 'false').toLowerCase() === 'true';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: {
    Accept: 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || '';

    // Handle expired / invalid JWTs globally (skip login/signup endpoints)
    const isAuthRoute =
      url.includes('/auth/login') ||
      url.includes('/auth/signup') ||
      url.includes('/auth/register');

    if (status === 401 && !isAuthRoute) {
      clearAuthStorage();
      window.dispatchEvent(new CustomEvent('auth:unauthorized'));
    }

    return Promise.reject(normalizeApiError(error));
  }
);

export function normalizeApiError(error) {
  if (error?.isNormalized) return error;

  const status = error?.response?.status || 0;
  const serverMessage =
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    (Array.isArray(error?.response?.data?.errors)
      ? error.response.data.errors[0]?.msg || error.response.data.errors[0]
      : null);

  let message = serverMessage;

  if (!message) {
    if (error?.code === 'ECONNABORTED') {
      message = 'Request timed out. Please try again.';
    } else if (!error?.response) {
      message = `Unable to reach the server at ${API_BASE_URL}. Make sure the backend is running.`;
    } else if (status === 401) {
      message = 'Your session has expired. Please sign in again.';
    } else if (status === 403) {
      message = 'You do not have permission to perform this action.';
    } else if (status === 404) {
      message = 'The requested resource was not found.';
    } else if (status >= 500) {
      message = 'Server error occurred. Please try again later.';
    } else {
      message = error?.message || 'Something went wrong. Please try again.';
    }
  }

  const normalized = new Error(message);
  normalized.status = status;
  normalized.isNormalized = true;
  normalized.data = error?.response?.data || null;
  return normalized;
}

export function extractPayload(response) {
  return response?.data?.data !== undefined ? response.data.data : response?.data;
}

export function getEntityId(entity) {
  if (!entity) return '';
  return String(entity._id || entity.id || '');
}

export { API_BASE_URL };
export default api;
