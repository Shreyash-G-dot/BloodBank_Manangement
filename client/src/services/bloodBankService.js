import { API_CONFIG, ENDPOINTS } from '../config/api';
import { apiRequest } from './apiClient';
import { mockService } from './mockService';

export const bloodBankService = {
  isSeedMode() {
    return API_CONFIG.enableSeedData;
  },

  async getHealth() {
    if (API_CONFIG.enableSeedData) {
      return mockService.getHealth();
    }
    try {
      return await apiRequest(ENDPOINTS.health, { includeAuth: false });
    } catch (err) {
      return {
        ok: false,
        mode: 'disconnected',
        mysqlConnected: false,
        host: API_CONFIG.baseUrl,
        database: 'Blood_Bank_Management_System',
        error: err.message || 'Backend API server is not reachable.',
        code: err.code || 'NETWORK_OR_CORS',
      };
    }
  },

  async getPublicOverview() {
    if (API_CONFIG.enableSeedData) {
      return mockService.getPublicOverview();
    }
    return apiRequest(ENDPOINTS.publicOverview, { includeAuth: false });
  },

  async getDashboard() {
    if (API_CONFIG.enableSeedData) {
      return mockService.getDashboard();
    }
    return apiRequest(ENDPOINTS.dashboard);
  },

  async getTableRows(tableName) {
    if (API_CONFIG.enableSeedData) {
      return mockService.getTableRows(tableName);
    }
    return apiRequest(ENDPOINTS.tables.list(tableName));
  },

  async createRow(tableName, payload) {
    if (API_CONFIG.enableSeedData) {
      return mockService.createRow(tableName, payload);
    }
    return apiRequest(ENDPOINTS.tables.list(tableName), {
      method: 'POST',
      body: payload,
    });
  },

  async updateRow(tableName, id, payload) {
    if (API_CONFIG.enableSeedData) {
      return mockService.updateRow(tableName, id, payload);
    }
    return apiRequest(ENDPOINTS.tables.byId(tableName, id), {
      method: 'PUT',
      body: payload,
    });
  },

  async deleteRow(tableName, id) {
    if (API_CONFIG.enableSeedData) {
      return mockService.deleteRow(tableName, id);
    }
    return apiRequest(ENDPOINTS.tables.byId(tableName, id), {
      method: 'DELETE',
    });
  },
};
