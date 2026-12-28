export interface DemoScenario {
  id: string;
  title: string;
  content: string;
  outcome: string;
  flowId: string;
  syntheticNote: string;
}

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'incident-overview',
    title: 'Incident overview (DEMO-101)',
    content: 'Invented DEMO-101 record with a summary, permitted investigation notes, and one restricted field masked for standard readers.',
    outcome: 'Show authorized evidence, concise grounded answer, and exact citation quotes.',
    flowId: 'F03',
    syntheticNote: 'Illustrative synthetic record. This is not a real ticket.',
  },
  {
    id: 'two-readers',
    title: 'Two readers (ACL comparison)',
    content: 'Demo Analyst and Demo Operator query the same synthetic record with different permitted fields.',
    outcome: 'Explain source/field authorization independent of app navigation.',
    flowId: 'F04',
    syntheticNote: 'Synthetic roles. UI visibility never grants access.',
  },
  {
    id: 'new-revision',
    title: 'New revision (stale fence)',
    content: 'Synthetic record changes from revision 1 to revision 2 while an older analysis is still in flight.',
    outcome: 'Show stale result detection and current-revision publication fence.',
    flowId: 'F04',
    syntheticNote: 'Illustrative replay of lease/revision fencing.',
  },
  {
    id: 'async-investigation',
    title: 'Async investigation lifecycle',
    content: 'Illustrative outbox -> published -> running -> completed timeline across Ingestion, Relay, SQS, and Agent.',
    outcome: 'Explain where processing actually occurs and why queued is backend state.',
    flowId: 'F05',
    syntheticNote: 'Illustrative step sequence. This is not live telemetry.',
  },
  {
    id: 'retry-failure',
    title: 'Retry / provider unavailable',
    content: 'Synthetic provider unavailable event demonstrating bounded retry and honest status.',
    outcome: 'Show fail-closed semantics without fabricating a success or switching providers silently.',
    flowId: 'F09',
    syntheticNote: 'Synthetic failure scenario.',
  },
  {
    id: 'analytics',
    title: 'Analytics (fabricated dataset)',
    content: 'Small disclosed fabricated incident count by synthetic category.',
    outcome: 'Show server-computed aggregate concept without claiming live data.',
    flowId: 'F07',
    syntheticNote: 'Synthetic fabricated dataset.',
  },
  {
    id: 'evaluation',
    title: 'Evaluation (generic canary report)',
    content: 'Versioned generic-canary example report ("Hello" and "Thank you") showing HTTP status, presence, and illustrative latency.',
    outcome: 'Distinguish response presence from model quality or retrieval accuracy.',
    flowId: 'F08',
    syntheticNote: 'Illustrative example report. A live run by a signed in user remains unverified.',
  },
];

export const SYNTHETIC_ANALYTICS_BARS = [
  { label: 'Auth & Access', count: 14, color: '#7C3AED' },
  { label: 'Ingestion Queue', count: 9, color: '#EA580C' },
  { label: 'Query Timeout', count: 6, color: '#0D9488' },
  { label: 'Feed Lifecycle', count: 11, color: '#059669' },
  { label: 'Config / Proxy', count: 4, color: '#2563EB' },
];

export const FIVE_MIN_SCRIPT = [
  { time: '0:00 to 0:45', title: 'Problem and value', note: 'Open Business Value. Choose an outcome: less context gathering, earlier investigation candidates, better-supported resolution decisions, or answer validity. Explain the measure that would prove the benefit.' },
  { time: '0:45 to 1:45', title: 'Architecture', note: 'Show six services; switch logical/deployment views; identify browser, API, source, and model boundaries.' },
  { time: '1:45 to 3:15', title: 'Question flow (DEMO-101)', note: 'Use DEMO-101 to separate the observed timeout, an unconfirmed pool-exhaustion hypothesis, and the metrics needed to validate it. Show the supporting quote and a useful analyst handoff.' },
  { time: '3:15 to 4:15', title: 'Proactive intelligence', note: 'Follow a source change to an authorized finding. Explain how analysts decide whether it deserves attention, and why completed analysis is not a resolved incident.' },
  { time: '4:15 to 5:00', title: 'Engineering depth & limits', note: 'Finish with permission, freshness, and evidence validity. Distinguish implementation checks from diagnostic accuracy; show pilot measures for investigation effort, MTTR, and reopen rate.' },
];

export const TWELVE_MIN_ADDITIONS = [
  { title: 'Field-revocation comparison', note: 'Compare Demo Analyst vs Demo Operator on the same synthetic record.' },
  { title: 'Explorer-to-Analytics flow', note: 'Explain capability discovery and why ECharts renders server-computed aggregates only.' },
  { title: 'Ingestion runtime-role breakdown', note: 'Clarify API, consumer, scheduler, and outbox relay as 4 distinct runtime roles.' },
  { title: 'Shared-task deployment trade-off', note: '10 containers / 7 images in one 4 vCPU, 16 GiB Fargate task vs future per-service IAM isolation.' },
  { title: 'Evaluation adapter limits', note: 'Generic HTTP canaries verify transport/auth/report wiring, not broad RAG accuracy or cost.' },
];
