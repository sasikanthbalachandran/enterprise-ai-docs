import type { StatusKind } from '../data/types';

const LABELS: Record<StatusKind, string> = {
  implemented: 'Implemented',
  configured: 'Configured',
  verified: 'Verified within scope',
  gated: 'Gated',
  proposed: 'Proposed',
};

const MEANINGS: Record<StatusKind, string> = {
  implemented: 'Exists in the reviewed code. This alone does not establish operational acceptance.',
  configured: 'Settings are recorded for an environment. This alone does not establish current health.',
  verified: 'Named checks passed within a recorded scope. See the evidence for environment, date and limitations.',
  gated: 'A stated condition or acceptance check remains before the intended use can be relied on.',
  proposed: 'Future work that is not presented as delivered.',
};

export function StatusBadge({ status }: { status: StatusKind }) {
  return <span className={`status-badge status-${status}`} title={MEANINGS[status]}>{LABELS[status]}</span>;
}

export function StatusLegend() {
  return <section className="section card" aria-label="Status definitions"><h2 className="section-title">Evidence status definitions</h2><dl className="doc-status-grid">{(Object.keys(LABELS) as StatusKind[]).map(status => <div key={status}><dt><StatusBadge status={status} /></dt><dd>{MEANINGS[status]}</dd></div>)}</dl><p className="doc-reference-note">Implementation, configuration and test evidence describe different things. None is a certification of the entire system. Read only describes a data access boundary, not a level of maturity.</p></section>;
}
