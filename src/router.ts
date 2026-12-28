import { useEffect, useState } from 'react';

export interface RouteState {
  path: string;
  query: URLSearchParams;
}

function parseHash(): RouteState {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart] = raw.split('?');
  const normalized = pathPart.startsWith('/') ? pathPart : `/${pathPart}`;
  const cleanPath = normalized.length > 1 && normalized.endsWith('/')
    ? normalized.slice(0, -1)
    : normalized;
  return {
    path: cleanPath || '/',
    query: new URLSearchParams(queryPart || ''),
  };
}

export function hrefFor(path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `#${clean}`;
}

export function navigate(path: string): void {
  const target = hrefFor(path);
  if (window.location.hash === target) {
    window.scrollTo({ top: 0, behavior: 'auto' });
    return;
  }
  window.location.hash = target;
}

export function useHashRoute(): RouteState {
  const [route, setRoute] = useState<RouteState>(() => parseHash());

  useEffect(() => {
    const onHash = () => {
      setRoute(parseHash());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  return route;
}
