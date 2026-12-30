import { useState } from 'react';


type Item = [string, string, string];

export function Snapshot({ title, source, items }: { title: string; source: string; items: Item[] }) {
  return <section className="section insight">
    <header><h2>{title}</h2><span>{source}</span></header>
    <div className="insight-grid">{items.map(([label, value, note]) =>
      <article key={label}><strong>{label}</strong><b>{value}</b><span>{note}</span></article>
    )}</div>
  </section>;
}

const stages: Item[] = [
  ['Waiting', '3 waiting', 'The feed showed three pending investigations. The relay that forwards updates was offline, so the service that performs the analysis had received none of them.'],
  ['First attempt', '1 completed', 'Once processing resumed, two requests contained more information than the model could accept. One request needed an estimated 21,003 tokens including reserved output.'],
  ['After recovery', '3 completed', 'The service kept each original ticket and left out optional details when space was tight. All three analyses finished. The team still had to verify the findings and decide how to resolve each issue.'],
];

export function Recovery() {
  const [index, select] = useState(2);
  return <section className="section insight">
    <header><h2>Why three investigations were waiting</h2><span>Local recovery · 27 Dec 2026 · Select a stage</span></header>
    <div className="insight-grid">{stages.map(([label, value], i) =>
      <button key={label} type="button" aria-pressed={index === i} onClick={() => select(i)}>
        <strong>0{i + 1} · {label}</strong><b>{value}</b>
        <span>{['Updates saved but never sent', '2 requests blocked', 'All findings saved'][i]}</span>
      </button>
    )}</div>
    <div className="insight-note" aria-live="polite">{stages[index][2]}</div>
    <details><summary>How one request fit the 20,000 token limit</summary>
      <p>The estimated request size fell from 21,003 to 19,495 tokens. The second estimate included 13,495 input tokens and 6,000 reserved for the answer. The check retained six records and excluded one optional record. This sizing check did not call the model.</p>
    </details>
  </section>;
}

const events = [
  { name: 'Workspace', start: 0, duration: 1000, title: 'One second in the workspace',
    detail: 'The Query operation runs within this interval. Adding both durations would count the same time twice.' },
  { name: 'Query service', start: 200, duration: 700, title: 'Server error · HTTP 500',
    detail: 'Query logged an error 200 ms after the first entry. Check related service logs for the same request ID to investigate the cause.' },
];

export function LogTrace() {
  const [index, select] = useState(1);
  const active = events[index];
  return <section className="section insight trace-panel">
    <header><h2>One request across two services</h2><span>Sample logs · Select a service to inspect it</span></header>
    <div className="trace-layout">
      <div className="trace-chart">
        <div className="trace-axis" aria-hidden="true">
          <span>Service</span><div>{[0, 250, 500, 750, 1000].map(t => <span key={t}>{t}</span>)}</div><span>Time (ms)</span>
        </div>
        {events.map(({ name, start, duration }, i) =>
          <button type="button" key={name} aria-pressed={index === i} onClick={() => select(i)}>
            <strong>{name}</strong>
            <span aria-hidden="true"><i style={{marginLeft: start / 10 + '%', width: duration / 10 + '%'}} /></span>
            <b>{duration.toLocaleString('en-US')} ms</b>
          </button>
        )}
      </div>
      <aside aria-live="polite"><strong>{active.title}</strong><p>{active.detail}</p></aside>
    </div>
  </section>;
}

export function ValidationSummary() {

  return <Snapshot title="Local test results" source="Recorded 27 and 28 Dec 2026" items={[
    ['Query tests', '2,479 passed', '30 skipped in the answer clarity suite'],
    ['Query code coverage', '95.05%', 'Code exercised by tests. Answer accuracy needs separate review.'],
    ['Agent tests', '116 passed', 'Checks passed both before and after installation'],
    ['Workspace tests', '113 passed', 'The production build also passed'],
    ['Evaluation tests', '22 passed', 'Checked access and report handling'],
    ['Application startup', '6 apps ready', 'All six responded during the local startup check'],
  ]} />;
}

export function AccessExample() {
  const [index, choose] = useState(0);
  const options = [
    ['Record and notes allowed', 'Summary and notes', 'The analyst can check the timeout against the cited troubleshooting note.'],
    ['Notes restricted', 'Summary only', 'The analyst sees the timeout. A possible cause supported only by the restricted note must be withheld.'],
    ['Record restricted', 'No record details', 'The response must withhold the summary, notes and any finding that would reveal them.'],
  ];
  return <section className="section insight">
    <header><h2>Who can see the evidence?</h2><span>Illustrative permissions · Select a permission setting</span></header>
    <div className="insight-grid">{options.map(([label, outcome], i) =>
      <button key={label} type="button" aria-pressed={index === i} onClick={() => choose(i)}>
        <strong>{label}</strong><b>{outcome}</b>
      </button>
    )}</div>
    <div className="insight-note" aria-live="polite">{options[index][2]}</div>
  </section>;
}
