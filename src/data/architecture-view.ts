import type { ArchEdge, ArchNode, ArchitectureLens } from './types';

/** A lens may hide context, but must never draw an edge to a hidden endpoint. */
export function architectureView(nodes: ArchNode[], edges: ArchEdge[], lens: ArchitectureLens, revealIds?: string[], flowMode = false) {
  const visibleNodes = nodes.filter(node => revealIds ? revealIds.includes(node.id) : flowMode || node.lenses.includes(lens));
  const ids = new Set(visibleNodes.map(node => node.id));
  const visibleEdges = edges.filter(edge => (flowMode || edge.lenses.includes(lens)) && ids.has(edge.from) && ids.has(edge.to));
  return { nodes: visibleNodes, edges: visibleEdges };
}

/** Keep the reference map focused; playback must never animate a different hop. */
export function displayedConnections(edges: ArchEdge[], selectedId: string | undefined, showAll: boolean, flowMode: boolean, activeEdgeId?: string) {
  if (flowMode) return edges.filter(edge => edge.id === activeEdgeId);
  return showAll ? edges : edges.filter(edge => edge.from === selectedId || edge.to === selectedId);
}

export function connectionBadgePoint(edge: ArchEdge, occupied: Array<[number, number]> = []): [number, number] | undefined {
  const points = edge.points;
  if (!points || points.length < 2) return undefined;
  const segments = points.slice(1).map((b, i) => ({ a: points[i], b, length: Math.hypot(b[0] - points[i][0], b[1] - points[i][1]) })).sort((a, b) => b.length - a.length);
  for (const { a, b, length } of segments) {
    for (const fraction of [0.5, 0.35, 0.65, 0.2, 0.8]) {
      if (Math.min(fraction, 1 - fraction) * length < 10) continue;
      const point: [number, number] = [a[0] + (b[0] - a[0]) * fraction, a[1] + (b[1] - a[1]) * fraction];
      if (occupied.every(other => Math.hypot(point[0] - other[0], point[1] - other[1]) >= 22)) return point;
    }
  }
  return undefined;
}
