export interface ValueOutcome {
  id: string;
  title: string;
  benefit: string;
  friction: string;
  mechanism: string;
  example: string;
  decision: string;
  boundary: string;
  flow: string;
  measure: string;
}

export const VALUE_OUTCOMES: ValueOutcome[] = [
  {
    id: 'efficiency', title: 'Operational efficiency',
    benefit: 'Spend less effort assembling incident context.',
    friction: 'Analysts repeatedly open tickets, read long histories, and rebuild context for handoffs.',
    mechanism: 'Conversational summaries, permitted evidence, and investigation follow-ups bring relevant indexed context into one workspace.',
    example: 'For synthetic DEMO-101, ask for the symptom, recent change, supporting notes, and what is still unknown. Inspect the cited source text before handing off.',
    decision: 'Give the next responder a concise, evidence-linked starting point and the unresolved questions.',
    boundary: 'Less manual effort is an intended benefit. Net time savings must include answer latency, evidence review, and corrections.',
    flow: 'F03', measure: 'Active investigation minutes per comparable case; manual source lookups; handoff clarification requests.',
  },
  {
    id: 'identification', title: 'Issue identification',
    benefit: 'Surface investigation candidates from indexed changes.',
    friction: 'Newly indexed issues can remain scattered across queues while teams wait for someone to investigate.',
    mechanism: 'Eligible corpus changes trigger background investigations. The Intelligence Feed exposes authorized findings; Explorer and Analytics help inspect the permitted backlog.',
    example: 'A synthetic checkout-timeout record is indexed. Follow queued → running → completed, then open the finding and compare the symptom with other permitted records.',
    decision: 'Decide which candidate warrants human attention and what evidence to inspect next.',
    boundary: 'This is event-driven analysis of configured sources, not real-time infrastructure monitoring or proven outage prediction. Completed analysis does not mean a resolved issue.',
    flow: 'F05', measure: 'Source-change-to-authorized-finding time; analyst-confirmed useful findings; missed issues in a reviewed sample.',
  },
  {
    id: 'resolution', title: 'Resolution support',
    benefit: 'Turn possible causes into a focused validation plan.',
    friction: 'Teams can repeat earlier investigations or treat a plausible explanation as an established root cause.',
    mechanism: 'Saved investigations and follow-up conversations separate observed evidence, unconfirmed causes, and proposed checks. Related evidence is useful only when its applicability is verified.',
    example: 'DEMO-101 records a timeout after a configuration change. Pool exhaustion is a hypothesis: compare pool metrics, retry volume, and change timing before choosing a remediation.',
    decision: 'Select the next diagnostic check; approve remediation through the existing operational process; verify recovery in the source system.',
    boundary: 'The assistant supports investigation. It does not prove causality, execute a repair, close a ticket, or establish improved MTTR in this demo.',
    flow: 'F06', measure: 'Time to a validated action plan; human-rated recommendation usefulness; matched-cohort resolution time and reopen rate.',
  },
  {
    id: 'validity', title: 'Answer validity & trust',
    benefit: 'Make answers inspectable before acting on them.',
    friction: 'An answer can sound convincing while using stale evidence, unsupported claims, or fields the reader may not access.',
    mechanism: 'Evidence quotes and revisions support traceability. Current field permissions and release checks restrict disclosure; hypotheses remain labelled and uncertainty remains visible.',
    example: 'Compare two synthetic readers, inspect the quote behind a claim, then change the record revision. Recheck whether the old finding may still be shown.',
    decision: 'Accept supported observations, challenge unsupported conclusions, and withhold action when evidence is insufficient.',
    boundary: 'Authorization and citation checks are necessary controls, not proof that a diagnosis is correct. Human review and held-out quality evaluation remain essential.',
    flow: 'F04', measure: 'Claim support and citation correctness; stale-result rejection; unauthorized disclosure count; reviewer corrections.',
  },
];

export const VALUE_MEASURES = [
  { outcome: 'Efficiency', metric: 'Median active investigation time', method: 'Compare equivalent tasks with and without assistance; include source lookup, answer waiting, verification, and correction. Report p50/p95 and case count.', owner: 'Service desk / operations lead' },
  { outcome: 'Identification', metric: 'Time to useful finding and finding precision', method: 'Measure eligible source-change to first authorized finding. Have analysts label useful vs non-actionable candidates; review missed issues separately.', owner: 'Incident / problem manager' },
  { outcome: 'Resolution', metric: 'Validated action-plan time, MTTR, reopen rate', method: 'Compare matched severity, service, complexity, and team cohorts. Measure resolution from recorded incident open to verified resolution; count reopened cases.', owner: 'Incident manager / service owner' },
  { outcome: 'Validity', metric: 'Supported claims and correct citations', method: 'Review a held-out set against authoritative source evidence. Score unsupported claims, incorrect citations, uncertainty handling, stale revisions, and permission leakage separately.', owner: 'Quality reviewer / security owner' },
  { outcome: 'Adoption & cost', metric: 'Accepted assistance and cost per useful investigation', method: 'Track reviewed assistance accepted into the workflow, retries, tokens, and analyst review effort. Include unsuccessful runs; do not equate clicks with value.', owner: 'Operations / platform owner' },
];
