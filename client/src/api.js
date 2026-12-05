import { previewStore } from './data/seedPreview';

let offlinePreview = false;

export function setOfflinePreviewMode(enabled) {
  offlinePreview = Boolean(enabled);
}

export function isOfflinePreviewMode() {
  return offlinePreview;
}

async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}`);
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
