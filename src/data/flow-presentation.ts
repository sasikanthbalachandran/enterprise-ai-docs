import type { ArchEdge, ArchNode, FlowRecord, FlowStep } from './types';

export function componentName(id: string, nodes: ArchNode[]) {
  return nodes.find(node => node.id === id)?.label.replace(/^\d+[a-z]?\s*·\s*/, '') ?? id;
}

/** Labels describe the represented operation, not the underlying packet direction. */
export function describeFlowStep(step: FlowStep, flowKind: FlowRecord['kind'], nodes: ArchNode[], edges: ArchEdge[]) {
  const from = componentName(step.from, nodes), to = componentName(step.to, nodes);
  if (flowKind !== 'runtime') return { from, to, label: flowKind === 'checklist' ? 'Operator inspection' : 'Release procedure', transport: false };
  if (step.isInternal) return { from, to, label: 'Processing within this component', transport: false };
  if (step.interaction === 'acknowledgement') return { from, to, label: 'Queue acknowledgement', transport: true };
  if (step.interaction === 'redirect') return { from, to, label: 'Browser authorization redirect', transport: true };
  const edge = edges.find(edge => edge.id === step.edgeId);
  if (edge?.from === step.to && edge.to === step.from) return { from, to, label: 'Response to the earlier request', transport: true };
  if (edge?.kind === 'queue') return { from, to, label: nodes.find(node => node.id === step.from)?.kind === 'queue' ? 'Queue message delivery' : 'Queue publication', transport: true };
  const label = edge?.kind === 'sql' ? 'Database operation' : edge?.kind === 'model' ? 'Model request' : edge?.kind === 'source' ? 'Source system request' : 'API request';
  return { from, to, label, transport: true };
}
