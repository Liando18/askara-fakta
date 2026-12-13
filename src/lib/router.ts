import { useSyncExternalStore } from 'react';

export type RouteName = 'beranda' | 'cek' | 'tentang';

export interface Route {
  name: RouteName;
  params: Record<string, string>;
}

const ROUTES: RouteName[] = ['beranda', 'cek', 'tentang'];

export function parseHash(hash: string): Route {
  const raw = hash.replace(/^#\/?/, '');
  const [pathPart = '', queryPart = ''] = raw.split('?');
  const name = ROUTES.includes(pathPart as RouteName) ? (pathPart as RouteName) : 'beranda';
  const params: Record<string, string> = {};
  if (queryPart) {
    for (const [key, value] of new URLSearchParams(queryPart)) params[key] = value;
  }
  return { name, params };
}

let snapshotHash = '';
let snapshotRoute: Route = parseHash('');

function getSnapshot(): Route {
  const hash = window.location.hash;
  if (hash !== snapshotHash) {
    snapshotHash = hash;
    snapshotRoute = parseHash(hash);
  }
  return snapshotRoute;
}

function subscribe(callback: () => void): () => void {
  window.addEventListener('hashchange', callback);
  return () => window.removeEventListener('hashchange', callback);
}

export function useRoute(): Route {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export function navigate(to: string): void {
  const next = to.startsWith('#') ? to : `#${to.startsWith('/') ? to : `/${to}`}`;
  if (window.location.hash === next) return;
  window.location.hash = next;
}

export function hrefFor(name: RouteName, params?: Record<string, string>): string {
  const query = params ? new URLSearchParams(params).toString() : '';
  return `#/${name === 'beranda' ? '' : name}${query ? `?${query}` : ''}`;
}
