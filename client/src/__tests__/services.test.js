import { afterEach, describe, expect, it, vi } from 'vitest';

describe('seed vs backend mode separation', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it('uses mockService when VITE_ENABLE_SEED_DATA=true without hitting fetch', async () => {
    vi.stubEnv('VITE_ENABLE_SEED_DATA', 'true');
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);

    const { bloodBankService } = await import('../services/bloodBankService');
    expect(bloodBankService.isSeedMode()).toBe(true);

    const overview = await bloodBankService.getPublicOverview();
    expect(overview.summary.total_units).toBe(182);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('calls backend API and never leaks seed data when VITE_ENABLE_SEED_DATA=false', async () => {
    vi.stubEnv('VITE_ENABLE_SEED_DATA', 'false');
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.example.com/api');

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({
        summary: { total_units: 0, total_banks: 0, total_hospitals: 0, total_donors: 0 },
        bloodInventory: [],
        bloodBanks: [],
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const { bloodBankService } = await import('../services/bloodBankService');
    expect(bloodBankService.isSeedMode()).toBe(false);

    const overview = await bloodBankService.getPublicOverview();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe('https://api.example.com/api/public/overview');
    expect(overview.summary.total_units).toBe(0);
    expect(overview.bloodBanks).toEqual([]);
  });

  it('reports network/CORS failure cleanly when backend is unreachable in backend mode', async () => {
    vi.stubEnv('VITE_ENABLE_SEED_DATA', 'false');
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.example.com/api');

    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    const { bloodBankService } = await import('../services/bloodBankService');
    const health = await bloodBankService.getHealth();
    expect(health.ok).toBe(false);
    expect(health.code).toBe('NETWORK_OR_CORS');
  });
});
