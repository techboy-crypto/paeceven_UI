import axios from 'axios';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';
export const MEDIA_BASE_URL =
  import.meta.env.VITE_MEDIA_BASE_URL || 'http://localhost:8000';

const TOKENS_KEY = 'dukatech_tokens_v1';
const CART_SESSION_KEY = 'dukatech_cart_session_v1';

export function getStoredTokens() {
  try {
    const raw = localStorage.getItem(TOKENS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredTokens(tokens) {
  try {
    if (tokens && tokens.access) {
      localStorage.setItem(TOKENS_KEY, JSON.stringify(tokens));
    } else {
      localStorage.removeItem(TOKENS_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function clearStoredTokens() {
  try {
    localStorage.removeItem(TOKENS_KEY);
  } catch {
    // ignore storage errors
  }
}

export function getCartSessionToken() {
  try {
    return localStorage.getItem(CART_SESSION_KEY) || '';
  } catch {
    return '';
  }
}

export function setCartSessionToken(token) {
  try {
    if (token) {
      localStorage.setItem(CART_SESSION_KEY, String(token));
    } else {
      localStorage.removeItem(CART_SESSION_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function resolveMediaUrl(url) {
  if (!url) return null;
  if (/^https?:\/\//i.test(url) || url.startsWith('/images/')) return url;
  if (url.startsWith('/')) return `${MEDIA_BASE_URL}${url}`;
  return url;
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const tokens = getStoredTokens();
  if (tokens?.access && !config.headers?.Authorization) {
    config.headers.Authorization = `Bearer ${tokens.access}`;
  }
  const cartSession = getCartSessionToken();
  if (cartSession && !config.headers?.['X-Cart-Session']) {
    config.headers['X-Cart-Session'] = cartSession;
  }
  return config;
});

let isRefreshing = false;
let failedQueue = [];

function processQueue(error, newAccessToken = null) {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve(newAccessToken);
    }
  });
  failedQueue = [];
}

apiClient.interceptors.response.use(
  (response) => {
    const headerSession = response.headers?.['x-cart-session'];
    if (headerSession) {
      setCartSessionToken(headerSession);
    }
    return response;
  },
  async (error) => {
    const originalRequest = error?.config;
    const statusCode = error?.response?.status;
    const url = originalRequest?.url || '';

    const skipRefresh =
      !originalRequest ||
      originalRequest._retry ||
      url.includes('/auth/login/') ||
      url.includes('/auth/register/') ||
      url.includes('/auth/token/refresh/');

    if (statusCode === 401 && !skipRefresh) {
      const tokens = getStoredTokens();
      if (!tokens?.refresh) {
        clearStoredTokens();
        window.dispatchEvent(new CustomEvent('dukatech:auth-expired'));
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((newAccess) => {
          originalRequest.headers.Authorization = `Bearer ${newAccess}`;
          return apiClient(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshRes = await axios.post(`${API_BASE_URL}/auth/token/refresh/`, {
          refresh: tokens.refresh,
        });
        const newTokens = refreshRes?.data?.data;
        if (!newTokens?.access) {
          throw new Error('Refresh did not return access token');
        }
        setStoredTokens({
          access: newTokens.access,
          refresh: newTokens.refresh || tokens.refresh,
        });
        processQueue(null, newTokens.access);
        originalRequest.headers.Authorization = `Bearer ${newTokens.access}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        clearStoredTokens();
        window.dispatchEvent(new CustomEvent('dukatech:auth-expired'));
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export function unwrapData(response) {
  return response?.data?.data;
}

export function extractApiError(err, fallback = 'Something went wrong. Please try again.') {
  const payload = err?.response?.data;
  const fieldErrors = {};

  if (payload?.errors && typeof payload.errors === 'object' && !Array.isArray(payload.errors)) {
    Object.entries(payload.errors).forEach(([key, val]) => {
      if (Array.isArray(val) && val.length > 0) {
        fieldErrors[key] = String(val[0]);
      } else if (typeof val === 'string') {
        fieldErrors[key] = val;
      }
    });
  }

  const firstFieldMsg = Object.values(fieldErrors)[0];
  const message =
    payload?.message && payload.message !== 'Validation failed'
      ? payload.message
      : firstFieldMsg || payload?.message || err?.message || fallback;

  return { message, fieldErrors };
}
