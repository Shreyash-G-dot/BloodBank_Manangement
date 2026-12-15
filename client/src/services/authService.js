import { ENDPOINTS } from '../config/api';
import { apiRequest, getStoredToken, setStoredToken } from './apiClient';

function storeCsrfToken(token) {
  if (!token) return;
  try { sessionStorage.setItem('hemopulse_csrf', token); } catch { /* restricted storage */ }
}

export const authService = {
  getToken: getStoredToken,
  clearToken() {
    setStoredToken('');
    try { sessionStorage.removeItem('hemopulse_csrf'); } catch { /* restricted storage */ }
  },

  async login(username, password) {
    const data = await apiRequest(ENDPOINTS.auth.login, {
      method: 'POST',
      body: { username, password },
      includeAuth: false,
    });
    setStoredToken(data.token);
    storeCsrfToken(data.csrfToken);
    return data;
  },

  async getMe() {
    return apiRequest(ENDPOINTS.auth.me);
  },

  async loginWithGoogle(credential) {
    const data = await apiRequest(ENDPOINTS.auth.google, { method: 'POST', body: { credential }, includeAuth: false });
    setStoredToken(data.access);
    storeCsrfToken(data.csrfToken);
    return data.user;
  },

  async loginWithPassword(email, password) {
    const data = await apiRequest(ENDPOINTS.auth.password, { method: 'POST', body: { email, password }, includeAuth: false });
    setStoredToken(data.access);
    storeCsrfToken(data.csrfToken);
    return data.user;
  },

  async registerCustomer(name, email, password) {
    const data = await apiRequest(ENDPOINTS.auth.register, { method: 'POST', body: { name, email, password }, includeAuth: false });
    setStoredToken(data.access);
    storeCsrfToken(data.csrfToken);
    return data.user;
  },

  async logout() {
    // Google Identity Services keeps account-selection state in a browser cookie.
    // Clear its automatic-selection state as well as our own app session so the
    // next explicit sign-in goes through a fresh Google credential response.
    try { window.google?.accounts?.id?.disableAutoSelect?.(); } catch { /* GIS may not be loaded */ }
    try {
      if (getStoredToken()) {
        await apiRequest(ENDPOINTS.auth.logout, { method: 'POST' });
      }
    } catch {
      // Clear local session regardless of server response
    } finally {
      this.clearToken();
    }
    return { ok: true };
  },
};
