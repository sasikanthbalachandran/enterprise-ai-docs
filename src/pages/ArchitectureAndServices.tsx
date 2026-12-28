import { useState } from 'react';
import { Download } from 'lucide-react';
import { ArchitectureCanvas } from '../components/ArchitectureCanvas';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ProgressiveArchitecture } from '../components/ProgressiveArchitecture';
import { SequenceDiagram } from '../components/SequenceDiagram';
import { StatusBadge } from '../components/StatusBadge';
import { FLOW_BY_ID } from '../data/flows';
import { SERVICES, SERVICE_BY_ID } from '../data/services';
import { hrefFor } from '../router';

const LAYERS = [
  { layer: 'Experience', components: 'React workspace, chat, Explorer, Analytics, Intelligence Feed, operations/workflows', responsibility: 'User intent, session interaction, and readable results' },
  { layer: 'Application', components: 'Query, ACL, Ingestion, Agent, Evaluation APIs/workers', responsibility: 'Composition, trusted contracts, ownership, and lifecycle' },
  { layer: 'Framework', components: 'Identity, authorization, connectors, ingestion, corpus, context, models, graph/review, observability', responsibility: 'Reusable bounded capabilities behind typed interfaces' },
  { layer: 'Data & execution', components: 'PostgreSQL/pgvector, SQS, DynamoDB, EFS, Bedrock, source APIs', responsibility: 'Persistence, transport, model execution, and source verification' },
  { layer: 'Platform', components: 'CloudFront, ALB, Fargate, ECR, CodeBuild, Secrets Manager, IAM, CloudWatch', responsibility: 'Delivery, runtime, build provenance, and operational access' },
];

const DATA_OWNERSHIP = [
  ['Authoritative business records & permissions', 'Source systems; indexing does not transfer authority'],
  ['Indexed text, chunks, vectors & version bindings', 'Ingestion writes; Query uses read-only corpus access'],
  ['Conversations & context leases', 'Backend-owned user/tenant state with independent ownership and reauthorization'],
  ['Investigation findings & lifecycle', 'Agent; fenced to the issue/revision and current contributing evidence'],
  ['Outbox publication state', 'Ingestion/relay; no source bodies or bearer tokens in events'],
  ['Read markers & notification state', 'Protected backend application state; not proof a user may read evidence'],
  ['Evaluation reports', 'Evaluation tenant-scoped store; sanitized observations'],
  ['Logs & artifacts', 'Separate platform stores and scoped operational access'],
];

