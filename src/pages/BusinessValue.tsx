import { ProductPageHeader } from '../components/ProductPageHeader';
import { ValueExplorer } from '../components/ValueExplorer';
import { VALUE_MEASURES } from '../data/value';
import { hrefFor } from '../router';

export function BusinessValuePage() {
  return (
    <div className="page-container">
      <ProductPageHeader page="value"><div className="page-kicker">Operational impact</div><h1>Operational intelligence and decision support</h1><p>Review proactive findings, troubleshoot logs with AI, inspect permitted records and ask questions with cited evidence. Assess each capability by the quality of the context and decisions it supports.</p></ProductPageHeader>

      <section className="section"><ValueExplorer /></section>
      <section className="section callout info"><strong>Human responsibility:</strong> A finding, generated answer or log diagnosis is input to a decision. Diagnostic execution, remediation approval and recovery verification follow the existing operational process. <a href={hrefFor('/walkthrough')}>Explore the three self walkthrough paths →</a></section>
      <section className="section">
        <h2 className="section-title">What makes an answer valid enough to use?</h2>
        <div className="grid-3">
          <div className="card"><h3 className="section-title">Permission & freshness</h3><p className="value-copy">Is this reader allowed to see the contributing fields now? Do the source revision and saved finding still match?</p><a href={hrefFor('/security')}>Inspect the access controls →</a></div>
          <div className="card"><h3 className="section-title">Evidence & uncertainty</h3><p className="value-copy">Does the cited quote support the claim? Are an observation, a possible cause, and a proposed action clearly distinguished?</p><a href={hrefFor('/flows?flow=F03')}>Inspect the answer flow →</a></div>
          <div className="card"><h3 className="section-title">Quality & outcomes</h3><p className="value-copy">Do independent reviewers find the answer useful and correct? Do representative operational evaluations show better results without more rework?</p><a href={hrefFor('/validation')}>Review the evidence limits →</a></div>
        </div>
      </section>
      <section className="section">
        <h2 className="section-title">Assess operational outcomes</h2>
        <p className="value-copy">The measures below describe how outcomes can be evaluated. Baselines, targets and measured improvements are not established by this demonstration.</p>
        <div className="table-wrap"><table><thead><tr><th>Outcome</th><th>Measure</th><th>How to validate</th><th>Suggested owner</th></tr></thead><tbody>{VALUE_MEASURES.map(row => <tr key={row.outcome}><td><strong>{row.outcome}</strong></td><td>{row.metric}</td><td>{row.method}</td><td>{row.owner}</td></tr>)}</tbody></table></div>
      </section>
      <p className="value-boundary">Use the recorded <a href={hrefFor('/validation')}>validation evidence</a> alongside these evaluation measures. Software test counts and generic HTTP canaries do not establish diagnostic accuracy or business benefit.</p>
    </div>
  );
}
