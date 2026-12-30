import type { CSSProperties, ReactNode } from 'react';
import { Activity, BookOpen, Boxes, ChartNoAxesCombined, Cloud, Compass, FileCheck2, GitBranch, Layers, Network, ShieldCheck } from 'lucide-react';
import { hrefFor } from '../router';
import { DocIcon } from './DocumentationUI';

const CONTEXT = {
  intelligence: { icon: Activity, label: 'Example', title: 'Repeated connection failures', text: 'A new ticket note mentions repeated failures. The feed can suggest checking a recent configuration change. An analyst still needs to confirm the cause.', link: 'See how analysis starts', route: '/flows?flow=F05', tone: 'teal' },
  'log-intelligence': { icon: FileCheck2, label: 'Example', title: 'A request failed. Where should you look?', text: 'Start with the service that reported an error. Use the request ID to find related entries and check whether another service failed first.', link: 'Follow a request through the system', route: '/flows?flow=F12', tone: 'violet' },
  value: { icon: ChartNoAxesCombined, label: 'Business impact', title: 'What counts as a benefit?', text: 'Include the time people spend checking and correcting results. A faster answer is useful only if the team can rely on it.', link: 'Review the test results', route: '/validation', tone: 'teal' },
  architecture: { icon: Network, label: 'Architecture views', title: 'Service dependencies and access checks', text: 'Reveal the layers to see which services work together. For a design review, open the detailed map to inspect connections and access checks.', link: 'See the steps in order', route: '/flows', tone: 'blue' },
  services: { icon: Boxes, label: 'Service ownership', title: 'Which service handles a stalled request?', text: 'For a missing answer, start with Query. For a background investigation that has stopped, check Agent and the queue that supplies its work.', link: 'See where services run', route: '/deployment', tone: 'violet' },
  service: { icon: Boxes, label: 'Service reference', title: 'What can this service do?', text: 'Start with the result a user receives. The sequence below shows which other services are needed and where a request can stop.', link: 'Compare service owners', route: '/services', tone: 'violet' },
  technology: { icon: Layers, label: 'Architecture decision', title: 'Why use a queue?', text: 'A queue lets the system save work for later. An analyst can keep using the workspace while another service investigates a ticket update.', link: 'See the system boundaries', route: '/architecture', tone: 'blue' },
  security: { icon: ShieldCheck, label: 'Example', title: 'Can a summary reveal a private note?', text: 'If someone can see a ticket but cannot read its private notes, the answer must also exclude conclusions that depend on those notes.', link: 'Explore the safeguards', route: '/guardrails', tone: 'teal' },
  guardrails: { icon: ShieldCheck, label: 'Access control', title: 'What if a permission check fails?', text: 'If the system cannot confirm that you can read a protected record, it withholds the information. The control details explain how the service makes that decision.', link: 'Understand evidence status', route: '/validation', tone: 'teal' },
  deployment: { icon: Cloud, label: 'Planning a rollout', title: 'What happens if demand grows?', text: 'Background investigations and user requests can compete for shared resources. Test both together before deciding how many users this setup can support.', link: 'Review the remaining checks', route: '/roadmap', tone: 'violet' },
  observability: { icon: Activity, label: 'First check', title: 'Is an investigation stuck?', text: 'A queued item is waiting to start. If it stays there, check whether the update reached the queue and whether a worker is available to process it.', link: 'Find the responsible service', route: '/services', tone: 'blue' },
  validation: { icon: FileCheck2, label: 'Test coverage', title: 'What does 95.05% mean?', text: 'The Query tests exercised 95.05% of the measured code and branches. To measure answer accuracy, reviewers would need to compare answers with trusted records.', link: 'See how to measure business value', route: '/value', tone: 'amber' },
  roadmap: { icon: Compass, label: 'Possible future use', title: 'Could a ticket point to a runbook?', text: 'A future investigation could link a ticket to instructions in Confluence. The team would first need to verify access rights and make sure the instructions are current.', link: 'Review deployment requirements', route: '/deployment', tone: 'violet' },
  glossary: { icon: BookOpen, label: 'Glossary search', title: 'Find related terms', text: 'Search for “permission” to find terms about who can see a record. Use the related links to see where a term appears in the system.', link: 'Return to the product', route: '/', tone: 'blue' },
  flows: { icon: GitBranch, label: 'Request flow', title: 'From question to answer', text: 'Follow a question from the workspace to the records that support the answer. Watch where the system checks access before showing the result.', link: 'Try the self walkthrough', route: '/walkthrough', tone: 'blue' },
  walkthrough: { icon: Compass, label: 'Explore three capabilities', title: 'Scenario walkthrough', text: 'Use Next step to move through a fictional case. You can inspect supporting diagrams at any point. The examples use sample data and make no changes to records.', link: 'Explore the implementation', route: '/flows', tone: 'teal' },
};

export function ProductPageHeader({ page, children, style }: { page: keyof typeof CONTEXT; children: ReactNode; style?: CSSProperties }) {
  const context = CONTEXT[page];
  return <header className="page-header product-page-header" style={style}>
    <div className="product-page-heading">{children}</div>
    <aside className={`product-header-context product-context-${context.tone}`} aria-label={context.label}>
      <DocIcon icon={context.icon} tone={context.tone} /><span className="doc-eyebrow">{context.label}</span><h2>{context.title}</h2><p>{context.text}</p><a className="doc-text-link" href={hrefFor(context.route)}>{context.link}<span aria-hidden="true"> →</span></a>
    </aside>
  </header>;
}
