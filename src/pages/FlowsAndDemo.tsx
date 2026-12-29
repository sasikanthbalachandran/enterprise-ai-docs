import { ProductStoryPanel } from '../components/ProductStoryPanel';
import { ProductPageHeader } from '../components/ProductPageHeader';
import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCheck, FileSearch, MessageSquare, Terminal, Workflow } from 'lucide-react';
import { DocIcon } from '../components/DocumentationUI';
import { FlowPlayer } from '../components/FlowPlayer';
import {
  DEMO_SCENARIOS,
  WALKTHROUGH_STEPS,
  WALKTHROUGH_TRACKS,
  SYNTHETIC_ANALYTICS_BARS,
} from '../data/demo';
import { hrefFor } from '../router';

export function FlowsPage({ initialFlowId }: { initialFlowId?: string }) {
  return (
    <div className="page-container wide">
      <ProductPageHeader page="flows">
        <div className="page-kicker">Interactive Execution Traces</div>
        <h1>Flow Explorer</h1>
        <p>
          Follow what starts an operation, which service handles it and what the user or operator receives. Choose an operation, read its context, then move through the named steps. These are illustrative traces, not live requests. F09 is an operator checklist, F10 is a historical release procedure, and conditional paths apply only when configured.
        </p>
      </ProductPageHeader>
      <div className="section callout info"><strong>Choose a starting point:</strong> <a href={hrefFor('/flows?flow=F03')}>An answer (F03)</a>, <a href={hrefFor('/flows?flow=F05')}>a background investigation (F05)</a>, <a href={hrefFor('/flows?flow=F12')}>AI log diagnosis (F12)</a>, or <a href={hrefFor('/flows?flow=F07')}>record search and analytics (F07)</a>. A completed step shows the illustrated behavior, not evidence that it ran in your environment.</div>
      <FlowPlayer initialFlowId={initialFlowId || 'F03'} />
    </div>
  );
}

function trackFromQuery(value?: string | null) {
  return WALKTHROUGH_TRACKS.find(item => item.id === value) || WALKTHROUGH_TRACKS[0];
}

function stepFromQuery(value?: string | null, count = WALKTHROUGH_STEPS.length) {
  const step = Number(value || 1);
  return Number.isInteger(step) && step >= 1 && step <= count ? step - 1 : 0;
}

