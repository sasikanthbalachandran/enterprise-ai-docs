export type StatusKind = 'implemented' | 'configured' | 'verified' | 'gated' | 'proposed';

export type ServiceId = 'ui' | 'query' | 'access-control' | 'ingestion' | 'agent' | 'evaluation';

export type NodeKind =
  | 'browser'
  | 'service'
  | 'identity'
  | 'queue'
  | 'database'
  | 'source'
  | 'model'
  | 'platform'
  | 'storage';

export type EdgeKind = 'http' | 'auth' | 'sql' | 'queue' | 'model' | 'source' | 'internal' | 'ops';

export type ArchitectureLens = 'logical' | 'data-flow' | 'security' | 'deployment';

export interface ServiceComponent {
  name: string;
  ref: string;
  category: string;
}

export interface ServiceTraceStep {
  from: string;
  to: string;
  label: string;
}

export interface ServiceRecord {
  id: ServiceId;
  order: string;
  name: string;
  shortName: string;
  tagline: string;
  summary: string;
  color: string;
  softBg: string;
  borderColor: string;
  svgAsset: string;
  status: StatusKind;
  localPort: string;
  cloudRole: string;
  enters: string;
  owns: string;
  calls: string[];
  stores: string;
  returns: string;
  refuses: string;
  howItFails: string;
  operatorSignals: string;
  components: ServiceComponent[];
  apis: string[];
  dataContracts: string[];
  securityAndLimits: string[];
  trace: ServiceTraceStep[];
  relatedFlows: string[];
  upstream: string[];
  downstream: string[];
  tools: string[];
}

export interface ArchNode {
  id: string;
  label: string;
  subtitle: string;
  zone: string;
  kind: NodeKind;
  color: string;
  softBg: string;
  border: string;
  x: number;
  y: number;
  w: number;
  h: number;
  portLocal?: string;
  portCloud?: string;
  serviceId?: ServiceId;
  lenses: ArchitectureLens[];
  description: string;
  owner: string;
  securityBoundary: string;
  status: StatusKind;
}

export interface ArchEdge {
  id: string;
  from: string;
  to: string;
  label: string;
  kind: EdgeKind;
  color: string;
  lenses: ArchitectureLens[];
  dashed?: boolean;
  /** Optional polyline waypoints [x,y][] for clean orthogonal routing */
  points?: Array<[number, number]>;
  labelOffset?: [number, number];
}

export interface FlowStep {
  stepNumber: number;
  from: string;
  to: string;
  title: string;
  action: string;
  payload: string;
  authBoundary: string;
  stateChange: string;
  observableOutcome: string;
  isInternal?: boolean;
  example?: string;
  edgeId?: string;
  interaction?: 'acknowledgement' | 'redirect';
}

export interface FlowRecord {
  id: string;
  kind: 'runtime' | 'checklist' | 'procedure';
  title: string;
  shortTitle: string;
  summary: string;
  trigger: string;
  outcome: string;
  status: StatusKind;
  environment: string;
  evidenceRefs: string[];
  nodeIds: string[];
  edgeIds: string[];
  steps: FlowStep[];
  failureBranches: string[];
  speakerNote?: string;
}

export interface TechnologyRecord {
  name: string;
  category: string;
  role: string;
  whyItFits: string;
  rationaleType: 'design interpretation' | 'documented constraint';
  tradeOff: string;
  alternativesContext: string;
  status: StatusKind;
  services: ServiceId[];
}

export interface EvidenceRecord {
  id: string;
  title: string;
  status: StatusKind;
  environment: string;
  scope: string;
  dateOrRevision: string;
  sourceReport: string;
  summary: string;
  limitation: string;
}

export interface GlossaryTerm {
  term: string;
  short: string;
  definition: string;
  category: 'Architecture' | 'Security' | 'Reliability' | 'AI & Retrieval' | 'Operations';
  relatedRoute?: string;
}
