import { useEffect, useMemo, useRef, useState } from 'react';
import { useModalFocus } from './useModalFocus';
import { Search, X } from 'lucide-react';
import { SERVICES } from '../data/services';
import { FLOWS } from '../data/flows';
import { TECHNOLOGIES } from '../data/technologies';
import { GLOSSARY_TERMS } from '../data/glossary';
import { GUARDRAILS } from '../data/guardrails';
import { hrefFor } from '../router';

interface SearchItem {
  title: string;
  subtitle: string;
  kind: string;
  route: string;
}

const STATIC_PAGES: SearchItem[] = [
  { title: 'Proactive intelligence', subtitle: 'Eligible source changes, background analysis, Intelligence Feed findings, evidence and follow up', kind: 'Page', route: '/intelligence' },
  { title: 'AI log troubleshooting', subtitle: 'Selected logs, exact identifier correlation, computed metrics, evidence IDs, AI diagnosis and diagnostic follow ups', kind: 'Page', route: '/log-intelligence' },
  { title: 'Self walkthrough', subtitle: 'Three paths: proactive intelligence, AI log troubleshooting and cited answers, with evidence and human checks', kind: 'Page', route: '/walkthrough' },
  { title: 'Business Value & Operational Outcomes', subtitle: 'Proactive findings, AI log diagnosis, cited answers, record analytics, evidence quality and operational measures', kind: 'Page', route: '/value' },
  { title: 'Enterprise AI product overview', subtitle: 'Product purpose, operational value, capabilities, technical architecture and evidence', kind: 'Page', route: '/' },
  { title: 'System Architecture', subtitle: 'Interactive diagram, logical layers, trust boundaries, lenses', kind: 'Page', route: '/architecture' },
  { title: 'Services Index', subtitle: 'All six logical services and ownership map', kind: 'Page', route: '/services' },
  { title: 'Flow Explorer', subtitle: 'Trace runtime operations, conditional paths and operator procedures', kind: 'Page', route: '/flows' },
  { title: 'Technology Decisions', subtitle: 'Tool roles, design rationale, trade-offs, and alternatives', kind: 'Page', route: '/technology' },
  { title: 'Security & Trust Model', subtitle: 'Identity, tenant isolation, field ACL, egress, secrets', kind: 'Page', route: '/security' },
  { title: 'Guardrails', subtitle: 'Documented controls for identity, permissions, evidence, ingestion, investigations and operations; implementation details and open gaps', kind: 'Page', route: '/guardrails' },
  { title: 'Observability & Reliability', subtitle: 'Correlation, logs, readiness, troubleshooting matrix', kind: 'Page', route: '/observability' },
  { title: 'Deployment', subtitle: 'Local Windows venvs vs recorded shared-task Fargate', kind: 'Page', route: '/deployment' },
  { title: 'Validation & Evidence', subtitle: 'Scoped historical checks, status vocabulary, open gates', kind: 'Page', route: '/validation' },
  { title: 'Roadmap', subtitle: 'Implemented, gated, and proposed improvements', kind: 'Page', route: '/roadmap' },
  { title: 'Glossary', subtitle: 'ACL, RAG, outbox, lease, fence, scope, readiness', kind: 'Page', route: '/glossary' },
];

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialogRef = useModalFocus(open);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const index = useMemo<SearchItem[]>(() => {
    const items: SearchItem[] = [...STATIC_PAGES];
    for (const s of SERVICES) {
      items.push({
        title: `${s.order} · ${s.name}`,
        subtitle: s.tagline,
        kind: 'Service',
        route: `/services/${s.id}`,
      });
    }
    for (const f of FLOWS) {
      items.push({
        title: f.title,
        subtitle: f.summary,
        kind: 'Flow',
        route: `/flows?flow=${f.id}`,
      });
    }
    for (const t of TECHNOLOGIES) {
      items.push({
        title: t.name,
        subtitle: t.role,
        kind: 'Tech',
        route: '/technology',
      });
    }
    for (const g of GLOSSARY_TERMS) {
      items.push({
        title: g.term,
        subtitle: g.short,
        kind: 'Glossary',
        route: `/glossary?search=${encodeURIComponent(g.term)}`,
      });
    }
    for (const gr of GUARDRAILS) {
      items.push({
        title: gr.title,
        subtitle: `${gr.category} · ${gr.status} — ${gr.summary}`,
        kind: 'Guardrail',
        route: '/guardrails',
      });
    }
    return items;
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return STATIC_PAGES.slice(0, 8);
    return index
      .filter(
        (item) =>
          item.route.toLowerCase().includes(q) ||
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.kind.toLowerCase().includes(q)
      )
      .slice(0, 14);
  }, [index, query]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const id = window.setTimeout(() => inputRef.current?.focus(), 20);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      ref={dialogRef}
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Search documentation"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-input-row">
          <Search size={17} color="#64748b" aria-hidden="true" />
          <input
            ref={inputRef}
            className="modal-input"
            type="text"
            placeholder="Search pages, services, flow IDs, tools, glossary..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search documentation query"
          />
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onClose}
            aria-label="Close search"
          >
            <X size={14} />
          </button>
        </div>
        <div className="search-results" role="list" aria-live="polite">
          {results.length === 0 ? (
            <div style={{ padding: '20px', textAlign: 'center', color: '#64748b', fontSize: 13 }}>
              No local matches for “{query}”.
            </div>
          ) : (
            results.map((item) => (
              <a
                key={`${item.kind}-${item.title}-${item.route}`}
                href={hrefFor(item.route)}
                className="search-result-item"
                role="listitem"
                onClick={onClose}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                  <strong style={{ fontSize: 13.5 }}>{item.title}</strong>
                  <span className="chip">{item.kind}</span>
                </div>
                <div style={{ fontSize: 12.2, color: '#64748b', marginTop: 2 }}>{item.subtitle}</div>
              </a>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
