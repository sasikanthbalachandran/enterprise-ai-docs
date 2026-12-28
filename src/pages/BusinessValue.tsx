import { ValueExplorer } from '../components/ValueExplorer';
import { VALUE_MEASURES } from '../data/value';
import { hrefFor } from '../router';

export function BusinessValuePage() {
  return (
    <div className="page-container">
      <div className="page-header"><div className="page-kicker">Operational impact</div><h1>Business value, from signal to resolution</h1><p>Help teams assemble context, identify investigation candidates, choose better-supported checks, and verify the evidence behind each decision.</p></div>
      <section className="section"><ValueExplorer /></section>
      <section className="section card">
        <h2 className="section-title">A resolution is a verified outcome</h2>
        <ol className="value-journey">
          <li><strong>Observe</strong><span>Read the current permitted source evidence and symptom.</span></li>
          <li><strong>Investigate</strong><span>Review background findings, related context, and explicit unknowns.</span></li>
          <li><strong>Validate</strong><span>Test a possible cause against metrics, logs, or an approved diagnostic check.</span></li>
          <li><strong>Resolve & learn</strong><span>Use the existing approval process to remediate, verify recovery, and record the outcome in the source system.</span></li>
        </ol>
        <p className="value-boundary">The demo illustrates investigation support. Diagnostic execution, remediation approvals, recovery verification, and ticket closure remain human operational steps outside this static site.</p>
      </section>
      <section className="section">
        <h2 className="section-title">What makes an answer valid enough to use?</h2>
        <div className="grid-3">
          <div className="card"><h3 className="section-title">Permission & freshness</h3><p className="value-copy">Is this reader allowed to see the contributing fields now? Do the source revision and saved finding still match?</p><a href={hrefFor('/security')}>Inspect the access controls →</a></div>
          <div className="card"><h3 className="section-title">Evidence & uncertainty</h3><p className="value-copy">Does the cited quote support the claim? Are an observation, a possible cause, and a proposed action clearly distinguished?</p><a href={hrefFor('/flows?flow=F03')}>Inspect the answer flow →</a></div>
          <div className="card"><h3 className="section-title">Quality & outcomes</h3><p className="value-copy">Do independent reviewers find the answer useful and correct? Does a matched operational pilot show better results without more rework?</p><a href={hrefFor('/validation')}>Review the evidence limits →</a></div>
        </div>
      </section>
      <section className="section">
        <h2 className="section-title">Validate the benefit in an operational pilot</h2>
        <p className="value-copy">Proposed measurement plan. Baselines, targets, pilot owners, and business outcome results have not been recorded in this demo.</p>
        <div className="table-wrap"><table><thead><tr><th>Outcome</th><th>Measure</th><th>How to validate</th><th>Suggested owner</th></tr></thead><tbody>{VALUE_MEASURES.map(row => <tr key={row.outcome}><td><strong>{row.outcome}</strong></td><td>{row.metric}</td><td>{row.method}</td><td>{row.owner}</td></tr>)}</tbody></table></div>
      </section>
      <div className="callout info"><strong>Evidence status:</strong> The repository records scoped implementation checks and local recovery examples. It does not establish measured reductions in handling time, MTTR, incident recurrence, or operating cost. HTTP canaries and passing software tests do not establish diagnostic accuracy. <a href={hrefFor('/validation')}>See scoped evidence and open gates →</a></div>
    </div>
  );
}
