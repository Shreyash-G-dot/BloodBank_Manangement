import { API_CONFIG, ENDPOINTS } from '../config/api';
import { apiRequest, getStoredToken, setStoredToken } from './apiClient';
import { mockService } from './mockService';

export const authService = {
  getToken: getStoredToken,
  clearToken: () => setStoredToken(''),

  async login(username, password) {
    if (API_CONFIG.enableSeedData) {
      return mockService.login(username, password);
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
      return mockService.getMe();
    }
    return apiRequest(ENDPOINTS.auth.me);
  },

  async logout() {
    if (API_CONFIG.enableSeedData) {
      return mockService.logout();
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
