import { useMemo, useState } from 'react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { StatusBadge } from '../components/StatusBadge';
import { EVIDENCE_RECORDS, OPEN_LIMITATIONS } from '../data/evidence';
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
      <div className="page-header">
        <div className="page-kicker">Architecture Decisions</div>
        <h1>Technology Register</h1>
        <p>
          Tool role, rationale, trade-offs, and alternative context. Entries marked “design interpretation” explain how
          an implemented tool fits the architecture. It does not claim a completed benchmark study.
        </p>
      </div>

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
              <th>Trade-off / alternative context</th>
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
        Amazon Bedrock with a <strong>20,000-token</strong> whole-request ceiling and <strong>6,000-token</strong> output
        reservation. Native <code>CountTokens</code> is unsupported for this target; conservative wire estimates remain enforced.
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
  ['Secrets', 'Server-side secret injection and scoped credentials', 'No secrets in images, Markdown, examples or frontend bundles'],
  ['Operational access', 'Existing identity/ops auth and log-reader isolation', 'Hiding a UI tab is not access control'],
  ['Human actions', 'Separate goal/sandbox approval contracts', 'Model suggestions are not permission to write source records'],
];

export function SecurityPage() {
  const gates = [
    { num: 'Gate 01', title: 'Identity', desc: 'ZITADEL PKCE + bearer check', color: '#d97706' },
    { num: 'Gate 02', title: 'Tenant Scope', desc: 'Verified tenant & principal', color: '#4263d7' },
    { num: 'Gate 03', title: 'Field ACL', desc: 'Central + native source check', color: '#7c3aed' },
    { num: 'Gate 04', title: 'Model Gateway', desc: '20k ceiling & egress policy', color: '#0d9488' },
    { num: 'Gate 05', title: 'Release Fence', desc: 'Fresh revision & ACL recheck', color: '#059669' },
  ];
  return (
    <div className="page-container">
      <Breadcrumbs items={[{ label: 'Security' }]} />
      <div className="page-header">
        <div className="page-kicker">Trust Model</div>
        <h1>Security &amp; Authorization Boundaries</h1>
        <p>
          Identity → current scoped authorization → permitted evidence → controlled model egress → reviewed release.
          A successful login is only the first boundary.
        </p>
      </div>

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

      <section className="section table-wrap">
        <table>
          <thead><tr><th>Control</th><th>Implementation Boundary</th><th>Key Guarantee</th></tr></thead>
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
      <div className="page-header">
        <div className="page-kicker">Operations &amp; Reliability</div>
        <h1>Observability &amp; Troubleshooting</h1>
        <p>
          Structured request/lifecycle logs flow to CloudWatch Logs (stdout/stderr) and EFS rotating JSON logs (read-only
          log reader). DynamoDB holds ingestion job status, telemetry and optional shared vision policy, plus ingestion and configured Query audit/security events. Required governance records remain distinct from best-effort operational telemetry.
        </p>
      </div>

      <section className="section card">
        <h2 style={{ fontSize: 16.5, marginBottom: 8 }}>Illustrative Structured Log Shape</h2>
        <code style={{ display: 'block', padding: '10px 12px', borderRadius: 8, fontSize: 12.5 }}>
          request_id=demo-request-001 &nbsp; service=query &nbsp; route=/v1/query &nbsp; status=200 &nbsp; duration_ms=illustrative
        </code>
        <p style={{ fontSize: 12.5, color: '#64748b', margin: '8px 0 0' }}>
          Synthetic example only. Tokens, authorization headers, source bodies, DSNs, and raw private error bodies are redacted.
        </p>
      </section>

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
      <div className="page-header">
        <div className="page-kicker">Runtime Topology</div>
        <h1>Local vs. Fargate Deployment</h1>
        <p>
          Local development runs in service-local Windows virtual environments. The historical AWS topology records ten
          containers (seven images) inside one Linux x86-64 Fargate task (4 vCPU, 16 GiB RAM, 40 GiB ephemeral).
        </p>
      </div>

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
          <h2 style={{ fontSize: 16 }}>Build &amp; Release Provenance</h2>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.2, color: '#334155', display: 'flex', flexDirection: 'column', gap: 6 }}>
            <li>Approved build bypasses CodeArtifact; CodeBuild resolves hashes and builds offline.</li>
            <li>Only approved platform exception: <code>torch 2.15.0+cpu</code>; GPU deps rejected.</li>
            <li>UI uses unchanged <code>package-lock.json</code> via <code>npm ci</code>.</li>
            <li>Immutable ECR digests deployed under operator identity, without broad CodeBuild rights.</li>
          </ul>
        </div>
      </section>
    </div>
  );
}

