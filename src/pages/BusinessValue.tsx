import { ProductPageHeader } from '../components/ProductPageHeader';
import { ValueExplorer } from '../components/ValueExplorer';
import { EffortScenario } from '../components/EffortScenario';
import { VALUE_MEASURES } from '../data/value';
import { hrefFor } from '../router';

export function BusinessValuePage() {
  return (
    <div className="page-container">
      <ProductPageHeader page="value"><div className="page-kicker">Operational impact</div><h1>Business value</h1><p>Bring relevant evidence into one workspace so teams can spend less effort gathering context and make better informed investigation decisions. Explore how proactive findings, AI log troubleshooting and cited answers could help, then assess the benefit with representative tasks.</p></ProductPageHeader>

      <section className="section"><ValueExplorer /></section>
      <EffortScenario />
      <section className="section callout info"><strong>Human responsibility:</strong> A finding, generated answer or log diagnosis is input to a decision. Diagnostic execution, remediation approval and recovery verification follow the existing operational process. <a href={hrefFor('/walkthrough')}>Explore the three self walkthrough paths →</a></section>
      <section className="section">
        <h2 className="section-title">What makes the result useful and trustworthy?</h2>
        <div className="grid-3">
          <div className="card"><h3 className="section-title">Permission & freshness</h3><p className="value-copy">Is this reader allowed to see the contributing fields now? Do the source revision and saved finding still match?</p><a href={hrefFor('/security')}>Inspect the access controls →</a></div>
          <div className="card"><h3 className="section-title">Evidence & uncertainty</h3><p className="value-copy">Does the cited quote support the claim? Are an observation, a possible cause, and a proposed action clearly distinguished?</p><a href={hrefFor('/flows?flow=F03')}>Inspect the answer flow →</a></div>
          <div className="card"><h3 className="section-title">Quality & outcomes</h3><p className="value-copy">Do independent reviewers find the answer useful and correct? Do representative operational evaluations show better results without more rework?</p><a href={hrefFor('/validation')}>Review the evidence limits →</a></div>
        </div>
      </section>
      <section className="section">
        <h2 className="section-title">Assess operational outcomes</h2>
        <p className="value-copy">Measure analyst effort, elapsed time and result quality separately. For proactive intelligence, track time from a source change to a useful finding. For log troubleshooting, track time to a supported explanation and the corrections it needs. This demonstration does not establish a baseline, target or measured improvement.</p>
        <div className="table-wrap"><table><thead><tr><th>Outcome</th><th>Measure</th><th>How to validate</th><th>Suggested owner</th></tr></thead><tbody>{VALUE_MEASURES.map(row => <tr key={row.outcome}><td><strong>{row.outcome}</strong></td><td>{row.metric}</td><td>{row.method}</td><td>{row.owner}</td></tr>)}</tbody></table></div>
      </section>
      <section className="section card"><h2 className="section-title">Future value from a broader evidence base</h2><p className="value-copy">An investigation could combine a ticket with a permitted runbook, architecture document or relevant email thread. This could reduce context gathering, but only if the sources are connected, current and authorized for the reader. Confluence, SharePoint and documents remain gated; email investigation is a proposed extension.</p><a href={hrefFor('/roadmap')}>Explore future sources and the conditions for automatic investigation →</a></section>
      <p className="value-boundary">Use the recorded <a href={hrefFor('/validation')}>validation evidence</a> alongside these evaluation measures. Software test counts and generic HTTP canaries do not establish diagnostic accuracy or business benefit.</p>
    </div>
  );
}