export function ArchitecturePage() {
  const baseUrl = import.meta.env.BASE_URL;
  const [view, setView] = useState<'progressive' | 'detailed'>('detailed');
  return (
    <div className="page-container wide">
      <div className="page-header">
        <div className="page-kicker">System Map</div>
        <h1>System Architecture</h1>
        <p>
          Start with a walkthrough to see execution order. The reference map below shows component dependencies: select one component to inspect its numbered connections. Data Flow collapses cloud routing; Deployment retains the recorded cloud route.
        </p>
        <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`chip btn-chip ${view === 'progressive' ? 'active' : ''}`}
            onClick={() => setView('progressive')}
          >
            Step-by-Step Reveal (Demo)
          </button>
          <button
            type="button"
            className={`chip btn-chip ${view === 'detailed' ? 'active' : ''}`}
            onClick={() => setView('detailed')}
          >
            Detailed System Map (Engineers)
          </button>
        </div>
      </div>

      <section className="architecture-journeys" aria-label="Architecture walkthroughs">
        <a href={hrefFor('/flows?flow=F03')}><span>01</span><strong>Get a governed answer</strong><p>Follow the question, field authorization, evidence retrieval and response.</p><small>Open F03 →</small></a>
        <a href={hrefFor('/flows?flow=F02')}><span>02</span><strong>Index source changes</strong><p>Follow the trigger, ingestion queue, source read, commit and acknowledgement.</p><small>Open F02 →</small></a>
        <a href={hrefFor('/flows?flow=F05')}><span>03</span><strong>Investigate a change</strong><p>Follow the outbox relay, investigation, saved finding and authorized feed read.</p><small>Open F05 →</small></a>
      </section>

      <section className="section">
        {view === 'progressive' ? (
          <ProgressiveArchitecture />
        ) : (
          <ArchitectureCanvas initialLens="logical" />
        )}
      </section>

      <section className="section card"><h2 className="section-title">Read the paths precisely</h2><div className="grid-2">
        <div><strong>Question / answer</strong><p className="value-copy">Browser → UI → Query. Query calls ACL, reads permitted corpus evidence, and optionally calls the model gateway. Authorization is rechecked before the answer returns along the same UI connection. <a href={hrefFor('/flows?flow=F03')}>Trace F03 →</a></p></div>
        <div><strong>Ingestion / investigation</strong><p className="value-copy">API or separate scheduler → FIFO → consumer → corpus/outbox. Relay reads the outbox → standard SQS → Agent. Agent calls ACL/model, commits fenced findings, then UI polls Agent with the reader identity. <a href={hrefFor('/flows?flow=F05')}>Trace F05 →</a></p></div>
      </div><p className="value-boundary">The map groups runtime roles and shared stores; it is not every HTTP call, SQL transaction, or deployment resource. PostgreSQL is backend-only. A model call does not grant source write authority.</p></section>
      <section className="section card">
        <h2 style={{ fontSize: 17, marginBottom: 10 }}>Logical Layers</h2>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Layer</th><th>Components</th><th>Responsibility</th></tr></thead>
            <tbody>
              {LAYERS.map((l) => (
                <tr key={l.layer}><td><strong>{l.layer}</strong></td><td>{l.components}</td><td>{l.responsibility}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section grid-2">
        <div className="card">
          <h2 style={{ fontSize: 17, marginBottom: 10 }}>Data Ownership Map</h2>
          <div className="table-wrap">
            <table>
              <thead><tr><th>State</th><th>Owner &amp; Rule</th></tr></thead>
              <tbody>
                {DATA_OWNERSHIP.map(([state, rule]) => (
                  <tr key={state}><td><strong>{state}</strong></td><td>{rule}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <h2 style={{ fontSize: 17, marginBottom: 8 }}>Static SVG references (not interactive)</h2>
          <p style={{ fontSize: 13, color: '#475569', marginTop: 0 }}>
            These downloaded diagrams are static and their shapes are not clickable. They are historical references; the interactive map above contains the reviewed connection corrections.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            <a className="btn btn-secondary btn-sm" href={`${baseUrl}architecture/07-enterprise-ai-end-to-end.svg`} download>
              <Download size={13} /> 07 · End-to-End Architecture SVG
            </a>
            {SERVICES.map((s) => (
              <a key={s.id} className="btn btn-secondary btn-sm" href={`${baseUrl}${s.svgAsset}`} download>
                <Download size={13} /> {s.order} · {s.shortName} SVG
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export function ServicesIndexPage() {
  return (
    <div className="page-container">
      <div className="page-header">
        <div className="page-kicker">Six Application Services</div>
        <h1>Service Index</h1>
        <p>
          Each service page answers what enters, what it owns, what it calls, what it stores, what it returns, what it
          refuses, how it fails, and how an operator knows.
        </p>
      </div>

      <div className="grid-2 section">
        {SERVICES.map((s) => (
          <a key={s.id} href={hrefFor(`/services/${s.id}`)} className="service-card" style={{ borderTopColor: s.color }}>
            <div className="service-card-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <span className="service-badge" style={{ background: s.color }}>{s.order}</span>
                <strong style={{ fontSize: 15.5 }}>{s.name}</strong>
              </div>
              <StatusBadge status={s.status} />
            </div>
            <p style={{ margin: 0, fontSize: 13, color: '#475569' }}>{s.summary}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 'auto' }}>
              <span className="chip">Local :{s.localPort}</span>
              <span className="chip">{s.relatedFlows.length} related flows</span>
            </div>
          </a>
        ))}
      </div>

      <div className="callout info">
        <strong>Six services ≠ six containers:</strong> The recorded simple Fargate deployment runs <strong>10 containers / 7 images</strong> because
        Ingestion splits into four runtime roles (<code>serve</code>, <code>consume</code>, <code>schedule</code>, <code>relay-intelligence</code>)
        and the log reader is a separate read-only container.
      </div>
    </div>
  );
}

export function ServiceDetailPage({ serviceId }: { serviceId: string }) {
  const service = SERVICE_BY_ID[serviceId];
  const baseUrl = import.meta.env.BASE_URL;

  if (!service) {
    return (
      <div className="page-container">
        <div className="callout warn">
          Service not found. <a href={hrefFor('/services')}>Return to Services Index</a>.
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <Breadcrumbs items={[{ label: 'Services', path: '/services' }, { label: service.shortName }]} />
      <div className="page-header" style={{ borderBottomColor: service.borderColor }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <span className="service-badge" style={{ background: service.color, width: 32, height: 32 }}>{service.order}</span>
          <span className="page-kicker" style={{ color: service.color, margin: 0 }}>Service Reference</span>
          <StatusBadge status={service.status} />
        </div>
        <h1>{service.name}</h1>
        <p>{service.summary}</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
          <span className="chip">Local port: <code>:{service.localPort}</code></span>
          <span className="chip">Cloud role: {service.cloudRole}</span>
          <a className="btn btn-secondary btn-sm" href={`${baseUrl}${service.svgAsset}`} download>
            <Download size={13} /> Download static SVG blueprint
          </a>
        </div>
      </div>

      <section className="section card">
        <h2 style={{ fontSize: 16.5, marginBottom: 10 }}>Core Ownership Contract</h2>
        <div className="table-wrap">
          <table>
            <tbody>
              <tr><th style={{ width: 170 }}>What enters</th><td>{service.enters}</td></tr>
              <tr><th>What it owns</th><td>{service.owns}</td></tr>
              <tr><th>What it calls</th><td>{service.calls.join(' · ')}</td></tr>
              <tr><th>What it stores</th><td>{service.stores}</td></tr>
              <tr><th>What it returns</th><td>{service.returns}</td></tr>
              <tr><th>What it refuses</th><td>{service.refuses}</td></tr>
              <tr><th>How it fails</th><td>{service.howItFails}</td></tr>
              <tr><th>How an operator knows</th><td>{service.operatorSignals}</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="section grid-2">
        <div className="card">
          <h2 style={{ fontSize: 16.5, marginBottom: 8 }}>API &amp; Entry Contracts</h2>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.2, color: '#334155', display: 'flex', flexDirection: 'column', gap: 6 }}>
            {service.apis.map((a) => <li key={a}>{a}</li>)}
          </ul>
        </div>
        <div className="card">
          <h2 style={{ fontSize: 16.5, marginBottom: 8 }}>Security, Limits &amp; Failure Behavior</h2>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.2, color: '#334155', display: 'flex', flexDirection: 'column', gap: 6 }}>
            {service.securityAndLimits.map((a) => <li key={a}>{a}</li>)}
          </ul>
        </div>
      </section>

      <section className="section card">
        <h2 style={{ fontSize: 16.5, marginBottom: 10 }}>Execution Sequence</h2>
        <p className="value-copy">Representative operations for this service. Separate requests and conditional branches are not mandatory steps in every call. A self loop means processing within the same component.</p>
        <SequenceDiagram
          key={service.id}
          steps={service.trace.map((t) => ({ from: t.from, to: t.to, label: t.label, isInternal: t.from === t.to }))}
          accentColor={service.color}
          title={`${service.name} sequence diagram`}
        />

        <details className="tech-drawer">
          <summary>Ordered step table ({service.trace.length})</summary>
          <div className="table-wrap">
            <table>
              <thead><tr><th style={{ width: 42 }}>#</th><th style={{ width: 230 }}>Transition</th><th>Action</th></tr></thead>
              <tbody>
                {service.trace.map((t, i) => (
                  <tr key={`${t.from}-${t.to}-${i}`}>
                    <td><strong>{i + 1}</strong></td>
                    <td><code>{t.from}</code> → <code>{t.to}</code></td>
                    <td>{t.label}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>

        <details className="tech-drawer">
          <summary>Implementation components &amp; module references ({service.components.length})</summary>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Component</th><th>Reference</th><th>Category</th></tr></thead>
              <tbody>
                {service.components.map((c) => (
                  <tr key={c.name}><td><strong>{c.name}</strong></td><td><code>{c.ref}</code></td><td><span className="chip">{c.category}</span></td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>

        <details className="tech-drawer">
          <summary>Data ownership &amp; output contract details</summary>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: '#334155', display: 'flex', flexDirection: 'column', gap: 6 }}>
            {service.dataContracts.map((d) => <li key={d}>{d}</li>)}
          </ul>
        </details>
      </section>

      <section className="section grid-2">
        <div className="card">
          <h2 style={{ fontSize: 16, marginBottom: 8 }}>Related Flows</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
            {service.relatedFlows.map((fid) => {
              const f = FLOW_BY_ID[fid];
              return (
                <a key={fid} className="btn btn-secondary btn-sm" href={hrefFor(`/flows?flow=${fid}`)}>
                  {fid} · {f?.shortTitle}
                </a>
              );
            })}
          </div>
        </div>
        <div className="card">
          <h2 style={{ fontSize: 16, marginBottom: 8 }}>Upstream &amp; Downstream</h2>
          <div style={{ fontSize: 13, color: '#334155', display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div>
              <strong>Upstream:</strong>{' '}
              {service.upstream.map((u, i) => (
                <span key={u}>
                  {i > 0 ? ', ' : ''}
                  {SERVICE_BY_ID[u] ? <a href={hrefFor(`/services/${u}`)}>{SERVICE_BY_ID[u].shortName}</a> : u}
                </span>
              ))}
            </div>
            <div>
              <strong>Downstream:</strong>{' '}
              {service.downstream.map((d, i) => (
                <span key={d}>
                  {i > 0 ? ', ' : ''}
                  {SERVICE_BY_ID[d] ? <a href={hrefFor(`/services/${d}`)}>{SERVICE_BY_ID[d].shortName}</a> : d}
                </span>
              ))}
            </div>
            <div style={{ marginTop: 4 }}>
              <strong>Key tools:</strong>{' '}
              <a href={hrefFor('/technology')}>{service.tools.join(', ')}</a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
