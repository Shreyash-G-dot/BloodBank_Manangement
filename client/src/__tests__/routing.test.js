import { describe, expect, it } from 'vitest';
import { ENTITIES } from '../config/entities';
import { getAdminTabPath, parseRoute } from '../utils/routing';

describe('routing utility', () => {
  it('parses root path to public portal', () => {
    expect(parseRoute('/')).toEqual({ view: 'public', tab: 'dashboard', path: '/' });
    expect(parseRoute('')).toEqual({ view: 'public', tab: 'dashboard', path: '/' });
  });

  it('parses customer login and admin login routes separately', () => {
    expect(parseRoute('/login')).toEqual({
      view: 'customer-login',
      tab: 'dashboard',
      path: '/login',
    });
    expect(parseRoute('/admin/login')).toEqual({
      view: 'admin-login',
      tab: 'dashboard',
      path: '/admin/login',
    });
    expect(parseRoute('/admin')).toEqual({
      view: 'admin',
      tab: 'dashboard',
      path: '/admin',
    });
    expect(parseRoute('/admin/dashboard')).toEqual({
      view: 'admin',
      tab: 'dashboard',
      path: '/admin/dashboard',
    });
  });

  it('parses all 12 valid entity routes under /admin/', () => {
    for (const key of Object.keys(ENTITIES)) {
      expect(parseRoute(`/admin/${key}`)).toEqual({
        view: 'admin',
        tab: key,
        path: `/admin/${key}`,
      });
      expect(getAdminTabPath(key)).toBe(`/admin/${key}`);
    }
    expect(getAdminTabPath('dashboard')).toBe('/admin');
  });

  it('returns not-found for unknown or nested invalid routes', () => {
    expect(parseRoute('/does-not-exist').view).toBe('not-found');
    expect(parseRoute('/admin/unknown_table').view).toBe('not-found');
    expect(parseRoute('/admin/donor/123').view).toBe('not-found');
  });
});