export function ValidationPage() {
  return (
    <div className="page-container">
      <div className="page-header">
        <div className="page-kicker">Evidence &amp; Limitations</div>
        <h1>Validation &amp; Scoped Evidence</h1>
        <p>
          Historical local results from repository reports. These are not new runtime checks or live cloud status.
        </p>
      </div>

      <section className="section grid-2">
        {EVIDENCE_RECORDS.map((ev) => (
          <div className="card" key={ev.id} style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <strong style={{ fontSize: 14.5 }}>{ev.title}</strong>
              <StatusBadge status={ev.status} />
            </div>
            <div style={{ fontSize: 13, color: '#0f172a' }}>{ev.scope}</div>
            <p style={{ margin: 0, fontSize: 12.6, color: '#475569' }}>{ev.summary}</p>
            <div style={{ fontSize: 11.8, color: '#64748b', marginTop: 'auto', paddingTop: 4 }}>
              <div><strong>Environment:</strong> {ev.environment}</div>
              <div><strong>Provenance:</strong> {ev.sourceReport} ({ev.dateOrRevision})</div>
              <div><strong>Limitation:</strong> {ev.limitation}</div>
            </div>
          </div>
        ))}
      </section>

      <section className="section card">
        <h2 style={{ fontSize: 17, marginBottom: 8 }}>Open Limitations to Disclose</h2>
        <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.2, color: '#334155', display: 'flex', flexDirection: 'column', gap: 7 }}>
          {OPEN_LIMITATIONS.map((lim) => <li key={lim}>{lim}</li>)}
        </ul>
      </section>
    </div>
  );
}

export function RoadmapPage() {
  const columns = [
    {
      title: 'Implemented & Verified (Scoped)',
      status: 'verified' as const,
      items: [
        'Six logical services with typed FastAPI/Pydantic contracts and React workspace.',
        'Field-level central ACL checks with fresh release fencing in Query and Agent.',
        'Transactional outbox -> separate intelligence SQS -> fenced Agent findings.',
        'Local readiness snapshot across all six apps and local intelligence recovery.',
      ],
    },
    {
      title: 'Gated / Open Acceptance',
      status: 'gated' as const,
      items: [
        'Diagnose and fix the reported Fargate feed access-check timeout.',
        'Complete a real signed-in operator live Query evaluation canary run.',
        'Qualify broader model/framework suites and connector integrations beyond Jira/ServiceNow.',
        'Address GPT-OSS native CountTokens gap without relaxing whole-wire budgets.',
      ],
    },
    {
      title: 'Proposed Production Hardening',
      status: 'proposed' as const,
      items: [
        'Per-service Fargate tasks and dedicated IAM isolation.',
        'Independently scaled workers, multi-task HA, and tested disaster recovery.',
        'Explicit SLOs, alert ownership, queue-age dashboards, and distributed tracing.',
        'Load testing, capacity evidence, backup restoration drills, and security review.',
      ],
    },
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="page-kicker">What Comes Next</div>
        <h1>Roadmap</h1>
        <p>Separating implemented baselines, open acceptance gates, and proposed future hardening.</p>
      </div>
      <div className="grid-3">
        {columns.map((col) => (
          <div className="card" key={col.title}>
            <div style={{ marginBottom: 10 }}><StatusBadge status={col.status} /></div>
            <h2 style={{ fontSize: 16, marginBottom: 10 }}>{col.title}</h2>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.2, color: '#334155', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {col.items.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
        ))}
      </div>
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
      <div className="page-header">
        <div className="page-kicker">Definitions</div>
        <h1>Glossary</h1>
        <p>Key architectural, security, reliability, and operational terms used throughout this documentation.</p>
      </div>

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
          <div className="card" key={t.term}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: 15.5 }}>{t.term}</h2>
              <span className="chip">{t.category}</span>
            </div>
            <p style={{ margin: '6px 0 0', fontSize: 13, color: '#334155' }}>{t.definition}</p>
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
