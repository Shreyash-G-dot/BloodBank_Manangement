import { API_CONFIG, buildApiUrl } from '../config/api';

const TOKEN_STORAGE_KEY = 'hemopulse_admin_token';

export function getStoredToken() {
  try {
    return sessionStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage failures in restricted browser modes
  }
}

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'HTTP_ERROR', details = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export async function apiRequest(endpoint, options = {}) {
  const {
    method = 'GET',
    body,
    headers = {},
    timeoutMs = API_CONFIG.timeoutMs,
    includeAuth = true,
  } = options;

  const url = buildApiUrl(endpoint);
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), timeoutMs);

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const token = includeAuth ? getStoredToken() : '';

  const requestHeaders = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...headers,
  };

  let serializedBody = body;
  if (body !== undefined && body !== null && !isFormData && typeof body !== 'string') {
    serializedBody = JSON.stringify(body);
  }

  try {
    const response = await fetch(url, {
      method,
      headers: requestHeaders,
      body: serializedBody,
      signal: controller.signal,
    });

    const contentType = response.headers.get('content-type') || '';
    const payload = contentType.includes('application/json')
      ? await response.json().catch(() => ({}))
      : await response.text().catch(() => '');

    if (!response.ok) {
      const errorMessage =
        (typeof payload === 'object' && payload?.error) ||
        (typeof payload === 'string' && payload.trim()) ||
        `Request failed with status ${response.status}`;

      throw new ApiError(errorMessage, {
        status: response.status,
        code: response.status === 401 ? 'UNAUTHORIZED' : 'HTTP_ERROR',
        details: payload,
      });
    }

    return payload;
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }
    if (err?.name === 'AbortError') {
      throw new ApiError(`Request timed out after ${Math.round(timeoutMs / 1000)}s.`, {
        status: 0,
        code: 'TIMEOUT',
      });
    }
    throw new ApiError(
      `Unable to reach the backend API (${API_CONFIG.baseUrl}). Verify the server is running and CORS allows this origin.`,
      {
        status: 0,
        code: 'NETWORK_OR_CORS',
      }
    );
  } finally {
    clearTimeout(timerId);
  }
}
