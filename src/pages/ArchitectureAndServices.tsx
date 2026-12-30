import { Snapshot } from '../components/Insights';
import { ProductStoryPanel } from '../components/ProductStoryPanel';
import { ProductPageHeader } from '../components/ProductPageHeader';
import { lazy, Suspense, useState } from 'react';
import { Download } from 'lucide-react';
import { ArchitectureCanvas } from '../components/ArchitectureCanvas';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ProgressiveArchitecture } from '../components/ProgressiveArchitecture';
import { SequenceDiagram } from '../components/SequenceDiagram';
import { StatusBadge } from '../components/StatusBadge';
import { SERVICE_PURPOSES, ServicePurpose } from '../components/ServicePurpose';
import { FLOW_BY_ID } from '../data/flows';
import { SERVICES, SERVICE_BY_ID } from '../data/services';
import { hrefFor } from '../router';

const ConnectionReference = lazy(() => import('../components/ConnectionReference').then(module => ({ default: module.ConnectionReference })));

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
  const [view, setView] = useState<'progressive' | 'detailed'>('progressive');
  return (
    <div className="page-container wide">
      <ProductPageHeader page="architecture">
        <div className="page-kicker">System Map</div>
        <h1>System Architecture</h1>
        <p>Enterprise AI connects the records your team already uses to a shared workspace. People can ask a question directly or review an investigation that started when a record changed.</p>
        <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`chip btn-chip ${view === 'progressive' ? 'active' : ''}`}
            onClick={() => setView('progressive')}
          >
            Reveal the layers
          </button>
          <button
            type="button"
            className={`chip btn-chip ${view === 'detailed' ? 'active' : ''}`}
            onClick={() => setView('detailed')}
          >
            Detailed reference map
          </button>
        </div>
      </ProductPageHeader>
      <Snapshot title="How work moves through the system" source={SERVICES.length + ' logical services'} items={[
        ['Interactive requests','UI and Query','Users ask questions and inspect permitted evidence.'],
        ['Background work','Ingestion and Agent','Source changes can trigger an investigation before a user asks.'],
        ['Checks','Access Control and Evaluation','Access Control checks permissions. Evaluation runs separate quality tests.'],
      ]} />

      <ProductStoryPanel title="Data access and service responsibilities" asideLabel="Answer and investigation workflows" aside={<><span className="doc-eyebrow">Request and investigation workflows</span><div className="product-route-card"><h3>User question</h3><div className="product-route"><span>UI</span><b aria-hidden="true">→</b><span>Query</span><b aria-hidden="true">→</b><span>Permitted evidence</span></div><p>The Query service can request a draft from the model gateway. It rechecks access before returning protected information.</p><a className="doc-text-link" href={hrefFor('/flows?flow=F03')}>Trace the answer path →</a></div><div className="product-route-card"><h3>Background investigation</h3><div className="product-route"><span>Source change</span><b aria-hidden="true">→</b><span>Ingestion</span><b aria-hidden="true">→</b><span>Agent and feed</span></div><p>The relay queues eligible updates for the Agent service. Readers see findings only if they still have access to the supporting records.</p><a className="doc-text-link" href={hrefFor('/flows?flow=F05')}>Trace the investigation path →</a></div><p className="product-aside-note">Each trace shows the individual steps, including data updates and final access checks.</p></>}>
        <p>Jira and ServiceNow control the original records and permissions. The Ingestion service creates a searchable copy. The Query service checks which records and fields the reader can access.</p><p>Only backend services connect to the PostgreSQL database. Query can read the searchable records but cannot edit them. Separate services manage conversations and findings. A suggested fix still needs human approval.</p><p>The map shows which services depend on each other. Data Flow hides cloud routing details. Deployment shows the recorded cloud configuration. It does not report live service health.</p><a className="doc-text-link" href={hrefFor('/deployment')}>Read deployment constraints →</a>
      </ProductStoryPanel>

      <section className="architecture-journeys" aria-label="Architecture walkthroughs">
        <a href={hrefFor('/flows?flow=F05')}><span>01</span><strong>Generate a proactive finding</strong><p>Follow an eligible change through the outbox, Agent analysis and authorized feed read.</p><small>Open F05 →</small></a>
        <a href={hrefFor('/flows?flow=F12')}><span>02</span><strong>Troubleshoot logs with AI</strong><p>Follow log access, correlated evidence, computed metrics and optional model diagnosis.</p><small>Open F12 →</small></a>
        <a href={hrefFor('/flows?flow=F03')}><span>03</span><strong>Get a cited answer</strong><p>Follow the question, field authorization, evidence retrieval and response.</p><small>Open F03 →</small></a>
        <a href={hrefFor('/flows?flow=F02')}><span>04</span><strong>Index source changes</strong><p>Follow ingestion admission, source read, commit and acknowledgement.</p><small>Open F02 →</small></a>
      </section>

      <section className="section">
        {view === 'progressive' ? (
          <ProgressiveArchitecture />
        ) : (
          <ArchitectureCanvas initialLens="logical" />
        )}
      </section>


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
            These static exports use the same reviewed nodes and connections as the interactive map. Their shapes are not clickable. Service exports focus on that service and its runtime roles; the full export includes every declared connection.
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
      <Suspense fallback={<p>Loading connection reference…</p>}><ConnectionReference /></Suspense>

    </div>
  );
}

