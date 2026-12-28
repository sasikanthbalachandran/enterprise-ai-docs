import type { ArchEdge, ArchNode, ArchitectureLens } from './types';

/** A lens may hide context, but must never draw an edge to a hidden endpoint. */
export function architectureView(nodes: ArchNode[], edges: ArchEdge[], lens: ArchitectureLens, revealIds?: string[], flowMode = false) {
  const visibleNodes = nodes.filter(node => revealIds ? revealIds.includes(node.id) : flowMode || node.lenses.includes(lens));
  const ids = new Set(visibleNodes.map(node => node.id));
  const visibleEdges = edges.filter(edge => (flowMode || edge.lenses.includes(lens)) && ids.has(edge.from) && ids.has(edge.to));
  return { nodes: visibleNodes, edges: visibleEdges };
}
