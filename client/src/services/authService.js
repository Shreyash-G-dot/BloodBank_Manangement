import { API_CONFIG, ENDPOINTS } from '../config/api';
import { apiRequest, getStoredToken, setStoredToken } from './apiClient';

let mockServicePromise = null;
function getMockService() {
  if (!mockServicePromise) {
    mockServicePromise = import('./mockService').then((m) => m.mockService);
  }
  return mockServicePromise;
}

export const authService = {
  getToken: getStoredToken,
  clearToken: () => setStoredToken(''),

  async login(username, password) {
    if (API_CONFIG.enableSeedData) {
      const mock = await getMockService();
      return mock.login(username, password);
    }
    const data = await apiRequest(ENDPOINTS.auth.login, {
      method: 'POST',
      body: { username, password },
      includeAuth: false,
    });
    setStoredToken(data.token);
    return data;
  },

  async getMe() {
    if (API_CONFIG.enableSeedData) {
      const mock = await getMockService();
      return mock.getMe();
    }
    return apiRequest(ENDPOINTS.auth.me);
  },

  async logout() {
    if (API_CONFIG.enableSeedData) {
      const mock = await getMockService();
      return mock.logout();
    }
    try {
      if (getStoredToken()) {
        await apiRequest(ENDPOINTS.auth.logout, { method: 'POST' });
      }
    } catch {
      // Clear local session regardless of server response
    } finally {
      setStoredToken('');
    }
    return { ok: true };
  },
};
