import { ENTITIES } from '../config/entities';

export function parseRoute(pathname = '/') {
  const cleanPath = pathname.replace(/\/+$/, '') || '/';

  if (cleanPath === '/') {
    return { view: 'public', tab: 'dashboard', path: '/' };
  }

  if (cleanPath === '/login' || cleanPath === '/customer/login') {
    return { view: 'customer-login', tab: 'dashboard', path: '/login' };
  }

  if (cleanPath === '/admin/login') {
    return { view: 'admin-login', tab: 'dashboard', path: '/admin/login' };
  }

  if (cleanPath === '/admin' || cleanPath === '/admin/dashboard') {
    return { view: 'admin', tab: 'dashboard', path: cleanPath };
  }

  if (cleanPath.startsWith('/admin/')) {
    const segment = cleanPath.slice('/admin/'.length);
    if (!segment.includes('/') && Object.prototype.hasOwnProperty.call(ENTITIES, segment)) {
      return { view: 'admin', tab: segment, path: `/admin/${segment}` };
    }
    return { view: 'not-found', tab: 'dashboard', path: pathname };
  }

  return { view: 'not-found', tab: 'dashboard', path: pathname };
}

export function getAdminTabPath(tabKey) {
  return tabKey === 'dashboard' ? '/admin' : `/admin/${tabKey}`;
}
