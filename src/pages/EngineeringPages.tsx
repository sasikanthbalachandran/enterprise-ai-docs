import { AccessExample, Snapshot, ValidationSummary } from '../components/Insights';
import { ProductStoryPanel } from '../components/ProductStoryPanel';
import { ProductPageHeader } from '../components/ProductPageHeader';
import { useMemo, useState } from 'react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { StatusBadge, StatusLegend } from '../components/StatusBadge';
import { EVIDENCE_RECORDS } from '../data/evidence';
import { GLOSSARY_TERMS } from '../data/glossary';
import { TECHNOLOGIES } from '../data/technologies';
import { hrefFor } from '../router';

export function TechnologyPage() {
  const [category, setCategory] = useState('All');
  const categories = useMemo(() => ['All', ...Array.from(new Set(TECHNOLOGIES.map((t) => t.category)))], []);
  const filtered = useMemo(
    () => (category === 'All' ? TECHNOLOGIES : TECHNOLOGIES.filter((t) => t.category === category)),
    [category]
  );

  return (
    <div className="page-container wide">
      <ProductPageHeader page="technology">
        <div className="page-kicker">Architecture Decisions</div>
        <h1>Technology choices</h1>
        <p>See which tools support the workspace, search, AI and security. Each entry explains why the tool fits its role, the limits to consider and what alternatives exist.</p>
        <p><a href={hrefFor('/validation')}>Read the status definitions and evidence limits →</a></p>
      </ProductPageHeader>
      <section className="section card"><h2 className="section-title">Technology by function</h2><div className="doc-purpose-grid"><article><h3>Experience and access</h3><p>The workspace presents results. Identity and authorization establish who is asking and which records and fields they may see.</p></article><article><h3>Data and processing</h3><p>Storage, queues and workers prepare evidence and coordinate background work. Query can search the stored copy but cannot edit the original records.</p></article><article><h3>AI and operations</h3><p>The model gateway limits the amount of information sent to the AI and the size of its reply. Cloud and observability tools support delivery and diagnosis. Each choice still requires acceptance in the intended environment.</p></article></div><p className="doc-reference-note">Choose a category below. Read each entry from role to design reasoning, then trade offs, alternatives and evidence status.</p></section>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginBottom: 16 }}>
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            className={`chip btn-chip ${category === c ? 'active' : ''}`}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="table-wrap section">
        <table>
          <thead>
            <tr>
              <th>Tool</th>
              <th>Role</th>
              <th>Why it fits (basis)</th>
              <th>Trade offs and alternatives</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((t) => (
              <tr key={t.name}>
                <td>
                  <strong>{t.name}</strong>
                  <div style={{ fontSize: 11.5, color: '#64748b' }}>{t.category}</div>
                </td>
                <td>{t.role}</td>
                <td>
                  {t.whyItFits}
                  <div style={{ marginTop: 4 }}><span className="chip">{t.rationaleType}</span></div>
                </td>
                <td>
                  <div>{t.tradeOff}</div>
                  <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>{t.alternativesContext}</div>
                </td>
                <td><StatusBadge status={t.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="callout warn">
        <strong>Model boundary (documented constraint):</strong> The recorded generation target is GPT-OSS 20B through
        Amazon Bedrock. The request budget is <strong>20,000 tokens</strong>, including instructions, evidence, schemas and an output
        reservation of <strong>6,000 tokens</strong>. Native <code>CountTokens</code> is unsupported for this target; conservative estimates remain enforced. An oversized request can be rejected rather than sent without the required limits.
      </div>
    </div>
  );
}

const SECURITY_CONTROLS = [
  ['Authentication', 'ZITADEL, browser PKCE, backend bearer validation', 'Tokens establish a trusted caller; UI cannot supply authoritative roles'],
  ['Tenant isolation', 'Verified tenant/principal and service contracts', 'Bind every protected state/read/report operation to the correct tenant'],
  ['Source identity', 'Conservative native-account mapping', 'Ambiguous mapping denies; ingestion credentials cannot impersonate user access'],
  ['Record/field ACL', 'Central ACL plus source-specific verification', 'Explicit coverage of requested records, fields, policy and version'],
  ['Freshness/revocation', 'Near-release checks and revision bindings', 'Saved context and findings do not retain permanent access'],
  ['Query safety', 'Typed requests and read-only corpus boundary', 'No arbitrary browser SQL or model-generated write authority'],
  ['Prompt/content boundary', 'Evidence projection, inspection and grounding', 'Source instructions are untrusted data; no tool/permission escalation'],
  ['Model egress', 'Shared gateway and configured profiles', 'Region/classification, target, schema, budget and usage policy stay outside frameworks'],
  ['State integrity', 'Idempotency, leases, fenced commits', 'Duplicated or obsolete workers cannot publish as current'],
  ['Secrets', 'Server-side secret injection and scoped credentials', 'Keep credentials outside browser bundles and source examples; qualify injection, access scope and rotation in the target deployment'],
  ['Operational access', 'Existing identity/ops auth and log-reader isolation', 'Hiding a UI tab is not access control'],
  ['Human actions', 'Separate goal/sandbox approval contracts', 'Model suggestions are not permission to write source records'],
];

export function SecurityPage() {
  const gates = [
    { num: 'Gate 01', title: 'Identity', desc: 'Verify who is asking', color: '#d97706' },
    { num: 'Gate 02', title: 'Tenant Scope', desc: 'Keep organization data separate', color: '#4263d7' },
    { num: 'Gate 03', title: 'Field permissions', desc: 'Check access to each field', color: '#7c3aed' },
    { num: 'Gate 04', title: 'Model Gateway', desc: 'Control provider access and budget', color: '#0d9488' },
    { num: 'Gate 05', title: 'Final checks', desc: 'Recheck evidence and permissions', color: '#059669' },
  ];
  return (
    <div className="page-container">
      <Breadcrumbs items={[{ label: 'Security' }]} />
      <ProductPageHeader page="security">
        <div className="page-kicker">Trust Model</div>
        <h1>Security and access</h1>
        <p>Two people can ask about the same ticket and receive different answers. Enterprise AI checks which records and individual fields each person may see before sharing protected information.</p>
      </ProductPageHeader>
      <AccessExample />

      <section className="section">
        <div className="gate-pipeline" aria-label="Five security gates">
          {gates.map((g) => (
            <div className="gate-node" key={g.num} style={{ borderTopColor: g.color }}>
              <div className="gate-num" style={{ color: g.color }}>{g.num}</div>
              <strong>{g.title}</strong>
              <span>{g.desc}</span>
            </div>
          ))}
        </div>
      </section>

      <ProductStoryPanel title="Access controls and data protection" asideLabel="Security terms and their meaning" aside={<dl className="product-definition-list"><div><dt>ACL</dt><dd>Access control list: source record and field permission checks.</dd></div><div><dt>Model egress</dt><dd>Information sent to the AI provider under the configured policy.</dd></div><div><dt>Release fence</dt><dd>Current permission and source version checks before protected information is returned.</dd></div></dl>}><p>The draft, validate, review and release process uses configured software checks. Review does not imply that a person approves every answer.</p><p>These controls describe the serving boundary. They do not establish compliance certification or diagnostic correctness.</p><a className="doc-text-link" href={hrefFor('/guardrails')}>Inspect implementation mechanisms →</a></ProductStoryPanel>
      <h2 className="section-title">Control reference</h2>
      <section className="section table-wrap">
        <table>
          <thead><tr><th>Control</th><th>Implementation Boundary</th><th>Control behavior</th></tr></thead>
          <tbody>
            {SECURITY_CONTROLS.map(([ctrl, boundary, explain]) => (
              <tr key={ctrl}><td><strong>{ctrl}</strong></td><td>{boundary}</td><td>{explain}</td></tr>
            ))}
          </tbody>
        </table>
      </section>


      <div className="callout warn">
        <strong>Shared Fargate task caveat:</strong> Co-located containers share task IAM and network context. Logical
        service ownership is not per-service cloud IAM isolation. Public HTTPS at CloudFront does not prove TLS on every
        internal hop (the recorded edge-to-origin path includes HTTP). No zero-trust or compliance certification is claimed.
      </div>
    </div>
  );
}

const TROUBLESHOOTING = [
  ['Accepted ingestion never finishes', 'Trigger, queue, consumer, lease, status', 'Accepted only proves admission; restore missing role after verification'],
  ['Feed remains queued', 'Outbox relay, intelligence queue, Agent consumer, lifecycle', 'Notifications alone do not prove analysis execution'],
  ['Feed listing timeout', 'Proxy deadline, Agent workspace deadline, SQL/pool, ACL', 'Do not assume vector DB or geography from a generic message'],
  ['Repeated model denial', 'Full serialized request & output reserve, target support', 'Retain budgets; admit optional evidence only if it fits'],
  ['Duplicate delivery', 'Deterministic identity, replay index, current lease', 'Reuse/fence rather than publishing duplicate current findings'],
  ['Stale finding', 'Latest source revision and contributing evidence', 'Withhold/mark stale as contract requires'],
  ['ACL dependency unavailable', 'Required decision coverage, source verifier, expiry', 'Denial/unavailability remains explicit; never broaden permissions'],
  ['Liveness green, feature broken', 'Feature readiness + representative authorized request', 'Separate process health from dependency readiness'],
  ['DLQ contains old work', 'Retained event IDs and approved replay procedure', 'No automatic purge/redrive from documentation'],
];

export function ObservabilityPage() {
  return (
    <div className="page-container">
      <ProductPageHeader page="observability">
        <div className="page-kicker">Operations &amp; Reliability</div>
        <h1>Observability and troubleshooting</h1>
        <p>When an answer is slow or a finding is missing, start with the affected request. Check when it stopped progressing and which service handled it last.</p>
      </ProductPageHeader>
      <Snapshot title="How long did it take to retrieve findings?" source="Sandbox logs · 21 to 27 Dec 2026" items={[
        ['Requests to load the feed','12 requests','These times cover retrieving saved findings, separate from AI analysis.'],
        ['With recorded access timings','23.76 to 24.54 sec','4 requests included a separate timing for permission checks. The range covers the full backend read.'],
        ['Without separate access timings','1.19 to 3.67 ms','8 requests lacked that detail. The data cannot establish why these requests were faster.'],
      ]} />
      <section className="section card"><h2 className="section-title">Locating the failure in a request</h2><ol className="value-journey"><li><strong>Identify</strong><span>Capture the request, job or finding identifier and the user visible symptom.</span></li><li><strong>Locate</strong><span>Determine whether admission, queue processing, permission checking or answer generation stopped.</span></li><li><strong>Inspect</strong><span>Read the relevant status and bounded logs. Treat a generic timeout as a symptom, not a root cause.</span></li><li><strong>Verify</strong><span>Use the approved recovery procedure and confirm the user operation separately. Preserve failed work for investigation.</span></li></ol></section>

      <div className="section callout info"><strong>For AI interpretation of logs:</strong> The dedicated <a href={hrefFor('/log-intelligence')}>AI log troubleshooting page</a> explains correlation, computed metrics, generated diagnosis and follow ups. This page covers the operating evidence and service checks that support those investigations.</div>

      <ProductStoryPanel title="Log collection and AI diagnosis serve different tasks" asideLabel="Illustrative structured log fields" aside={<><span className="doc-eyebrow">Synthetic log example</span><h3>Illustrative Structured Log Shape</h3><dl className="product-log-fields"><div><dt>request_id</dt><dd>demo-request-001</dd></div><div><dt>service</dt><dd>query</dd></div><div><dt>route</dt><dd>/v1/query</dd></div><div><dt>status</dt><dd>200</dd></div><div><dt>duration_ms</dt><dd>illustrative</dd></div></dl><p className="product-aside-note">Synthetic fields only. Tokens, authorization headers, source bodies, connection strings and private errors are excluded.</p></>}><p>Log browsing lets an authorized operator inspect recorded events. AI diagnosis analyzes bounded log evidence and returns observations that still need verification. Neither proves a root cause.</p><p>CloudWatch receives process output. EFS holds rotating JSON logs with a separate reader using read only access. DynamoDB stores job status, telemetry, optional vision policy and configured audit events.</p><p>Required governance records are distinct from operational telemetry recorded on a best effort basis.</p><a className="doc-text-link" href={hrefFor('/flows?flow=F12')}>Trace AI log diagnosis →</a></ProductStoryPanel>

      <h2 className="section-title">Troubleshooting by symptom</h2>
      <section className="section table-wrap">
        <table>
          <thead><tr><th>Symptom</th><th>Evidence to Inspect</th><th>Safe Interpretation / Response</th></tr></thead>
          <tbody>
            {TROUBLESHOOTING.map(([sym, ev, resp]) => (
              <tr key={sym}><td><strong>{sym}</strong></td><td>{ev}</td><td>{resp}</td></tr>
            ))}
          </tbody>
        </table>
      </section>

      <div className="callout info">
        <strong>Not claimed as deployed:</strong> OpenTelemetry, Prometheus, Grafana, distributed spans, alert rules, and
        SLO dashboards are not claimed merely because structured logs or trace IDs exist.
      </div>
    </div>
  );
}

export function DeploymentPage() {
  const ports = [
    ['UI Workspace', '5173', '8080 (nginx, ALB target)'],
    ['Query Runtime', '8090', '8090 (loopback)'],
    ['Access Control', '8091', '8091 (loopback)'],
    ['Agent / Feed', '8092', '8092 (loopback)'],
    ['Evaluation', '8093', '8093 (loopback)'],
    ['Ingestion', '8080', 'API :8081 + consumer + scheduler + relay'],
  ];
  const containers = [
    { name: 'UI (nginx)', port: ':8080 · ALB', color: '#4263d7' },
    { name: 'Query Runtime', port: ':8090', color: '#0d9488' },
    { name: 'Access Control', port: ':8091', color: '#7c3aed' },
    { name: 'Agent / Feed', port: ':8092', color: '#059669' },
    { name: 'Evaluation', port: ':8093', color: '#db2777' },
    { name: 'Ingestion API', port: ':8081', color: '#ea580c' },
    { name: 'Ingestion Consumer', port: 'SQS FIFO', color: '#ea580c' },
    { name: 'Scheduler', port: 'Configured cadence', color: '#d97706' },
    { name: 'Outbox Relay', port: 'SQS Std', color: '#ea580c' },
    { name: 'Log Reader', port: 'EFS RO', color: '#334155' },
  ];

  return (
    <div className="page-container">
      <Breadcrumbs items={[{ label: 'Deployment' }]} />
      <ProductPageHeader page="deployment">
        <div className="page-kicker">Deployment</div>
        <h1>Where Enterprise AI runs</h1>
        <p>Teams can run the application locally for development and testing. The recorded cloud setup used AWS Fargate, a service that runs applications in containers. Several parts of Enterprise AI shared one set of computing resources.</p>
      </ProductPageHeader>
      <Snapshot title="How the services were deployed" source="Recorded configuration" items={[
        ['Application design','6 services','Each has a distinct responsibility'],
        ['Fargate placement','1 shared task','The same network and permissions apply to the group'],
        ['Container count','10 containers','7 images shared 4 virtual CPUs, 16 GiB of memory and 40 GiB of temporary storage'],
      ]} />

      <section className="section callout warn"><strong>Operating constraints:</strong> A single task groups containers under shared network and access settings (IAM). A failure could affect several services at once. Test recovery, service isolation and performance under realistic demand before rollout. <a href={hrefFor('/roadmap')}>Review the remaining work →</a></section>
      <section className="section card"><h2 className="section-title">What needs to be running?</h2><div className="grid-2"><article><h3>Source integration</h3><p>Verify source configuration, account mapping, and record and field permissions for representative users. <a href={hrefFor('/services/access-control')}>Inspect Access Control →</a></p></article><article><h3>Service operation</h3><p>APIs, consumers, scheduling, the event relay and failed work need defined operating responsibilities. A healthy API does not prove processing is complete. <a href={hrefFor('/observability')}>Review operations →</a></p></article><article><h3>Deployment acceptance</h3><p>Qualify capacity, recovery, security and isolation requirements against the recorded layout below. Shared task ownership is not independent service IAM isolation.</p></article><article><h3>Quality and business value</h3><p>Use representative cases, documented review criteria and outcome measures to evaluate operational behavior. <a href={hrefFor('/value')}>Review operational measures →</a></p></article></div></section>
      <section className="section">
        <div className="fargate-box" aria-label="Single Fargate task with 10 containers">
          <div className="fargate-head">
            <div>
              <strong style={{ fontSize: 14.5 }}>ECS Fargate Task · 4 vCPU · 16 GiB RAM</strong>
              <div style={{ fontSize: 12, color: '#64748b' }}>CloudFront HTTPS → ALB → UI nginx :8080 · Loopback internal networking · Shared task IAM</div>
            </div>
            <span className="chip">10 Containers · 7 Images</span>
          </div>
          <div className="container-grid">
            {containers.map((c) => (
              <div className="container-tile" key={c.name} style={{ borderLeftColor: c.color }}>
                <strong>{c.name}</strong>
                <span>{c.port}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section table-wrap">
        <table>
          <thead><tr><th>Service</th><th>Local Port</th><th>Recorded Fargate Role</th></tr></thead>
          <tbody>
            {ports.map(([name, local, cloud]) => (
              <tr key={name}><td><strong>{name}</strong></td><td><code>:{local}</code></td><td>{cloud}</td></tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="section card"><h2 className="section-title">How much traffic can the system handle?</h2><p>Capacity can be changed through configuration and deployment work, but the recorded evidence does not establish a supported user count, request rate or growth curve. More traffic can increase latency or queue age before a process or database limit is reached. Additional workers or separate service tasks are options to evaluate, not automatic responses to rising volume.</p><div className="table-wrap"><table><thead><tr><th>When demand changes</th><th>What to measure</th><th>What to test</th></tr></thead><tbody><tr><td>More concurrent users</td><td>Authorized response latency, access check load, database pool usage and CPU or memory pressure.</td><td>Identify the bottleneck before changing request concurrency, task resources or service placement.</td></tr><tr><td>More source changes</td><td>Queue age, worker throughput, retry rates, source API limits and pending investigation work.</td><td>Test worker concurrency, lease contention, duplicate handling and recovery under representative load.</td></tr><tr><td>Different service placement</td><td>Network latency, database limits, provider quotas, operating cost and failure behavior.</td><td>Configure and test any new task, IAM boundary, routing or autoscaling policy. Verify access controls and recovery after the change.</td></tr></tbody></table></div><p className="doc-reference-note">No elastic scaling, high availability, response time or cost target is promised by this layout. <a href={hrefFor('/roadmap')}>Review candidate engineering work and acceptance conditions →</a></p></section>

      <section className="section grid-2">
        <div className="card">
          <h2 style={{ fontSize: 16 }}>Edge &amp; Storage Wiring</h2>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.2, color: '#334155', display: 'flex', flexDirection: 'column', gap: 6 }}>
            <li>CloudFront HTTPS → ALB (prefix-list restricted) → UI nginx :8080.</li>
            <li>Backend ports are not separate public ALB targets; co-located containers talk over loopback.</li>
            <li>EFS mounts: <code>/mnt/efs/logs</code> (read-only in log reader) and <code>/mnt/efs/artifacts</code>.</li>
            <li>Secrets injected from five named Secrets Manager records; none baked into images.</li>
          </ul>
        </div>
        <div className="card">
          <h2 style={{ fontSize: 16 }}>Recorded build and release procedure</h2>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.2, color: '#334155', display: 'flex', flexDirection: 'column', gap: 6 }}>
            <li>The recorded approved build bypassed CodeArtifact; CodeBuild resolved hashes and built offline.</li>
            <li>The recorded approved platform exception was: <code>torch 2.15.0+cpu</code>; GPU deps rejected.</li>
            <li>UI uses unchanged <code>package-lock.json</code> via <code>npm ci</code>.</li>
            <li>The recorded release used immutable ECR digests and an operator identity without broad CodeBuild rights.</li>
          </ul>
        </div>
      </section>
    </div>
  );
}

export function ValidationPage() {
  return (
    <div className="page-container">
      <ProductPageHeader page="validation">
        <div className="page-kicker">Evidence &amp; Limitations</div>
        <h1>Validation results</h1>
        <p>Local tests checked how the software handles requests, permissions and failures. To decide whether the product helps your team, also review real examples for accuracy, time spent and corrections.</p>
      </ProductPageHeader>

      <ValidationSummary />
      <details className="section insight"><summary>Evidence status definitions</summary><StatusLegend /></details>
      <section className="section"><h2 className="section-title">What still needs verification?</h2>
        <p>Three questions remain open. Can users reliably open the cloud feed? Can an authorized operator complete a live evaluation? Can the model provider count the full request size directly? Expand any record for the test details.</p></section>
      <section className="section grid-2">
        {[...EVIDENCE_RECORDS].sort((a,b) => Number(b.status === 'gated') - Number(a.status === 'gated')).map((ev) => (
          <article className={`card doc-evidence-card ${ev.status === 'gated' ? 'is-gated' : ''}`} key={ev.id}>
            <div className="doc-evidence-top"><h2>{ev.title}</h2><StatusBadge status={ev.status} /></div>
            <div className="doc-evidence-scope">{ev.scope}</div>
            <div className="doc-evidence-limit"><strong>What this does not establish:</strong> {ev.limitation}</div>
            <details className="doc-evidence-details"><summary>What was checked, where and when</summary><p>{ev.summary}</p><dl><dt>Environment</dt><dd>{ev.environment}</dd><dt>Private source report</dt><dd>{ev.sourceReport}</dd><dt>Date or revision</dt><dd>{ev.dateOrRevision}</dd></dl></details>
          </article>
        ))}
      </section>

      <ProductStoryPanel title="Decide what evidence you still need" asideLabel="Operational evidence references" aside={<div className="product-action-stack"><a href={hrefFor('/value')}><strong>Business measures</strong><span>Define representative tasks and outcome measures.</span></a><a href={hrefFor('/deployment')}><strong>Deployment qualification</strong><span>Assess workload, isolation and recovery requirements.</span></a><a href={hrefFor('/roadmap')}><strong>Open acceptance work</strong><span>Review the conditions that remain unresolved.</span></a></div>}><p>Compare the recorded scope with your intended use. A result is relevant only when its environment, checks and limitations match the question you need answered.</p><p>Use the related references to turn remaining evidence gaps into explicit acceptance decisions and named responsibilities.</p></ProductStoryPanel>
    </div>
  );
}

export function RoadmapPage() {
  const columns = [
    {
      title: 'Verified locally',
      status: 'verified' as const,
      items: [
        'Six logical services with typed FastAPI/Pydantic contracts and React workspace.',
        'Field-level central ACL checks with fresh release fencing in Query and Agent.',
        'Saved changes reach Agent through a separate queue. Agent checks the source version before publishing.',
        'Local readiness snapshot across all six apps and local intelligence recovery.',
      ],
    },
    {
      title: 'Open checks',
      status: 'gated' as const,
      items: [
        'Find out why checking permissions took too long when opening the cloud feed.',
        'Have an authorized operator sign in and run a small evaluation against the live Query service.',
        'Qualify broader model/framework suites and connector integrations beyond Jira/ServiceNow.',
        'Verify how to count tokens for GPT-OSS while keeping the existing request limit.',
      ],
    },
    {
      title: 'Candidate engineering work',
      status: 'proposed' as const,
      items: [
        'Evaluate separate service tasks and dedicated IAM boundaries where workload and isolation requirements justify them.',
        'Evaluate independent worker capacity, availability options and recovery procedures under representative load.',
        'Explicit SLOs, alert ownership, queue-age dashboards, and distributed tracing.',
        'Load testing, capacity evidence, backup restoration drills, and security review.',
      ],
    },
  ];

  return (
    <div className="page-container">
      <ProductPageHeader page="roadmap">
        <div className="page-kicker">What Comes Next</div>
        <h1>Roadmap</h1>
        <p>Jira and ServiceNow are the two sources in the recorded setup. The next decisions concern which additional sources to connect and what checks they need before teams can rely on them.</p>
      </ProductPageHeader>
      <Snapshot title="Which sources can support an investigation?" source="Source status · No delivery dates assigned" items={[
        ['Configured','Jira and ServiceNow','Only approved records and fields can contribute evidence.'],
        ['Awaiting acceptance','Confluence and files','SharePoint, document extraction and access checks still need validation.'],
        ['Proposed','Email threads','Requires an approved mailbox scope and a new integration.'],
      ]} />
      <div className="grid-3">
        {columns.map((col, index) => (
          <div className="card doc-roadmap-card" key={col.title}><div className="doc-eyebrow">0{index + 1}</div>
            <div style={{ marginBottom: 10 }}><StatusBadge status={col.status} /></div>
            <h2 style={{ fontSize: 16, marginBottom: 10 }}>{col.title}</h2>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.2, color: '#334155', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {col.items.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
        ))}
      </div>
      <section className="section" aria-labelledby="future-sources-title">
        <h2 id="future-sources-title" className="section-title">Future scope: investigate across knowledge sources</h2>
        <p className="value-copy">An investigation could use a ticket as its starting point, retrieve relevant information from approved sources and assemble a cited explanation. Broader source support is a direction to evaluate, not a claim that these sources already participate in automatic investigations.</p>
        <div className="grid-3">
          <article className="card"><span className="chip">Requires testing</span><h3>Confluence knowledge</h3><p>Use approved runbooks, troubleshooting pages and past decisions to add context to an issue.</p><p>Before enabling: validate the connector, page restrictions, identity mapping, updates and deletions. Confirm that cited page versions remain available to the reader.</p></article>
          <article className="card"><span className="chip">Requires testing</span><h3>SharePoint and documents</h3><p>Bring permitted operating procedures, design documents and supported file content into evidence retrieval.</p><p>Before enabling: qualify extraction quality, supported formats, scanned document recognition where applicable, file permissions and version changes. Unsupported content must remain visible as a coverage gap.</p></article>
          <article className="card"><span className="chip">Proposed extension</span><h3>Relevant email threads</h3><p>Consider approved messages and attachments that explain a change, a failure or a previous investigation.</p><p>Requires a source integration and explicit mailbox scope, reader authorization, retention and deletion handling. Match threads to issues using validated references; access to one message must not grant access to an entire thread.</p></article>
        </div>
      </section>
      <section className="section card"><h2 className="section-title">What automatic investigation would require</h2><ol className="value-journey"><li><strong>Define approved scope</strong><span>Choose the sources, records, mailboxes and attachments that may be read. Preserve each source's access restrictions.</span></li><li><strong>Retrieve relevant evidence</strong><span>Link material to the issue using reliable references and bounded retrieval. Treat document and email instructions as untrusted source content.</span></li><li><strong>Analyze with traceable support</strong><span>Keep source references, versions and uncertainty with each finding. Limit processing cost and make missing or conflicting evidence visible.</span></li><li><strong>Release and review</strong><span>Recheck current reader permissions and source freshness before showing evidence. Human review determines the next operational action.</span></li></ol><p className="value-copy">A connector alone does not enable proactive investigation. Each source also needs eligibility rules, change detection, event handling, access enforcement and end to end acceptance checks. Automatic evidence gathering and analysis would not authorize email replies, source updates or remediation.</p><a href={hrefFor('/value')}>Explore the effort scenario and outcome measures →</a></section>
    </div>
  );
}

export function GlossaryPage({ initialSearch = '' }: { initialSearch?: string }) {
  const [filter, setFilter] = useState(initialSearch);
  const terms = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return GLOSSARY_TERMS;
    return GLOSSARY_TERMS.filter(
      (t) =>
        t.term.toLowerCase().includes(q) ||
        t.definition.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
    );
  }, [filter]);

  return (
    <div className="page-container">
      <ProductPageHeader page="glossary">
        <div className="page-kicker">Definitions</div>
        <h1>Glossary</h1>
        <p>Search for an unfamiliar word or abbreviation. Each entry starts with a short definition and then explains how Enterprise AI uses the term.</p>
      </ProductPageHeader>

      <div style={{ marginBottom: 16 }}>
        <input
          type="search"
          placeholder="Filter glossary terms..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          aria-label="Filter glossary terms"
          style={{
            width: '100%',
            maxWidth: 380,
            padding: '8px 12px',
            borderRadius: 8,
            border: '1px solid #cbd5e1',
            fontSize: 13.5,
            background: '#fff',
          }}
        />
      </div>

      <div role="status" style={{ marginBottom: 12, fontSize: 13, color: 'var(--ink-muted)' }}>{terms.length} matching terms</div>
      {terms.length === 0 && <div className="empty-state">No matching terms. Try a broader search.</div>}
      <div className="grid-2">
        {terms.map((t) => (
          <div className="card doc-glossary-card" key={t.term}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: 15.5 }}>{t.term}</h2>
              <span className="chip">{t.category}</span>
            </div>
            <p className="doc-term-meaning">{t.short}</p><p>{t.definition}</p>
            {t.relatedRoute && (
              <div style={{ marginTop: 8 }}>
                <a href={hrefFor(t.relatedRoute)} style={{ fontSize: 12.2, fontWeight: 700 }}>
                  Related section →
                </a>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
