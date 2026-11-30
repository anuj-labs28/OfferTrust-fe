import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import type { ApiResponse, AuthResponse } from '@/shared/types/api';

// Empty string = same-origin (used on Vercel with /api proxy). Unset falls back to local API.
const BASE_URL =
  import.meta.env.VITE_API_BASE_URL === undefined
    ? 'http://localhost:8081'
    : import.meta.env.VITE_API_BASE_URL;

const AUTH_STORAGE_KEY = 'offertrust_auth';

export function getStoredAuth(): AuthResponse | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AuthResponse) : null;
  } catch {
    return null;
  }
}

export function setStoredAuth(auth: AuthResponse | null) {
  if (!auth) {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  } else {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth));
  }
}

// Event bus for global rate limit & auth expiry notifications
type RateLimitListener = (retryAfterSeconds: number, message: string) => void;
type AuthExpiredListener = () => void;

let rateLimitListener: RateLimitListener | null = null;
let authExpiredListener: AuthExpiredListener | null = null;

export function onRateLimit(listener: RateLimitListener) {
  rateLimitListener = listener;
}

export function onAuthExpired(listener: AuthExpiredListener) {
  authExpiredListener = listener;
}

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}> = [];

function processQueue(error: unknown, token: string | null = null) {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else if (token) {
      prom.resolve(token);
    }
  });
  failedQueue = [];
}

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const auth = getStoredAuth();
  if (auth?.accessToken && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${auth.accessToken}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiResponse<unknown>>) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // Handle 429 Rate Limiting
    if (error.response?.status === 429) {
      const retryHeader = error.response.headers?.['retry-after'];
      const retrySeconds = retryHeader ? parseInt(String(retryHeader), 10) || 60 : 60;
      const msg =
        error.response.data?.message ||
        `Rate limit exceeded. Please wait ${retrySeconds} seconds before retrying.`;
      rateLimitListener?.(retrySeconds, msg);
      return Promise.reject(error);
    }

    // Handle 401 Token Refresh
    const isAuthEndpoint =
      originalRequest?.url?.includes('/api/v1/auth/login') ||
      originalRequest?.url?.includes('/api/v1/auth/register') ||
      originalRequest?.url?.includes('/api/v1/auth/refresh');

    if (error.response?.status === 401 && originalRequest && !originalRequest._retry && !isAuthEndpoint) {
      const auth = getStoredAuth();
      if (!auth?.refreshToken) {
        setStoredAuth(null);
        authExpiredListener?.();
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise<string>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((newToken) => {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return apiClient(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const res = await axios.post<ApiResponse<AuthResponse>>(
          `${BASE_URL}/api/v1/auth/refresh`,
          { refreshToken: auth.refreshToken },
          { headers: { 'Content-Type': 'application/json' } }
        );
        const newAuth = res.data.data;
        setStoredAuth(newAuth);
        processQueue(null, newAuth.accessToken);
        originalRequest.headers.Authorization = `Bearer ${newAuth.accessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        setStoredAuth(null);
        authExpiredListener?.();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export function extractApiError(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as Partial<ApiResponse<unknown>> & { errors?: Record<string, string> };
    if (data?.errors && typeof data.errors === 'object') {
      const first = Object.values(data.errors)[0];
      if (first) return first;
    }
    if (data?.message) return data.message;
    if (err.response?.status === 429) return 'Too many requests. Please slow down and try again shortly.';
    if (err.message) return err.message;
  }
  if (err instanceof Error) return err.message;
  return 'An unexpected error occurred';
}
