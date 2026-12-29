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
    "id": "identification",
    "title": "Proactive intelligence",
    "benefit": "Bring eligible source changes into reviewable findings.",
    "friction": "New source evidence can sit in a record until someone asks the right question or manually rebuilds the context.",
    "mechanism": "Eligible indexed changes start background analysis through the outbox, queue and Agent. The Intelligence Feed exposes saved findings with current reader access checks.",
    "example": "Synthetic DEMO-201 gains new notes about repeated connection failures. Review the resulting finding, inspect its source revision and decide whether the suggested configuration check is relevant.",
    "decision": "Decide which finding warrants attention and continue with an evidence based follow up.",
    "boundary": "This is background analysis of configured source changes. It does not establish infrastructure anomaly detection, outage prediction or guaranteed early warning.",
    "flow": "F05",
    "measure": "Source-change-to-authorized-finding time; analyst-confirmed useful findings; missed issues in a reviewed sample."
  },
  {
    "id": "logs",
    "title": "AI log troubleshooting",
    "benefit": "Turn correlated log evidence into a reviewable explanation.",
    "friction": "Operators can spend time tracing one request across service logs, separating observed failures from assumptions and reconstructing the execution timeline.",
    "mechanism": "A selected structured log anchors bounded exact identifier correlation. Query sanitizes evidence, computes execution metrics and can use the model gateway for a cited diagnosis and follow ups.",
    "example": "For synthetic request demo-log-301, inspect the retry and timeout records. Ask which event precedes the failure and which timing or dependency evidence is missing.",
    "decision": "Choose the next diagnostic check based on cited logs and computed metrics rather than treating a possible cause as confirmed.",
    "boundary": "The current path uses configured Enterprise AI log files. It does not imply that arbitrary infrastructure or every log stream is connected, and it does not execute repairs.",
    "flow": "F12",
    "measure": "Time to an evidence linked explanation; correctness of evidence references and computed metrics; useful follow up rate; reviewer corrections."
  },
  {
    "id": "efficiency",
    "title": "Cited answers and context",
    "benefit": "Bring investigation context together.",
    "friction": "Analysts repeatedly open tickets, read long histories, and rebuild context for handoffs.",
    "mechanism": "Conversational summaries, permitted evidence, and investigation follow-ups bring relevant indexed context into one workspace.",
    "example": "For synthetic DEMO-101, ask for the symptom, recent change, supporting notes, and what is still unknown. Inspect the cited source text before handing off.",
    "decision": "Give the next responder a concise, evidence-linked starting point and the unresolved questions.",
    "boundary": "Less manual effort is an intended benefit. Net time savings must include answer latency, evidence review, and corrections.",
    "flow": "F03",
    "measure": "Active investigation minutes per comparable case; manual source lookups; handoff clarification requests."
  },
  {
    "id": "analysis",
    "title": "Record exploration and analytics",
    "benefit": "Inspect permitted records and aggregate patterns.",
    "friction": "Teams need to compare records and understand a permitted backlog without manually assembling separate lists and counts.",
    "mechanism": "Data Explorer provides supported filters and sorting. Analytics Studio renders aggregates computed by the backend for the authorized scope.",
    "example": "Use the fabricated category counts to understand the chart concept, then inspect the search and aggregate flow. The displayed example is not live telemetry.",
    "decision": "Identify a subset of records or an aggregate that deserves closer review, then inspect the underlying evidence.",
    "boundary": "Aggregation is limited by source coverage, supported capabilities and permissions. A chart does not establish a cause, a forecast or complete operational coverage.",
    "flow": "F07",
    "measure": "Correctness of filters and aggregates; visible scope and coverage; effort to inspect the underlying records."
  },
  {
    "id": "resolution",
    "title": "Diagnostic decision support",
    "benefit": "Support a focused validation plan.",
    "friction": "Teams can repeat earlier investigations or treat a plausible explanation as an established root cause.",
    "mechanism": "Saved investigations and follow-up conversations separate observed evidence, unconfirmed causes, and proposed checks. Related evidence is useful only when its applicability is verified.",
    "example": "DEMO-101 records a timeout after a configuration change. Pool exhaustion is a hypothesis: compare pool metrics, retry volume, and change timing before choosing a remediation.",
    "decision": "Select the next diagnostic check; approve remediation through the existing operational process; verify recovery in the source system.",
    "boundary": "The assistant supports investigation. It does not prove causality, execute a repair, close a ticket, or establish improved MTTR in this demo.",
    "flow": "F06",
    "measure": "Time to a validated action plan; human-rated recommendation usefulness; matched-cohort resolution time and reopen rate."
  },
  {
    "id": "validity",
    "title": "Answer validity & trust",
    "benefit": "Make answers inspectable before acting on them.",
    "friction": "An answer can sound convincing while using stale evidence, unsupported claims, or fields the reader may not access.",
    "mechanism": "Evidence quotes and revisions support traceability. Current field permissions and release checks restrict disclosure; hypotheses remain labelled and uncertainty remains visible.",
    "example": "Compare two synthetic readers, inspect the quote behind a claim, then change the record revision. Recheck whether the old finding may still be shown.",
    "decision": "Accept supported observations, challenge unsupported conclusions, and withhold action when evidence is insufficient.",
    "boundary": "Authorization and citation checks are necessary controls, not proof that a diagnosis is correct. Human review and held-out quality evaluation remain essential.",
    "flow": "F04",
    "measure": "Claim support and citation correctness; stale-result rejection; unauthorized disclosure count; reviewer corrections."
  }
];

export const VALUE_MEASURES = [
  {
    "outcome": "Proactive intelligence",
    "metric": "Time to a reviewable finding and finding usefulness",
    "method": "Measure eligible indexed change to authorized finding availability. Review useful and non-actionable findings and inspect missed cases in a labelled sample.",
    "owner": "Operations / analysis reviewer"
  },
  {
    "outcome": "AI log troubleshooting",
    "metric": "Time to an evidence linked explanation",
    "method": "Review timeline accuracy, evidence IDs, computed timing correctness, coverage limits and follow up usefulness. Include time spent verifying or correcting the analysis.",
    "owner": "Platform operations / diagnostic reviewer"
  },
  {
    "outcome": "Cited answers",
    "metric": "Context gathering effort and claim support",
    "method": "Compare representative questions with and without assistance. Include waiting, source lookup, evidence verification and correction; report case count and latency distribution.",
    "owner": "Operations / quality reviewer"
  },
  {
    "outcome": "Record analysis",
    "metric": "Filter and aggregate correctness",
    "method": "Compare supported queries with authoritative permitted results. Record source coverage and the effort to inspect the records behind each aggregate.",
    "owner": "Data / operations reviewer"
  },
  {
    "outcome": "Diagnostic decisions",
    "metric": "Quality of the next check",
    "method": "Have reviewers assess whether suggested checks follow from the evidence and explicitly preserve uncertainty. Verify any operational outcome separately.",
    "owner": "Service / operations reviewer"
  },
  {
    "outcome": "Validity",
    "metric": "Supported claims and correct citations",
    "method": "Review a held-out set against source evidence. Score unsupported claims, incorrect citations, uncertainty handling, stale revisions and permission leakage separately.",
    "owner": "Quality / security reviewer"
  },
  {
    "outcome": "Usage & resource cost",
    "metric": "Reviewed usefulness and cost per useful analysis",
    "method": "Include unsuccessful runs, retries, token use and human verification effort. Do not equate generated findings, diagnoses or clicks with operational value.",
    "owner": "Operations / platform reviewer"
  }
];
