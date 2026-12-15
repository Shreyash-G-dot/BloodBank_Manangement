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

function getCookie(name) {
  if (typeof document === 'undefined') return '';
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : '';
}

function getCsrfToken() {
  try { return getCookie('csrftoken') || sessionStorage.getItem('hemopulse_csrf') || ''; }
  catch { return getCookie('csrftoken'); }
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
    let response = await fetch(url, {
      method,
      headers: { ...requestHeaders, ...(method !== 'GET' && getCsrfToken() ? { 'X-CSRFToken': getCsrfToken() } : {}) },
      body: serializedBody,
      signal: controller.signal,
      credentials: 'include',
    });

    if (response.status === 401 && token && endpoint !== '/auth/token/refresh/') {
      let csrfToken = getCsrfToken();
      if (!csrfToken) {
        const csrfResponse = await fetch(buildApiUrl('/auth/csrf/'), { credentials: 'include', signal: controller.signal });
        const csrfPayload = csrfResponse.ok ? await csrfResponse.json().catch(() => ({})) : {};
        csrfToken = csrfPayload.csrfToken || '';
        if (csrfToken) { try { sessionStorage.setItem('hemopulse_csrf', csrfToken); } catch { /* restricted storage */ } }
      }
      const refreshResponse = await fetch(buildApiUrl('/auth/token/refresh/'), {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json', 'X-CSRFToken': csrfToken }, body: '{}', signal: controller.signal,
      });
      const refreshed = refreshResponse.ok ? await refreshResponse.json().catch(() => ({})) : null;
      if (refreshed?.access) {
        setStoredToken(refreshed.access);
        requestHeaders.Authorization = `Bearer ${refreshed.access}`;
        requestHeaders['X-CSRFToken'] = csrfToken;
        response = await fetch(url, { method, headers: requestHeaders, body: serializedBody, signal: controller.signal, credentials: 'include' });
      } else {
        setStoredToken('');
        try { sessionStorage.removeItem('hemopulse_csrf'); } catch { /* restricted storage */ }
      }
    }

    const contentType = response.headers.get('content-type') || '';
    const payload = contentType.includes('application/json')
      ? await response.json().catch(() => ({}))
      : await response.text().catch(() => '');

    if (!response.ok) {
      const fieldError = typeof payload === 'object' && payload
        ? Object.values(payload).flat().find((value) => typeof value === 'string')
        : '';
      const errorMessage =
        (typeof payload === 'object' && payload?.error) ||
        (typeof payload === 'object' && payload?.detail) ||
        fieldError ||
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
