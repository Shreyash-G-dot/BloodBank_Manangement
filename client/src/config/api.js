const rawBaseUrl = import.meta.env.VITE_API_BASE_URL || '/api';
const normalizedBaseUrl = rawBaseUrl.replace(/\/+$/, '') || '/api';

const parsedTimeout = Number(import.meta.env.VITE_API_TIMEOUT_MS);
const timeoutMs = Number.isFinite(parsedTimeout) && parsedTimeout >= 1000 ? parsedTimeout : 10000;

export const API_CONFIG = {
  baseUrl: normalizedBaseUrl,
  timeoutMs,
  enableSeedData: String(import.meta.env.VITE_ENABLE_SEED_DATA).toLowerCase() === 'true',
};

export const ENDPOINTS = {
  health: '/health',
  publicOverview: '/public/overview',
  auth: {
    login: '/auth/login',
    me: '/auth/me',
    logout: '/auth/logout',
    google: '/auth/google/',
    password: '/auth/password/',
    register: '/auth/register/',
    refresh: '/auth/token/refresh/',
    csrf: '/auth/csrf/',
  },
  dashboard: '/dashboard',
  tables: {
    list: (tableName) => `/tables/${encodeURIComponent(tableName)}`,
    byId: (tableName, id) => `/tables/${encodeURIComponent(tableName)}/${encodeURIComponent(id)}`,
  },
};

export function buildApiUrl(endpoint) {
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${API_CONFIG.baseUrl}${path}`;
}