export function ServicesIndexPage() {
  const [selectedId, setSelectedId] = useState(SERVICES[0].id);
  const service = SERVICES.find((s) => s.id === selectedId) || SERVICES[0];

  return (
    <div className="page-container">
      <ProductPageHeader page="services">
        <div className="page-kicker">Six Application Services</div>
        <h1>Services</h1>
        <p>Each service handles one part of the work. Start with what you need to do, then select the service to see its connections, access rules and failure handling.</p>
      </ProductPageHeader>
      <ProductStoryPanel title="How the six services work together" asideLabel="Service ownership shortcuts" aside={<><span className="doc-eyebrow">Logical owners</span><div className="product-service-map">{SERVICES.map(item => <a key={item.id} href={hrefFor(`/services/${item.id}`)}><span>{item.order}</span><strong>{item.shortName}</strong></a>)}</div><p className="product-aside-note">Logical ownership and container placement are different. One service can have several runtime roles.</p></>}><p>The UI presents the workspace, while Query handles questions, record search and analytics. Access Control decides which source records and fields the caller may see.</p><p>Ingestion prepares indexed data. Agent investigates eligible changes in the background, and Evaluation runs controlled checks. Start with a user task, identify its owner, then inspect the service contracts and failure behavior below.</p><a className="doc-text-link" href={hrefFor('/flows')}>Follow the execution paths →</a></ProductStoryPanel>

      {/* Two-section layout matching Flows tab: LEFT = services list, RIGHT = selected service overview */}
      <div
        className="section doc-service-browser"
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(250px, 320px) minmax(0, 1fr)',
          gap: 16,
          alignItems: 'start',
        }}
      >
        {/* LEFT: Six services list */}
        <aside className="card" style={{ padding: 12 }} aria-label="Services list">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '4px 8px 10px',
              borderBottom: '1px solid #e2e8f0',
              marginBottom: 8,
            }}
          >
            <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#64748b' }}>
              Services
            </span>
            <span style={{ fontSize: 11.5, color: '#64748b', fontWeight: 600 }}>
              {SERVICES.length} total
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }} role="list">
            {SERVICES.map((s) => {
              const active = s.id === service.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="listitem"
                  onClick={() => setSelectedId(s.id)}
                  aria-current={active ? 'true' : undefined}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '9px 10px',
                    borderRadius: 9,
                    border: active ? `1.5px solid ${s.color}` : '1px solid #e2e8f0',
                    borderLeft: `3.5px solid ${active ? s.color : `${s.color}77`}`,
                    background: active ? `${s.color}0E` : '#ffffff',
                    cursor: 'pointer',
                    display: 'grid',
                    gridTemplateColumns: '26px minmax(0, 1fr)',
                    gap: 10,
                    alignItems: 'center',
                  }}
                >
                  <span
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 7,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 11,
                      fontWeight: 700,
                      background: active ? s.color : `${s.color}1C`,
                      color: active ? '#fff' : s.color,
                    }}
                  >
                    {s.order}
                  </span>
                  <span style={{ minWidth: 0 }}>
                    <strong style={{ display: 'block', fontSize: 13.2, color: '#0f172a', lineHeight: 1.25 }}>
                      {s.shortName}
                    </strong>
                    <span style={{ display: 'block', fontSize: 11.2, color: '#64748b', marginTop: 2 }}>
                      :{s.localPort} · {s.relatedFlows.length} flows
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* RIGHT: Selected service explanation (stays visible while scrolling) */}
        <section
          className="card sticky-detail-panel"
          style={{ padding: 0, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}
          aria-live="polite"
        >
          <div style={{ height: 4, background: service.color, width: '100%' }} />

          <div className="doc-detail-body" style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
              <div>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: service.color }}>
                    Service {service.order}
                  </span>
                  <StatusBadge status={service.status} />
                  <span className="chip">Local :{service.localPort}</span>
                </div>
                <h2 style={{ margin: 0, fontSize: 22, color: '#0f172a', letterSpacing: '-0.02em' }}>
                  {service.name}
                </h2>
              </div>
              <a className="btn btn-primary btn-sm" href={hrefFor(`/services/${service.id}`)}>
                Full reference →
              </a>
            </div>

            <p style={{ margin: 0, fontSize: 14.5, color: '#1e293b', lineHeight: 1.5 }}>
              {SERVICE_PURPOSES[service.id]?.purpose || service.summary}
            </p>

            <div className="doc-purpose-grid doc-purpose-pair"><article><h3>Product role</h3><p>{SERVICE_PURPOSES[service.id]?.result}</p></article><article><h3>Important boundary</h3><p>{SERVICE_PURPOSES[service.id]?.boundary}</p></article></div>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10, paddingTop: 12, borderTop: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: 12.5, color: '#475569' }}>
                <strong style={{ color: '#0f172a' }}>Cloud role:</strong> {service.cloudRole}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {service.relatedFlows.map((fid) => (
                  <a key={fid} className="chip" href={hrefFor(`/flows?flow=${fid}`)}>
                    {fid}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>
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
      <ProductPageHeader page="service" style={{ borderBottomColor: service.borderColor }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <span className="service-badge" style={{ background: service.color, width: 32, height: 32 }}>{service.order}</span>
          <span className="page-kicker" style={{ color: service.color, margin: 0 }}>Service Reference</span>
          <StatusBadge status={service.status} />
        </div>
        <h1>{service.name}</h1>
        <p>{SERVICE_PURPOSES[service.id]?.purpose || service.summary}</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
          <span className="chip">Local port: <code>:{service.localPort}</code></span>
          <span className="chip">Cloud role: {service.cloudRole}</span>
          <a className="btn btn-secondary btn-sm" href={`${baseUrl}${service.svgAsset}`} download>
            <Download size={13} /> Download static SVG blueprint
          </a>
        </div>
      </ProductPageHeader>

      <ServicePurpose serviceId={service.id} />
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

      <section className="section card">
        <h2 style={{ fontSize: 16.5, marginBottom: 10 }}>Core Ownership Contract</h2>
        <p><strong>Technical summary:</strong> {service.summary}</p>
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

      <Suspense fallback={<p>Loading connection reference…</p>}><ConnectionReference serviceId={service.id} /></Suspense>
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
