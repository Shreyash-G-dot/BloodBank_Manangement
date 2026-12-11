import { BLOOD_GROUPS, INITIAL_SEED_DATA, TABLE_PRIMARY_KEYS } from '../data/seedData';
import { ApiError, getStoredToken, setStoredToken } from './apiClient';

const SEED_TOKEN_PREFIX = 'seed-session:';
let state = structuredClone(INITIAL_SEED_DATA);

export function resetSeedStore() {
  state = structuredClone(INITIAL_SEED_DATA);
}

function daysDiff(dateStr) {
  if (!dateStr) return null;
  const target = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((target - today) / 86400000);
}

function enrichRows(tableName) {
  const rows = state[tableName] || [];
  const donorById = new Map(state.donor.map((d) => [d.donor_id, d]));
  const hospitalById = new Map(state.hospital.map((h) => [h.hospital_id, h]));
  const recipientById = new Map(state.recipient.map((r) => [r.recipient_id, r]));
  const bankById = new Map(state.blood_bank.map((b) => [b.bank_id, b]));
  const stockById = new Map(state.blood_stock.map((s) => [s.stock_id, s]));
  const reqById = new Map(state.blood_request.map((r) => [r.request_id, r]));
  const donById = new Map(state.blood_donation.map((d) => [d.donation_id, d]));

  return rows
    .map((row) => {
      if (tableName === 'recipient') {
        const h = hospitalById.get(row.hospital_id);
        return { ...row, hospital_address: h?.Address, hospital_city: h?.city };
      }
      if (tableName === 'blood_stock') {
        const b = bankById.get(row.bank_id);
        return {
          ...row,
          bank_name: b?.bank_name,
          bank_city: b?.city,
          days_to_expiry: daysDiff(row.expiry_date),
        };
      }
      if (tableName === 'blood_donation') {
        return {
          ...row,
          donor_name: donorById.get(row.donor_id)?.name,
          bank_name: bankById.get(row.bank_id)?.bank_name,
        };
      }
      if (tableName === 'blood_request') {
        const h = hospitalById.get(row.hospital_id);
        return {
          ...row,
          recipient_name: recipientById.get(row.recipient_id)?.name,
          hospital_address: h?.Address,
          hospital_city: h?.city,
        };
      }
      if (tableName === 'blood_transaction') {
        const req = reqById.get(row.request_id);
        const st = stockById.get(row.stock_id);
        const bank = st ? bankById.get(st.bank_id) : null;
        return {
          ...row,
          request_blood_group: req?.blood_group,
          component_type: st?.component_type,
          bank_name: bank?.bank_name,
        };
      }
      if (tableName === 'doctor') {
        const h = hospitalById.get(row.hospital_id);
        return { ...row, hospital_address: h?.Address, hospital_city: h?.city };
      }
      if (tableName === 'blood_test') {
        return {
          ...row,
          donor_name: donorById.get(row.donor_id)?.name,
          donation_date: donById.get(row.donation_id)?.donation_date,
        };
      }
      if (tableName === 'appointment') {
        return {
          ...row,
          donor_name: donorById.get(row.donor_id)?.name,
          bank_name: bankById.get(row.bank_id)?.bank_name,
        };
      }
      return { ...row };
    })
    .sort((a, b) => Number(b[TABLE_PRIMARY_KEYS[tableName]]) - Number(a[TABLE_PRIMARY_KEYS[tableName]]));
}

function validateSeedPayload(tableName, payload) {
  if (tableName === 'donor' && payload.age !== undefined && Number(payload.age) < 18) {
    throw new ApiError('Donor age must be 18 or older.', { status: 400 });
  }
  if (tableName === 'blood_donation' && payload.quantity !== undefined) {
    const qty = Number(payload.quantity);
    if (qty < 50 || qty >= 350) {
      throw new ApiError('Donation quantity must be between 50 and 349 ml.', { status: 400 });
    }
  }
}

