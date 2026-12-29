export interface DemoScenario {
  id: string;
  title: string;
  content: string;
  outcome: string;
  flowId: string;
  syntheticNote: string;
  track?: string;
}

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'correlated-logs', track: 'logs', title: 'Correlated log diagnosis', content: 'Synthetic request demo-log-301 has retry and timeout records in configured service logs.', outcome: 'Inspect exact identifier matches, evidence IDs, computed timings and missing coverage before accepting a possible cause.', flowId: 'F12', syntheticNote: 'Synthetic log example; no live diagnosis is run here.',
  },
  {
    id: 'log-follow-up', track: 'logs', title: 'A diagnostic follow up', content: 'Ask which event precedes the timeout and whether the available logs establish an upstream failure.', outcome: 'Check that the follow up uses the diagnostic session evidence and states when more records are needed.', flowId: 'F12', syntheticNote: 'Illustrative follow up; model quality remains a separate evaluation.',
  },

  {
    id: 'incident-overview', track: 'answers',
    title: 'Incident overview (DEMO-101)',
    content: 'Invented DEMO-101 record with a summary, permitted investigation notes, and one restricted field masked for standard readers.',
    outcome: 'Inspect the source passages behind an answer and distinguish observations from possible causes.',
    flowId: 'F03',
    syntheticNote: 'Illustrative synthetic record. This is not a real ticket.',
  },
  {
    id: 'two-readers',
    title: 'Two readers (ACL comparison)',
    content: 'Demo Analyst and Demo Operator query the same synthetic record with different permitted fields.',
    outcome: 'Compare permitted fields and confirm that navigation visibility does not grant source access.',
    flowId: 'F04',
    syntheticNote: 'Synthetic roles. UI visibility never grants access.',
  },
  {
    id: 'new-revision',
    title: 'New revision (stale fence)',
    content: 'Synthetic record changes from revision 1 to revision 2 while an older analysis is still in flight.',
    outcome: 'Inspect how source versions affect whether a saved finding may be returned.',
    flowId: 'F04',
    syntheticNote: 'Illustrative replay of lease/revision fencing.',
  },
  {
    id: 'async-investigation', track: 'proactive',
    title: 'Async investigation lifecycle',
    content: 'Illustrative outbox -> published -> running -> completed timeline across Ingestion, Relay, SQS, and Agent.',
    outcome: 'Trace which component processes the work and distinguish queue admission from completed analysis.',
    flowId: 'F05',
    syntheticNote: 'Illustrative step sequence. This is not live telemetry.',
  },
  {
    id: 'retry-failure',
    title: 'Retry / provider unavailable',
    content: 'Synthetic provider unavailable event demonstrating bounded retry and honest status.',
    outcome: 'Check that an unavailable dependency remains explicit rather than appearing as a successful investigation.',
    flowId: 'F09',
    syntheticNote: 'Synthetic failure scenario.',
  },
  {
    id: 'analytics', track: 'answers',
    title: 'Analytics (fabricated dataset)',
    content: 'Small disclosed fabricated incident count by synthetic category.',
    outcome: 'Distinguish the fabricated chart values from aggregates computed over an authorized source scope.',
    flowId: 'F07',
    syntheticNote: 'Synthetic fabricated dataset.',
  },
  {
    id: 'evaluation',
    title: 'Evaluation (generic canary report)',
    content: 'Versioned generic-canary example report ("Hello" and "Thank you") showing HTTP status, presence, and illustrative latency.',
    outcome: 'Distinguish a successful generic probe from evidence of retrieval quality or diagnostic accuracy.',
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

const ANSWER_WALKTHROUGH_STEPS = [
  { title: 'Frame the question', question: 'What happened to DEMO-101, and what is still unknown?', instruction: 'Start with the synthetic checkout timeout after a configuration change. Ask for the symptom, recent change and supporting source passages.', check: 'Look for an answer that distinguishes the recorded symptom from an unconfirmed explanation. The example is illustrative, not a diagnosis of a real incident.', route: '/flows?flow=F03', link: 'Inspect the answer flow' },
  { title: 'Inspect the evidence', question: 'Does the cited passage support the claim?', instruction: 'Read the source quote and its version. Timing after a change is an observation; it does not establish that the change caused the timeout.', check: 'Treat pool exhaustion as a possible cause until metrics or logs support it. A citation is inspectable support, not proof that the entire answer is correct.', route: '/flows?flow=F03', link: 'Trace evidence retrieval and checks' },
  { title: 'Check access and freshness', question: 'May this reader see the evidence now?', instruction: 'Compare the same synthetic record for two readers with different permitted fields. Then consider a source update from revision 1 to revision 2.', check: 'A saved finding does not preserve an old permission grant. A required access check that cannot complete withholds protected information; an outdated result may be withheld or marked stale.', route: '/flows?flow=F04', link: 'Inspect permissions and source changes' },
  { title: 'Follow the background finding', question: 'Did analysis finish, and what can I use from it?', instruction: 'Follow an eligible source change through pending work, queue delivery, Agent processing and an authorized feed read.', check: 'Queued, running and completed describe analysis progress. Completed does not mean the issue is fixed, and a background finding still requires current reader permissions.', route: '/flows?flow=F05', link: 'Inspect the investigation flow' },
  { title: 'Choose the next human check', question: 'What evidence would confirm or reject the possible cause?', instruction: 'Compare pool metrics, retry volume and change timing. Choose a diagnostic check through the existing operational process before deciding on remediation.', check: 'Approval, recovery verification and ticket closure remain human responsibilities. Evaluate operational outcomes using representative tasks rather than inferring savings from this example.', route: '/value', link: 'Review decisions and operational measures' },
];

export const WALKTHROUGH_TRACKS = [
  {
    "id": "proactive",
    "title": "Proactive intelligence",
    "description": "From an eligible source update to a reviewable finding and follow up.",
    "exampleLabel": "DEMO-201 · Synthetic source update",
    "situation": "An indexed record gains new connection failure notes. Review how eligible source changes start background analysis, what the finding contains and how a reader can use it.",
    "steps": [
      {
        "title": "Notice an eligible source change",
        "question": "What changed in the indexed evidence?",
        "instruction": "Synthetic DEMO-201 gains notes about repeated connection failures. An eligible committed source revision can create pending background investigation work without a user question.",
        "check": "Eligibility and configured source processing determine whether an event is produced. This is not a claim of continuous infrastructure monitoring.",
        "route": "/intelligence",
        "link": "Understand proactive intelligence"
      },
      {
        "title": "Follow the background processing",
        "question": "Has the analysis started or completed?",
        "instruction": "Follow the committed event through the outbox relay, intelligence queue and Agent lifecycle.",
        "check": "Queued, running and completed describe work state. Retry or stale states need inspection; completion does not mean the underlying issue is fixed.",
        "route": "/flows?flow=F05",
        "link": "Trace background processing"
      },
      {
        "title": "Review the finding",
        "question": "What is observed, and what is only a possible explanation?",
        "instruction": "Inspect the summary, contributing evidence and suggested checks. A configuration mismatch in this synthetic example remains a hypothesis.",
        "check": "Review usefulness and evidence support. A finding is not a prediction or a confirmed root cause merely because it was generated automatically.",
        "route": "/services/agent",
        "link": "Inspect finding ownership and publication"
      },
      {
        "title": "Check current access and freshness",
        "question": "May I inspect this saved evidence now?",
        "instruction": "Consider two readers with different source permissions and a later source revision. Feed and detail reads must assess the current reader and contributing evidence.",
        "check": "A worker’s access does not grant reader access. A changed source version can make a finding unavailable or stale.",
        "route": "/flows?flow=F04",
        "link": "Inspect reader access and source revisions"
      },
      {
        "title": "Continue from the finding",
        "question": "What should I verify next?",
        "instruction": "Open a follow up from the authorized finding and ask which configuration or connection evidence would confirm the possible explanation.",
        "check": "Query resolves the investigation reference and rechecks evidence. Diagnostic execution and any changes remain subject to the existing operational process.",
        "route": "/flows?flow=F06",
        "link": "Trace an investigation follow up"
      }
    ]
  },
  {
    "id": "logs",
    "title": "AI log troubleshooting",
    "description": "From a selected log to correlated evidence, metrics and AI interpretation.",
    "exampleLabel": "demo-log-301 · Synthetic log scope",
    "situation": "A request has retry and timeout records in configured service logs. Inspect the execution evidence, distinguish computed metrics from interpretation and ask a diagnostic follow up.",
    "steps": [
      {
        "title": "Select a relevant log",
        "question": "Which request or job am I troubleshooting?",
        "instruction": "Start from a synthetic structured log for demo-log-301. Identify its service, event and available request, trace, correlation or job identifiers.",
        "check": "Use an authorized log scope. Log browsing does not itself run an AI diagnosis or establish access to arbitrary infrastructure.",
        "route": "/log-intelligence",
        "link": "Understand AI log troubleshooting"
      },
      {
        "title": "Collect correlated evidence",
        "question": "Which records actually belong to this execution?",
        "instruction": "The diagnosis path matches available identifiers in configured Enterprise AI log files, sanitizes values and collects bounded evidence.",
        "check": "Inspect collected services, record counts and coverage. Missing identifiers or unavailable files limit what can be connected.",
        "route": "/flows?flow=F12",
        "link": "Trace evidence collection"
      },
      {
        "title": "Separate metrics from interpretation",
        "question": "What can the recorded timings and errors establish?",
        "instruction": "Review deterministic record counts, observed span, warnings, errors and recorded operation durations before reading model interpretation.",
        "check": "An absent duration is not zero, and overlapping operation spans must not be treated as an invented end to end timing. Metrics describe the available evidence.",
        "route": "/log-intelligence",
        "link": "Review diagnostic evidence and metrics"
      },
      {
        "title": "Read the AI diagnosis",
        "question": "Which evidence supports the proposed explanation?",
        "instruction": "Inspect the timeline, failure observations and possible causes against the cited evidence IDs. Read coverage and partial processing notes alongside the analysis.",
        "check": "A timeout is a symptom, not a proven cause. A labelled deterministic fallback is not a generated AI diagnosis.",
        "route": "/flows?flow=F12",
        "link": "Inspect the diagnosis boundary"
      },
      {
        "title": "Ask a diagnostic follow up",
        "question": "Which event precedes the failure, and what evidence is missing?",
        "instruction": "Use a focused question in the diagnostic session to clarify an observation, timeline gap or recommended check.",
        "check": "The session remains bound to the verified caller. Follow ups cannot establish facts absent from the logs or authorize a repair.",
        "route": "/log-intelligence",
        "link": "Review follow up behavior and limits"
      }
    ]
  },
{ id: 'answers', title: 'Cited answers', description: 'From a question to evidence, uncertainty and a human diagnostic check.', exampleLabel: 'DEMO-101 · Synthetic record', situation: 'A checkout timeout was recorded after a configuration change. Inspect the evidence behind an answer, current source permissions and the next human check.', steps: ANSWER_WALKTHROUGH_STEPS }
];

export const WALKTHROUGH_STEPS = WALKTHROUGH_TRACKS[0].steps;
