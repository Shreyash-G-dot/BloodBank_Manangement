import { previewStore } from './data/seedPreview';

const TOKEN_STORAGE_KEY = 'hemopulse_admin_token';
let offlinePreview = false;

export function setOfflinePreviewMode(enabled) {
  offlinePreview = Boolean(enabled);
}

export function isOfflinePreviewMode() {
  return offlinePreview;
}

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
    // Ignore storage failures
  }
}

async function request(url, options = {}) {
  const token = getStoredToken();
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(data.error || `Request failed with status ${response.status}`);
    err.status = response.status;
    throw err;
  }
  return data;
}

export const api = {
  getHealth: async () => {
    try {
      const res = await fetch('/api/health');
      return await res.json();
    } catch {
      return {
        ok: false,
        host: 'localhost',
        port: 3306,
        database: 'Blood_Bank_Management_System',
        error: 'Backend API server (port 5000) is not reachable.',
      };
    }
  },
  getPublicOverview: () =>
    offlinePreview
      ? Promise.resolve(previewStore.getPublicOverview())
      : request('/api/public/overview'),
  login: async (username, password) => {
    if (offlinePreview) {
      throw new Error('Admin login requires the backend API server and server/.env configuration.');
    }
    const data = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    setStoredToken(data.token);
    return data;
  },
  getMe: async () => {
    if (offlinePreview) {
      throw new Error('Admin authentication requires the backend API server.');
    }
    return request('/api/auth/me');
  },
  logout: async () => {
    try {
      if (!offlinePreview && getStoredToken()) {
        await request('/api/auth/logout', { method: 'POST' });
      }
    } catch {
      // Clear local session regardless
    } finally {
      setStoredToken('');
    }
  },
  getDashboard: () =>
    offlinePreview ? Promise.resolve(previewStore.getDashboard()) : request('/api/dashboard'),
  getTableRows: (tableName) =>
    offlinePreview
      ? Promise.resolve(previewStore.getTableRows(tableName))
      : request(`/api/tables/${tableName}`),
  createRow: (tableName, payload) =>
    offlinePreview
      ? Promise.resolve(previewStore.createRow(tableName, payload))
      : request(`/api/tables/${tableName}`, {
          method: 'POST',
          body: JSON.stringify(payload),
        }),
  updateRow: (tableName, id, payload) =>
    offlinePreview
      ? Promise.resolve(previewStore.updateRow(tableName, id, payload))
      : request(`/api/tables/${tableName}/${id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        }),
  deleteRow: (tableName, id) =>
    offlinePreview
      ? Promise.resolve(previewStore.deleteRow(tableName, id))
      : request(`/api/tables/${tableName}/${id}`, {
          method: 'DELETE',
        }),
};