export const mockService = {
  async getHealth() {
    return {
      ok: true,
      mode: 'seed',
      mysqlConnected: false,
      mysqlError: null,
      host: 'browser-memory',
      port: null,
      database: 'Seed_Demo_Store',
      timestamp: new Date().toISOString(),
    };
  },

  async login(username, password) {
    const cleanUser = String(username || '').trim();
    const cleanPass = String(password || '');
    if (!cleanUser || cleanPass.length < 4) {
      throw new ApiError('Enter a username and a password (at least 4 characters) for Seed Demo mode.', {
        status: 401,
        code: 'UNAUTHORIZED',
      });
    }
    const token = `${SEED_TOKEN_PREFIX}${cleanUser}`;
    setStoredToken(token);
    return {
      token,
      user: {
        username: cleanUser,
        role: 'admin',
        mode: 'seed',
      },
    };
  },

  async getMe() {
    const token = getStoredToken();
    if (!token || !token.startsWith(SEED_TOKEN_PREFIX)) {
      throw new ApiError('Admin session expired or missing.', {
        status: 401,
        code: 'UNAUTHORIZED',
      });
    }
    const username = token.slice(SEED_TOKEN_PREFIX.length) || 'demo-admin';
    return {
      user: {
        username,
        role: 'admin',
        mode: 'seed',
      },
    };
  },

  async logout() {
    setStoredToken('');
    return { ok: true };
  },

  async getPublicOverview() {
    const bankById = new Map(state.blood_bank.map((b) => [b.bank_id, b]));
    const bloodInventory = BLOOD_GROUPS.map((group) => {
      const matchingStocks = state.blood_stock.filter(
        (s) => s.blood_group === group && Number(s.units_available || 0) > 0
      );
      const banks = matchingStocks.map((s) => {
        const b = bankById.get(s.bank_id);
        return {
          bank_id: s.bank_id,
          bank_name: b?.bank_name || `Center #${s.bank_id}`,
          city: b?.city || '',
          component_type: s.component_type || 'Whole Blood',
          units_available: Number(s.units_available || 0),
        };
      });
      return {
        blood_group: group,
        total_units: state.blood_stock
          .filter((s) => s.blood_group === group)
          .reduce((sum, s) => sum + Number(s.units_available || 0), 0),
        bank_count: new Set(banks.map((b) => b.bank_id)).size,
        banks,
      };
    });

    return {
      fetchedAt: new Date().toISOString(),
      source: 'seed',
      summary: {
        total_units: state.blood_stock.reduce((sum, s) => sum + Number(s.units_available || 0), 0),
        total_banks: state.blood_bank.length,
        total_hospitals: state.hospital.length,
        total_donors: state.donor.length,
        fulfilled_requests: state.blood_request.filter((r) => r.request_status === 'Done').length,
        pending_requests: state.blood_request.filter((r) => r.request_status === 'Pending').length,
      },
      bloodInventory,
      bloodBanks: [...state.blood_bank]
        .sort((a, b) => String(a.bank_name).localeCompare(String(b.bank_name)))
        .map(({ bank_id, bank_name, address, city, state: st, phone }) => {
          const bankStocks = state.blood_stock.filter(
            (s) => s.bank_id === bank_id && Number(s.units_available || 0) > 0
          );
          return {
            bank_id,
            bank_name,
            address,
            city,
            state: st,
            phone,
            available_groups: Array.from(new Set(bankStocks.map((s) => s.blood_group))),
            total_units: bankStocks.reduce((sum, s) => sum + Number(s.units_available || 0), 0),
          };
        }),
    };
  },

  async getDashboard() {
    const stocks = enrichRows('blood_stock');
    const requests = enrichRows('blood_request');
    const transactions = enrichRows('blood_transaction');
    const appointments = enrichRows('appointment');
    const tests = enrichRows('blood_test');

    const bloodInventory = BLOOD_GROUPS.map((group) => {
      const matching = stocks.filter((s) => s.blood_group === group);
      return {
        blood_group: group,
        total_units: matching.reduce((sum, s) => sum + Number(s.units_available || 0), 0),
        batch_count: matching.length,
      };
    });

    const compMap = new Map();
    for (const s of stocks) {
      const key = s.component_type || 'Unspecified';
      compMap.set(key, (compMap.get(key) || 0) + Number(s.units_available || 0));
    }

    const flaggedTests = tests.filter(
      (t) =>
        t.HIV_result !== 'Negative' ||
        t.Hepatitis_result !== 'Negative' ||
        t.malaria_result !== 'Negative'
    );

    return {
      fetchedAt: new Date().toISOString(),
      source: 'seed',
      counts: {
        donors: state.donor.length,
        hospitals: state.hospital.length,
        recipients: state.recipient.length,
        blood_banks: state.blood_bank.length,
        total_units: stocks.reduce((sum, s) => sum + Number(s.units_available || 0), 0),
        stock_batches: stocks.length,
        donations: state.blood_donation.length,
        pending_donations: state.blood_donation.filter((d) => String(d.donation_status).includes('pending')).length,
        requests: requests.length,
        pending_requests: requests.filter((r) => r.request_status === 'Pending').length,
        high_priority_pending: requests.filter((r) => r.request_status === 'Pending' && r.priority === 'High').length,
        transactions: transactions.length,
        doctors: state.doctor.length,
        staff: state.staff.length,
        blood_tests: tests.length,
        flagged_tests: flaggedTests.length,
        appointments: appointments.length,
        scheduled_appointments: appointments.filter((a) => a.appointment_status === 'Scheduled').length,
      },
      bloodInventory,
      componentBreakdown: Array.from(compMap.entries())
        .map(([component_type, total_units]) => ({ component_type, total_units }))
        .sort((a, b) => b.total_units - a.total_units),
      expiringStock: [...stocks]
        .sort((a, b) => String(a.expiry_date).localeCompare(String(b.expiry_date)))
        .slice(0, 8),
      urgentRequests: [...requests]
        .sort((a, b) => {
          if (a.request_status !== b.request_status) return a.request_status === 'Pending' ? -1 : 1;
          if (a.priority !== b.priority) return a.priority === 'High' ? -1 : 1;
          return String(b.request_date).localeCompare(String(a.request_date));
        })
        .slice(0, 8),
      recentTransactions: transactions.slice(0, 8),
      upcomingAppointments: appointments.slice(0, 6),
      flaggedTests,
    };
  },

  async getTableRows(tableName) {
    if (!TABLE_PRIMARY_KEYS[tableName]) {
      throw new ApiError(`Unknown table "${tableName}".`, { status: 404 });
    }
    return {
      table: tableName,
      primaryKey: TABLE_PRIMARY_KEYS[tableName],
      rows: enrichRows(tableName),
    };
  },

  async createRow(tableName, payload) {
    const pk = TABLE_PRIMARY_KEYS[tableName];
    if (!pk) throw new ApiError(`Unknown table "${tableName}".`, { status: 404 });
    validateSeedPayload(tableName, payload);

    const rows = state[tableName];
    const nextId = rows.reduce((max, r) => Math.max(max, Number(r[pk] || 0)), 0) + 1;
    const newRow = { ...payload, [pk]: nextId };
    rows.push(newRow);
    return { id: nextId, row: enrichRows(tableName).find((r) => r[pk] === nextId) };
  },

  async updateRow(tableName, id, payload) {
    const pk = TABLE_PRIMARY_KEYS[tableName];
    if (!pk) throw new ApiError(`Unknown table "${tableName}".`, { status: 404 });
    validateSeedPayload(tableName, payload);

    const idx = state[tableName].findIndex((r) => String(r[pk]) === String(id));
    if (idx === -1) throw new ApiError('Record not found.', { status: 404 });
    state[tableName][idx] = { ...state[tableName][idx], ...payload };
    return { row: enrichRows(tableName).find((r) => String(r[pk]) === String(id)) };
  },

  async deleteRow(tableName, id) {
    const pk = TABLE_PRIMARY_KEYS[tableName];
    if (!pk) throw new ApiError(`Unknown table "${tableName}".`, { status: 404 });
    state[tableName] = state[tableName].filter((r) => String(r[pk]) !== String(id));
    return { deleted: true, id };
  },
};
