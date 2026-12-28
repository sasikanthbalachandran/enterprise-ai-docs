import { useMemo } from 'react';
import { ChevronRight } from 'lucide-react';
import { hrefFor } from '../router';

export interface Crumb {
  label: string;
  path?: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <a href={hrefFor('/')}>Home</a>
      {items.map((item) => (
        <span key={item.label} className="crumb-sep">
          <ChevronRight size={13} aria-hidden="true" />
          {item.path ? (
            <a href={hrefFor(item.path)}>{item.label}</a>
          ) : (
            <span aria-current="page" className="crumb-current">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function useUniqueActors(steps: Array<{ from: string; to: string }>): string[] {
  return useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const s of steps) {
      if (!seen.has(s.from)) {
        seen.add(s.from);
        list.push(s.from);
      }
      if (!seen.has(s.to)) {
        seen.add(s.to);
        list.push(s.to);
      }
    }
    return list;
  }, [steps]);
}
