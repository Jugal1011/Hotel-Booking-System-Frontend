import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import type { ApiResponse, Role } from '../types/api';

const TOKEN_KEY = 'stayfinder_access_token';

function resolveApiBaseUrl(): string {
  const raw = (
    import.meta.env.VITE_API_BASE_URL ||
    ''
  ).trim();

  if (!raw) {
    return '/api/v1';
  }

  const normalized = raw.replace(/\/+$/, '');
  if (normalized.endsWith('/api/v1')) {
    return normalized;
  }
  return `${normalized}/api/v1`;
}

const API_BASE_URL = resolveApiBaseUrl();

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export interface DecodedJwt {
  sub?: string;
  email?: string;
  roles: Role[];
  exp?: number;
}

export function decodeJwt(token: string | null): DecodedJwt | null {
  if (!token) return null;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    const parsed = JSON.parse(jsonPayload) as {
      sub?: string;
      email?: string;
      roles?: string | string[];
      exp?: number;
    };
    const roles: Role[] = [];
    const rawRoles = Array.isArray(parsed.roles)
      ? parsed.roles.join(',')
      : parsed.roles || '';
    if (rawRoles.includes('HOTEL_MANAGER')) roles.push('HOTEL_MANAGER');
    if (rawRoles.includes('GUEST')) roles.push('GUEST');
    return {
      sub: parsed.sub,
      email: parsed.email,
      roles,
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

export function extractApiError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const axiosErr = error as AxiosError<ApiResponse<unknown>>;
    const apiErr = axiosErr.response?.data?.error;
    if (apiErr) {
      if (apiErr.subErrors && apiErr.subErrors.length > 0) {
        return `${apiErr.message}: ${apiErr.subErrors.join(', ')}`;
      }
      return apiErr.message || 'Request failed';
    }
    if (axiosErr.response?.status === 401) {
      return 'Your session has expired. Please sign in again.';
    }
    if (axiosErr.response?.status === 403) {
      return 'You do not have permission to perform this action.';
    }
    if (axiosErr.message) return axiosErr.message;
  }
  if (error instanceof Error) return error.message;
  return 'An unexpected error occurred';
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getStoredToken();
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = axios
      .post<ApiResponse<{ accessToken: string }>>(
        `${API_BASE_URL}/auth/refresh`,
        {},
        { withCredentials: true }
      )
      .then((res) => {
        const newToken = res.data?.data?.accessToken ?? null;
        setStoredToken(newToken);
        return newToken;
      })
      .catch(() => {
        setStoredToken(null);
        return null;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean })
      | undefined;

    if (!originalRequest) return Promise.reject(error);

    const url = originalRequest.url || '';
    const isAuthRoute =
      url.includes('/auth/login') ||
      url.includes('/auth/signup') ||
      url.includes('/auth/refresh');

    if (error.response?.status === 401 && !originalRequest._retry && !isAuthRoute) {
      originalRequest._retry = true;
      const newToken = await refreshAccessToken();
      if (newToken) {
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(originalRequest);
      }
      window.dispatchEvent(new Event('stayfinder:unauthorized'));
    }

    return Promise.reject(error);
  }
);

export function unwrap<T>(response: { data: ApiResponse<T> }): T {
  if (response.data?.error) {
    throw new Error(response.data.error.message || 'Request failed');
  }
  return response.data.data;
}
