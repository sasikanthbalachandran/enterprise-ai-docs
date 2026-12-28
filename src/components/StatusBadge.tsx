import type { StatusKind } from '../data/types';

const LABELS: Record<StatusKind, string> = {
  implemented: 'Implemented',
  configured: 'Configured',
  verified: 'Verified',
  gated: 'Gated',
  proposed: 'Proposed',
};

export function StatusBadge({ status }: { status: StatusKind }) {
  return <span className={`status-badge status-${status}`}>{LABELS[status]}</span>;
}
