import { beforeEach, describe, expect, it } from 'vitest';
import { TABLE_PRIMARY_KEYS } from '../data/seedData';
import { mockService, resetSeedStore } from '../services/mockService';

if (typeof globalThis.sessionStorage === 'undefined') {
  const store = new Map();
  globalThis.sessionStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear(),
  };
}

describe('mockService (Seed Mode)', () => {
  beforeEach(() => {
    resetSeedStore();
    sessionStorage.clear();
  });

  it('returns healthy seed status and public overview aggregates', async () => {
    const health = await mockService.getHealth();
    expect(health.ok).toBe(true);
    expect(health.mode).toBe('seed');

    const overview = await mockService.getPublicOverview();
    expect(overview.bloodInventory).toHaveLength(8);
    expect(overview.bloodBanks.length).toBe(10);
    expect(overview.summary.total_units).toBe(182);
  });

  it('supports demo admin login, session verification, and logout', async () => {
    await expect(mockService.login('', '123')).rejects.toThrow();

    const res = await mockService.login('admin', 'demo1234');
    expect(res.user.username).toBe('admin');

    const me = await mockService.getMe();
    expect(me.user.username).toBe('admin');

    await mockService.logout();
    await expect(mockService.getMe()).rejects.toThrow();
  });

  it('returns enriched dashboard and all 12 tables with local CRUD', async () => {
    const dash = await mockService.getDashboard();
    expect(dash.counts.donors).toBe(10);
    expect(dash.bloodInventory).toHaveLength(8);

    for (const table of Object.keys(TABLE_PRIMARY_KEYS)) {
      const res = await mockService.getTableRows(table);
      expect(res.rows.length).toBeGreaterThan(0);
    }

    const created = await mockService.createRow('donor', {
      name: 'Test Donor',
      age: 25,
      blood_group: 'O+',
      phone: '9999999999',
      city: 'Pune',
      email: 'testdonor@example.com',
    });
    expect(created.id).toBe(11);

    const updated = await mockService.updateRow('donor', 11, { city: 'Mumbai' });
    expect(updated.row.city).toBe('Mumbai');

    await mockService.deleteRow('donor', 11);
    const afterDelete = await mockService.getTableRows('donor');
    expect(afterDelete.rows.some((r) => r.donor_id === 11)).toBe(false);
  });

  it('enforces schema validation rules in seed mode', async () => {
    await expect(
      mockService.createRow('donor', { name: 'Young', age: 16, blood_group: 'A+' })
    ).rejects.toThrow('18');

    await expect(
      mockService.createRow('blood_donation', { quantity: 400 })
    ).rejects.toThrow('349');
  });
});
