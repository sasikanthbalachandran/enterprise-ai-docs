import type { ArchEdge, EdgeKind } from './types';

/**
 * Cohesive, accessible enterprise palette used across architecture,
 * sequence, and flow-step diagrams when multiple arrows are visible.
 */
export const ARROW_PALETTE = [
  '#2563EB', // Cobalt
  '#0D9488', // Teal
  '#7C3AED', // Violet
  '#EA580C', // Orange
  '#059669', // Emerald
  '#DB2777', // Rose
  '#0284C7', // Sky
  '#B45309', // Amber
  '#4F46E5', // Indigo
  '#475569', // Slate
] as const;

const KIND_DEFAULT_COLOR: Record<EdgeKind, string> = {
  http: '#2563EB',
  auth: '#7C3AED',
  sql: '#0284C7',
  queue: '#EA580C',
  model: '#4F46E5',
  source: '#B45309',
  internal: '#0D9488',
  ops: '#475569',
};

export function baseEdgeColor(edge: Pick<ArchEdge, 'color' | 'kind'>): string {
  return edge.color || KIND_DEFAULT_COLOR[edge.kind] || ARROW_PALETTE[0];
}

/**
 * Assigns a distinct color to each edge in a visible list.
 * Prefers each edge's own semantic color first, then chooses the next
 * unused color from ARROW_PALETTE when multiple edges would collide.
 */
export function assignDistinctEdgeColors(
  edges: ReadonlyArray<Pick<ArchEdge, 'id' | 'color' | 'kind'>>
): Map<string, string> {
  const result = new Map<string, string>();
  const used = new Set<string>();

  for (const edge of edges) {
    const preferred = baseEdgeColor(edge).toUpperCase();
    if (!used.has(preferred)) {
      used.add(preferred);
      result.set(edge.id, preferred);
      continue;
    }
    const next = ARROW_PALETTE.find((c) => !used.has(c.toUpperCase()));
    const chosen = (next || ARROW_PALETTE[result.size % ARROW_PALETTE.length]).toUpperCase();
    used.add(chosen);
    result.set(edge.id, chosen);
  }

  return result;
}

export function colorMarkerKey(hex: string): string {
  return hex.replace('#', '').toLowerCase();
}
