import type { CSSProperties, ReactNode } from 'react';
import { Activity, BookOpen, Boxes, ChartNoAxesCombined, Cloud, Compass, FileCheck2, GitBranch, Layers, Network, ShieldCheck } from 'lucide-react';
import { hrefFor } from '../router';
import { DocIcon } from './DocumentationUI';

const CONTEXT = {
  intelligence: { icon: Activity, label: 'Background intelligence', title: 'A change can start the analysis', text: 'Eligible indexed events trigger bounded background work. Findings still need current evidence and reader permissions.', link: 'Trace background processing', route: '/flows?flow=F05', tone: 'teal' },
  'log-intelligence': { icon: FileCheck2, label: 'AI troubleshooting', title: 'Logs, metrics and interpretation', text: 'Inspect collected evidence and computed timings separately from AI explanations and possible causes.', link: 'Trace log diagnosis', route: '/flows?flow=F12', tone: 'violet' },
  value: { icon: ChartNoAxesCombined, label: 'Operational perspective', title: 'Value needs evidence', text: 'Compare investigation effort, answer quality and operating cost in a representative evaluation.', link: 'Review scoped evidence', route: '/validation', tone: 'teal' },
  architecture: { icon: Network, label: 'Architecture perspective', title: 'Two ways to read the system', text: 'The map explains dependencies. Operation traces explain execution order and conditional paths.', link: 'Follow an operation', route: '/flows', tone: 'blue' },
  services: { icon: Boxes, label: 'Ownership perspective', title: 'Six logical service owners', text: 'A service boundary describes responsibility. It does not necessarily correspond to one container.', link: 'Inspect runtime placement', route: '/deployment', tone: 'violet' },
  service: { icon: Boxes, label: 'Service reference', title: 'One owner, explicit boundaries', text: 'Use the execution path and contracts to assess responsibility, dependencies and failure behavior.', link: 'Compare service owners', route: '/services', tone: 'violet' },
  technology: { icon: Layers, label: 'Design perspective', title: 'A tool serves a specific role', text: 'Review the reason for the choice alongside its trade offs and operating constraints.', link: 'See the system boundaries', route: '/architecture', tone: 'blue' },
  security: { icon: ShieldCheck, label: 'Trust perspective', title: 'Login is only the first check', text: 'Source records, fields and saved findings still require permission checks for the current reader.', link: 'Inspect the control mechanisms', route: '/guardrails', tone: 'teal' },
  guardrails: { icon: ShieldCheck, label: 'Control perspective', title: 'Behavior, conditions and evidence', text: 'An implemented control and a qualified deployment are different claims. Read each control’s evidence boundary.', link: 'Understand evidence status', route: '/validation', tone: 'teal' },
  deployment: { icon: Cloud, label: 'Operating perspective', title: 'Placement is not capacity proof', text: 'The recorded layout needs workload, isolation and recovery qualification for the intended use.', link: 'Review open acceptance work', route: '/roadmap', tone: 'violet' },
  observability: { icon: Activity, label: 'Operating perspective', title: 'Find the failing boundary', text: 'Process health, dependency readiness and a successful user operation answer different questions.', link: 'Identify the service owner', route: '/services', tone: 'blue' },
  validation: { icon: FileCheck2, label: 'Evidence perspective', title: 'Read the scope with the result', text: 'Historical software checks do not establish current health, diagnostic accuracy or business savings.', link: 'Define business measures', route: '/value', tone: 'amber' },
  roadmap: { icon: Compass, label: 'Decision perspective', title: 'Candidates are not commitments', text: 'Open acceptance conditions and proposed engineering work need explicit decisions and validation.', link: 'Inspect deployment constraints', route: '/deployment', tone: 'violet' },
  glossary: { icon: BookOpen, label: 'Reference perspective', title: 'Meaning before mechanism', text: 'Start with the practical definition, then follow the related reference for implementation context.', link: 'Return to the product', route: '/', tone: 'blue' },
  flows: { icon: GitBranch, label: 'Execution perspective', title: 'Trace one operation at a time', text: 'Runtime steps, operator checklists and historical release procedures have different scopes.', link: 'Try the self walkthrough', route: '/walkthrough', tone: 'blue' },
  walkthrough: { icon: Compass, label: 'Explore three capabilities', title: 'Choose the path you want to inspect', text: 'Follow proactive intelligence, AI log troubleshooting or a cited answer. Every path uses synthetic examples and explicit evidence boundaries.', link: 'Explore the implementation', route: '/flows', tone: 'teal' },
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