export function SelfWalkthroughPage({ initialStep, initialTrack }: { initialStep?: string | null; initialTrack?: string | null }) {
  const [trackId, setTrackId] = useState(() => trackFromQuery(initialTrack).id);
  const [index, setIndex] = useState(() => stepFromQuery(initialStep, trackFromQuery(initialTrack).steps.length));
  useEffect(() => { const selected = trackFromQuery(initialTrack); setTrackId(selected.id); setIndex(stepFromQuery(initialStep, selected.steps.length)); }, [initialStep, initialTrack]);
  const track = trackFromQuery(trackId);
  const step = track.steps[index];
  const selectStep = (next: number) => { setIndex(next); window.history.replaceState(null, '', hrefFor(`/walkthrough?track=${track.id}&step=${next + 1}`)); };
  const selectTrack = (id: string) => { setTrackId(id); setIndex(0); window.history.replaceState(null, '', hrefFor(`/walkthrough?track=${id}&step=1`)); };
  const scenarios = DEMO_SCENARIOS.filter(item => track.id === 'logs' ? item.track === 'logs' : !item.track || item.track === track.id);
  const maxBar = Math.max(...SYNTHETIC_ANALYTICS_BARS.map(item => item.count));
  return <div className="page-container">
    <ProductPageHeader page="walkthrough"><div className="page-kicker">Explore at your own pace</div><h1>Self walkthrough</h1><p>Choose proactive intelligence, AI log troubleshooting or cited answers. Follow a synthetic example at your own pace, inspect the linked implementation and continue when you are ready. These paths explain the product without running live analysis or repairs.</p></ProductPageHeader>
    <section className="section"><h2 className="section-title">Choose a capability to explore</h2><div className="walkthrough-track-picker" role="group" aria-label="Self walkthrough capability">{WALKTHROUGH_TRACKS.map(item => { const Icon = item.id === 'proactive' ? Workflow : item.id === 'logs' ? Terminal : MessageSquare; return <button type="button" key={item.id} aria-pressed={track.id === item.id} className={track.id === item.id ? 'is-current' : ''} onClick={() => selectTrack(item.id)}><DocIcon icon={Icon} tone={item.id === 'logs' ? 'violet' : item.id === 'proactive' ? 'teal' : 'blue'} /><strong>{item.title}</strong><span>{item.description}</span></button>; })}</div></section>
    <ProductStoryPanel title="The situation" asideLabel="The initial exploration question" aside={<><span className="doc-eyebrow">Start with a question</span><blockquote className="product-question">{track.steps[0].question}</blockquote><p className="product-aside-note">{track.exampleLabel} · No live operation</p></>}><p>{track.situation}</p><p>Separate observations from interpretation, review access and coverage, and choose the next human check. The linked flows show implementation boundaries for this capability.</p></ProductStoryPanel>
    <section className="section doc-walkthrough" aria-label="Self walkthrough steps">
      <nav className="doc-walkthrough-nav" aria-label="Walkthrough step selection">{track.steps.map((item, position) => <button type="button" key={item.title} className={index === position ? 'is-current' : ''} aria-current={index === position ? 'step' : undefined} onClick={() => selectStep(position)}><span>0{position + 1}</span><strong>{item.title}</strong></button>)}</nav>
      <article className="card doc-walkthrough-panel" aria-live="polite" aria-atomic="true"><div className="doc-eyebrow">Step {index + 1} of {track.steps.length} · Synthetic example</div><h2>{step.title}</h2><p className="doc-walkthrough-question">{step.question}</p><div className="doc-purpose-grid"><article><DocIcon icon={FileSearch} /><h3>What to do</h3><p>{step.instruction}</p></article><article><DocIcon icon={CheckCheck} tone="teal" /><h3>What to check</h3><p>{step.check}</p></article></div><a className="doc-text-link" href={hrefFor(step.route)}>{step.link}<ArrowRight size={15} aria-hidden="true" /></a><div className="doc-walkthrough-controls"><button type="button" className="btn btn-secondary" disabled={index === 0} onClick={() => selectStep(index - 1)}><ArrowLeft size={15} aria-hidden="true" />Previous step</button><span>Reading progress only</span><button type="button" className="btn btn-primary" disabled={index === track.steps.length - 1} onClick={() => selectStep(index + 1)}>Next step<ArrowRight size={15} aria-hidden="true" /></button></div></article>
    </section>
    <section className="section"><h2 className="section-title">Explore a specific scenario</h2><p className="value-copy">Use these optional examples to inspect one behavior in more depth. They illustrate decisions and failure cases; they are not additional evidence of live performance.</p><div className="grid-2">{scenarios.map(item => <article className="card doc-scenario-card" key={item.id}><div className="doc-eyebrow">Synthetic scenario · {item.flowId}</div><h3>{item.title}</h3><p>{item.content}</p><p><strong>What to inspect:</strong> {item.outcome}</p><a className="doc-text-link" href={hrefFor(`/flows?flow=${item.flowId}`)}>Open the implementation flow<ArrowRight size={15} aria-hidden="true" /></a></article>)}</div></section>
    <details className="section tech-drawer"><summary>Inspect an illustrative analytics example</summary><div className="doc-analytics-example"><p>These fabricated counts explain the chart concept. They are not usage, incident or performance measurements.</p>{SYNTHETIC_ANALYTICS_BARS.map(item => <div className="doc-example-bar" key={item.label}><span>{item.label}</span><div><span style={{ width: `${item.count / maxBar * 100}%`, background: item.color }} /></div><strong>{item.count}</strong></div>)}<a className="doc-text-link" href={hrefFor('/flows?flow=F07')}>Inspect record search and analytics<ArrowRight size={15} aria-hidden="true" /></a></div></details>
  </div>;
}
