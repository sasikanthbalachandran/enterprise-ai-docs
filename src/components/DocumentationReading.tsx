import { ArrowRight } from 'lucide-react';
import { hrefFor } from '../router';

const PATH = [
  { route: '/', title: 'Home', why: 'Start with the product purpose and capabilities.' },
  { route: '/value', title: 'Business value', why: 'Connect capabilities to operational decisions and operational evaluation measures.' },
  { route: '/intelligence', title: 'Proactive intelligence', why: 'See how eligible source changes become background findings for authorized review.' },
  { route: '/log-intelligence', title: 'AI log troubleshooting', why: 'Explore correlated log evidence, computed metrics, AI diagnosis and focused follow ups.' },
  { route: '/walkthrough', title: 'Self walkthrough', why: 'Choose proactive findings, AI log troubleshooting or cited answers, then inspect the evidence at your own pace.' },
  { route: '/architecture', title: 'System architecture', why: 'See how data, services and permission boundaries support the user journey.' },
  { route: '/flows', title: 'Flow Explorer', why: 'Follow an operation through its trigger, processing and result.' },
  { route: '/services', title: 'Service ownership', why: 'Identify the service responsible for each operation and failure boundary.' },
  { route: '/technology', title: 'Technology choices', why: 'Review the tools, design reasoning, constraints and credible alternatives.' },
  { route: '/security', title: 'Security boundaries', why: 'Understand how identity, permissions and evidence checks restrict protected results.' },
  { route: '/guardrails', title: 'Guardrail reference', why: 'Inspect the implementation and failure behavior behind those boundaries.' },
  { route: '/deployment', title: 'Deployment', why: 'Separate logical ownership from the recorded runtime and its operating constraints.' },
  { route: '/observability', title: 'Operations and troubleshooting', why: 'Learn where to look when processing or a user request fails.' },
  { route: '/validation', title: 'Evidence and acceptance', why: 'Check what was verified, what it establishes and what remains unverified.' },
  { route: '/roadmap', title: 'Roadmap', why: 'Turn the remaining evidence gaps into explicit acceptance and delivery decisions.' },
  { route: '/glossary', title: 'Glossary', why: 'Use the definitions and related links to revisit any unfamiliar concept.' },
];

export function DocContinuation({ path }: { path: string }) {
  const index = PATH.findIndex(item => item.route === path);
  const next = path.startsWith('/services/') ? PATH.find(item => item.route === '/flows') : PATH[index + 1];
  if (!next) return <section className="doc-continuation"><div><span className="doc-eyebrow">Return to the product</span><h2>Connect the detail to the bigger picture.</h2><p>Explore the product capabilities, business value and architecture from the homepage.</p></div><a className="btn btn-primary" href={hrefFor('/')}>Explore Enterprise AI <ArrowRight size={15} aria-hidden="true" /></a></section>;
  return <section className="doc-continuation" aria-label="Continue the documentation"><div><span className="doc-eyebrow">Explore next</span><h2>{next.title}</h2><p>{next.why}</p></div><a className="btn btn-primary" href={hrefFor(next.route)}>Explore {next.title} <ArrowRight size={15} aria-hidden="true" /></a></section>;
}
