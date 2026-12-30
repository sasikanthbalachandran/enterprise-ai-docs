import { hrefFor } from '../router';
import { FileCheck2, ShieldCheck } from 'lucide-react';
import { DocIcon } from './DocumentationUI';

export const SERVICE_PURPOSES: Record<string, { purpose: string; result: string; boundary: string }> = {
  ui: { purpose: 'Give users one place to ask questions, inspect records, review findings and explore analytics.', result: 'The workspace displays answers, citations and job or investigation status returned by the backend.', boundary: 'Showing a menu does not grant permission. Backend services still verify the caller and the requested data.' },
  query: { purpose: 'Turn a question or data request into a response supported by information the reader may access.', result: 'Users receive an answer with citations, permitted records or computed aggregates. They can inspect evidence before acting.', boundary: 'Query searches a copy of the records the reader may access. Conversation state has separate ownership. A model response does not authorize changes to business records.' },
  'access-control': { purpose: 'Decide which source records and fields the current reader may see.', result: 'Query and Agent receive permission decisions that limit protected answers and findings. Two users can receive different information about the same issue.', boundary: 'Login alone is insufficient. Ambiguous identity, missing permission coverage or an unavailable required check prevents protected information from being returned.' },
  ingestion: { purpose: 'Prepare information from configured sources so it can be searched and used as evidence.', result: 'New and changed records become searchable. Some updates also start a background investigation.', boundary: 'Accepting a job means it was admitted, not completed. The API, consumer, scheduler and event relay have distinct operating responsibilities.' },
  agent: { purpose: 'Investigate eligible source changes in the background and make findings available to authorized readers.', result: 'Users can review investigation progress and saved findings through the Intelligence Feed, then ask follow up questions.', boundary: 'Completed analysis does not mean an issue is resolved. Findings remain tied to source versions and current reader permissions; remediation follows the existing operational process.' },
  evaluation: { purpose: 'Run controlled checks and preserve reports that help teams assess selected behavior.', result: 'The report shows whether the service replied, which status code it returned and how long the reply took.', boundary: 'The generic live canaries do not establish diagnostic accuracy or business value. Live runs require the approved mode and operator role; the recorded signed in acceptance run remains unverified.' },
};

export function ServicePurpose({ serviceId }: { serviceId: string }) {
  const item = SERVICE_PURPOSES[serviceId];
  if (!item) return null;
  return <section className="section card"><h2 className="section-title">Service outputs and limits</h2><div className="doc-purpose-grid doc-purpose-pair"><article><h3 className="inline-title"><DocIcon icon={FileCheck2} tone="teal" /><span>What the user receives</span></h3><p>{item.result}</p></article><article><h3 className="inline-title"><DocIcon icon={ShieldCheck} tone="violet" /><span>What limits apply?</span></h3><p>{item.boundary}</p></article></div><p className="doc-reference-note">Follow the steps below to see how a request moves between services. The status labels describe earlier checks. <a href={hrefFor('/validation')}>Read the status definitions →</a></p></section>;
}
