import { useState } from 'react';
import {
  Activity,
  ArrowRight,
  BarChart3,
  FileSearch,
  FlaskConical,
  Lock,
  MessageSquare,
  ShieldCheck,
  Terminal,
  UploadCloud,
  Workflow,
  Zap,
} from 'lucide-react';
import { ValueExplorer } from '../components/ValueExplorer';
import { ProgressiveArchitecture } from '../components/ProgressiveArchitecture';
import { SYNTHETIC_ANALYTICS_BARS } from '../data/demo';
import { hrefFor } from '../router';

type MockTab = 'chat' | 'feed' | 'analytics' | 'explorer';

const CAPABILITIES = [
  { title: 'Conversational Answers', desc: 'Cited answers bound to exact permitted quotes.', icon: MessageSquare, color: '#0d9488', bg: '#f0fdfa', route: '/services/query' },
  { title: 'Data Explorer', desc: 'Capability-scoped browsing with typed filters.', icon: FileSearch, color: '#4263d7', bg: '#eef2ff', route: '/flows?flow=F07' },
  { title: 'Analytics Studio', desc: 'Server-computed aggregates rendered via ECharts.', icon: BarChart3, color: '#0284c7', bg: '#f0f9ff', route: '/flows?flow=F07' },
  { title: 'Intelligence Feed', desc: 'Proactive background investigations with polling.', icon: Workflow, color: '#059669', bg: '#ecfdf5', route: '/services/agent' },
  { title: 'Async Ingestion', desc: 'SQS FIFO, extraction, BGE-small & outbox.', icon: UploadCloud, color: '#ea580c', bg: '#fff7ed', route: '/services/ingestion' },
  { title: 'Field-Level ACL', desc: 'Live ServiceNow & Jira checks on release.', icon: ShieldCheck, color: '#7c3aed', bg: '#f5f3ff', route: '/services/access-control' },
  { title: 'Evaluation Canaries', desc: 'Delegated identity checks & sanitized reports.', icon: FlaskConical, color: '#db2777', bg: '#fdf2f8', route: '/services/evaluation' },
  { title: 'Logs & Diagnostics', desc: 'CloudWatch & read-only EFS JSON logs.', icon: Terminal, color: '#334155', bg: '#f1f5f9', route: '/observability' },
];

const TRUST_PILLARS = [
  {
    id: 'acl',
    title: 'Security & ACL',
    sub: 'ZITADEL PKCE · Central ACL',
    icon: ShieldCheck,
    detail: 'Every request checks bearer identity and rechecks field-level source permissions before releasing answers or feed cards.',
    route: '/security',
  },
  {
    id: 'data',
    title: 'Data Protection',
    sub: 'Read-only pool · 20k gateway',
    icon: Lock,
    detail: 'No database or model credentials in the browser. Secrets inject via AWS Secrets Manager inside a bounded model gateway.',
    route: '/technology',
  },
  {
    id: 'reliability',
    title: 'Reliability',
    sub: 'SQS · Outbox · Leases',
    icon: Zap,
    detail: 'Deterministic job IDs, exclusive leases, and revision fencing prevent duplicate deliveries or stale overwrites.',
    route: '/observability',
  },
  {
    id: 'observability',
    title: 'Observability',
    sub: 'Split health · Logs',
    icon: Activity,
    detail: 'Structured logs flow to CloudWatch and EFS. Liveness stays distinct from readiness and assistant health.',
    route: '/observability',
  },
];

export function HomePage() {
  const [mockTab, setMockTab] = useState<MockTab>('chat');
  const [trustId, setTrustId] = useState('acl');
  const maxBar = Math.max(...SYNTHETIC_ANALYTICS_BARS.map((b) => b.count));
  const activeTrust = TRUST_PILLARS.find((t) => t.id === trustId) || TRUST_PILLARS[0];

  return (
    <div>
      {/* Minimal Hero */}
      <section className="min-hero">
        <div className="min-hero-inner">
          <div>
            <div className="page-kicker">Enterprise intelligence, governed by design</div>
            <h1>Enterprise AI</h1>
            <p className="min-lead">
              Bring <strong>ServiceNow</strong> and <strong>Jira</strong> evidence into one investigation workspace.
              Surface issues, build context, and choose next steps supported by evidence and current field level authorization.
            </p>
            <div className="btn-row">
              <a href={hrefFor('/value')} className="btn btn-primary">Explore Business Value <ArrowRight size={15} /></a>
              <a href={hrefFor('/demo')} className="btn btn-secondary">Start Guided Demo</a>
            </div>
            <div className="min-meta">
              <span>ServiceNow &amp; Jira</span>
              <span>·</span>
              <span>AWS Fargate · SQS · Bedrock</span>
              <span>·</span>
              <span>PostgreSQL + pgvector</span>
            </div>
            <nav className="anchor-rail" aria-label="On this page">
              <a className="anchor-link" href="#value" onClick={(e) => { e.preventDefault(); document.getElementById('value')?.scrollIntoView({ behavior: 'smooth' }); }}>Operational Value</a>
              <a className="anchor-link" href="#capabilities" onClick={(e) => { e.preventDefault(); document.getElementById('capabilities')?.scrollIntoView({ behavior: 'smooth' }); }}>Capabilities</a>
              <a className="anchor-link" href="#architecture" onClick={(e) => { e.preventDefault(); document.getElementById('architecture')?.scrollIntoView({ behavior: 'smooth' }); }}>Architecture</a>
              <a className="anchor-link" href="#stack" onClick={(e) => { e.preventDefault(); document.getElementById('stack')?.scrollIntoView({ behavior: 'smooth' }); }}>Tech &amp; AWS</a>
              <a className="anchor-link" href="#trust" onClick={(e) => { e.preventDefault(); document.getElementById('trust')?.scrollIntoView({ behavior: 'smooth' }); }}>Trust &amp; Scale</a>
            </nav>
          </div>

          {/* Right column: Transformation SVG + Interactive Preview */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="transform-card" aria-label="ServiceNow and Jira transformed into governed intelligence">
              <svg viewBox="0 0 560 112" style={{ width: '100%', height: 'auto', display: 'block' }} role="group" aria-label="Data transformation from ServiceNow and Jira through Ingestion and ACL to Bedrock AI and Workspace">
                <defs>
                  <marker id="ht-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#4263d7" />
                  </marker>
                </defs>
                {/* Animated flow connectors */}
                <path d="M 118 56 L 148 56" fill="none" stroke="#4263d7" strokeWidth="2" className="flow-pulse" markerEnd="url(#ht-arr)" />
                <path d="M 272 56 L 302 56" fill="none" stroke="#4263d7" strokeWidth="2" className="flow-pulse" markerEnd="url(#ht-arr)" />
                <path d="M 426 56 L 456 56" fill="none" stroke="#4263d7" strokeWidth="2" className="flow-pulse" markerEnd="url(#ht-arr)" />

                <a className="transform-link" href={hrefFor('/overview')} aria-label="Explore source systems"><rect x="6" y="20" width="110" height="72" rx="10" fill="#f7f9fc" stroke="#cbd5e1" strokeWidth="1.4" />
                <text x="61" y="49" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#253e78">Sources</text>
                <text x="61" y="67" textAnchor="middle" fontSize="9.8" fill="#52627a">ServiceNow · Jira</text></a>

                <a className="transform-link" href={hrefFor('/services/ingestion')} aria-label="Explore ingestion and storage"><rect x="150" y="20" width="120" height="72" rx="10" fill="#f7f9fc" stroke="#cbd5e1" strokeWidth="1.4" />
                <text x="210" y="49" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#253e78">Ingest &amp; Store</text>
                <text x="210" y="67" textAnchor="middle" fontSize="9.8" fill="#52627a">SQS · pgvector</text></a>

                <a className="transform-link" href={hrefFor('/security')} aria-label="Explore authorization and AI controls"><rect x="304" y="20" width="120" height="72" rx="10" fill="#eef2ff" stroke="#a5b4fc" strokeWidth="1.4" />
                <text x="364" y="49" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#253e78">ACL &amp; AI</text>
                <text x="364" y="67" textAnchor="middle" fontSize="9.8" fill="#52627a">Field ACL · Bedrock</text></a>

                <a className="transform-link" href={hrefFor('/services/ui')} aria-label="Explore the workspace"><rect x="458" y="20" width="96" height="72" rx="10" fill="#eef2ff" stroke="#a5b4fc" strokeWidth="1.4" />
                <text x="506" y="49" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1e3a8a">Workspace</text>
                <text x="506" y="67" textAnchor="middle" fontSize="9.8" fill="#52627a">Answers · Feed</text></a>
              </svg>
              <div className="transform-caption">Select a stage to explore its role.</div>
            </div>

          <div className="mockup-window" aria-label="Workspace preview">
            <div className="preview-label"><strong>Workspace preview</strong><span>Synthetic data · No live connections</span></div>
            <div className="mockup-tabs" role="tablist">
              <button type="button" role="tab" aria-selected={mockTab === 'chat'} className={`mockup-tab ${mockTab === 'chat' ? 'active' : ''}`} onClick={() => setMockTab('chat')}>
                <MessageSquare size={13} /> Chat
              </button>
              <button type="button" role="tab" aria-selected={mockTab === 'feed'} className={`mockup-tab ${mockTab === 'feed' ? 'active' : ''}`} onClick={() => setMockTab('feed')}>
                <Workflow size={13} /> Feed
              </button>
              <button type="button" role="tab" aria-selected={mockTab === 'analytics'} className={`mockup-tab ${mockTab === 'analytics' ? 'active' : ''}`} onClick={() => setMockTab('analytics')}>
                <BarChart3 size={13} /> Analytics
              </button>
              <button type="button" role="tab" aria-selected={mockTab === 'explorer'} className={`mockup-tab ${mockTab === 'explorer' ? 'active' : ''}`} onClick={() => setMockTab('explorer')}>
                <FileSearch size={13} /> Explorer
              </button>
            </div>

            <div className="mockup-body">
              {mockTab === 'chat' && (
                <>
                  <div className="mock-q">Summarize INC-101 and separate evidence from causes.</div>
                  <div className="mock-a">
                    <strong>Evidence:</strong> Timeout recorded after configuration change (rev 2).<br />
                    <strong>Unconfirmed hypothesis:</strong> Connection pool exhaustion; verify pool metrics and retry volume.
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                      <span className="chip">INC-101 · rev 2</span>
                      <span className="chip">1 field masked</span>
                      <span className="chip">GPT-OSS 20B</span>
                    </div>
                  </div>
                </>
              )}

              {mockTab === 'feed' && (
                <>
                  <div className="mock-row">
                    <div>
                      <strong>INC-101 · Checkout Timeout</strong>
                      <div style={{ fontSize: 11.8, color: '#6b7280' }}>Fenced finding · ACL rechecked per reader</div>
                    </div>
                    <span className="chip">Completed</span>
                  </div>
                  <div className="mock-row">
                    <div>
                      <strong>INC-104 · Sync Delay</strong>
                      <div style={{ fontSize: 11.8, color: '#6b7280' }}>Outbox → SQS → Agent</div>
                    </div>
                    <span className="chip">Queued</span>
                  </div>
                </>
              )}

              {mockTab === 'analytics' && (
                <>
                  {SYNTHETIC_ANALYTICS_BARS.map((bar) => (
                    <div className="mock-bar-row" key={bar.label}>
                      <span>{bar.label}</span>
                      <div className="mock-bar-track">
                        <div className="mock-bar-fill" style={{ width: `${(bar.count / maxBar) * 100}%` }} />
                      </div>
                      <span style={{ fontFamily: 'var(--font-mono)', textAlign: 'right', color: '#6b7280' }}>{bar.count}</span>
                    </div>
                  ))}
                </>
              )}

              {mockTab === 'explorer' && (
                <>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <span className="chip">ServiceNow</span>
                    <span className="chip">Open</span>
                    <span className="chip">4 fields permitted</span>
                  </div>
                  <div className="table-wrap">
                    <table>
                      <thead><tr><th>ID</th><th>Summary</th><th>Rev</th></tr></thead>
                      <tbody>
                        <tr><td><code>INC-101</code></td><td>Checkout timeout investigation</td><td>v2</td></tr>
                        <tr><td><code>INC-102</code></td><td>Role-mapping check</td><td>v1</td></tr>
                        <tr><td><code>INC-103</code></td><td>Ingestion retry</td><td>v3</td></tr>
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          </div>
          </div>
        </div>
      </section>

      <section className="band" id="value" style={{ scrollMarginTop: 76 }}>
        <div className="band-head"><div className="band-kicker">Business value</div><h2>Less context gathering. Better-informed action.</h2><p>Explore how each capability supports an operational decision, and what to measure to establish the benefit.</p></div>
        <ValueExplorer />
        <div className="value-summary"><span>Intended benefits · Business impact requires pilot measurement</span><a href={hrefFor('/value')}>See the resolution journey and measurement plan →</a></div>
      </section>

      {/* Capabilities */}
      <section className="band" id="capabilities" style={{ scrollMarginTop: 76 }}>
        <div className="band-head">
          <div className="band-kicker">Capabilities</div>
          <h2>Core Features</h2>
        </div>
        <div className="cap-grid">
          {CAPABILITIES.map((c) => {
            const Icon = c.icon;
            return (
              <a href={hrefFor(c.route)} key={c.title} className="cap-card">
                <span className="icon-chip" style={{ background: c.bg, color: c.color }}>
                  <Icon size={18} />
                </span>
                <h3>{c.title}</h3>
                <p>{c.desc}</p>
              </a>
            );
          })}
        </div>
      </section>

      {/* Minimalist Interactive Architecture */}
      <section className="band" id="architecture" style={{ scrollMarginTop: 76 }}>
        <div className="band-head">
          <div className="band-kicker">Architecture</div>
          <h2>How Data Flows</h2>
          <p>Step through each layer or click any component to inspect its role.</p>
        </div>
        <ProgressiveArchitecture />
      </section>

      {/* Technology Stack */}
      <section className="band" id="stack" style={{ scrollMarginTop: 76 }}>
        <div className="band-head">
          <div className="band-kicker">Technology</div>
          <h2>Tools &amp; Cloud Platform</h2>
        </div>
        <div className="bento-4">
          <div className="bento-card">
            <div className="bento-head">Sources</div>
            <div className="tool-pills">
              <span className="tool-pill">ServiceNow</span>
              <span className="tool-pill">Jira</span>
              <span className="tool-pill">Confluence · gated</span>
              <span className="tool-pill">SharePoint · gated</span>
            </div>
          </div>
          <div className="bento-card">
            <div className="bento-head">AWS Cloud</div>
            <div className="tool-pills">
              <span className="tool-pill">CloudFront</span>
              <span className="tool-pill">ALB</span>
              <span className="tool-pill">ECS Fargate</span>
              <span className="tool-pill">SQS</span>
              <span className="tool-pill">DynamoDB</span>
              <span className="tool-pill">EFS</span>
              <span className="tool-pill">Secrets Manager</span>
              <span className="tool-pill">CloudWatch</span>
            </div>
          </div>
          <div className="bento-card">
            <div className="bento-head">AI &amp; Data</div>
            <div className="tool-pills">
              <span className="tool-pill">PostgreSQL</span>
              <span className="tool-pill">pgvector</span>
              <span className="tool-pill">Bedrock</span>
              <span className="tool-pill">BGE-small</span>
              <span className="tool-pill">LangGraph</span>
              <span className="tool-pill">DSPy</span>
            </div>
          </div>
          <div className="bento-card">
            <div className="bento-head">Identity &amp; UI</div>
            <div className="tool-pills">
              <span className="tool-pill">ZITADEL</span>
              <span className="tool-pill">Central ACL</span>
              <span className="tool-pill">React 19</span>
              <span className="tool-pill">FastAPI</span>
              <span className="tool-pill">ECharts</span>
            </div>
          </div>
        </div>
      </section>

      <section className="band" aria-label="Demo scope and acceptance">
        <div className="callout info"><strong>Explore the design. Inspect the evidence.</strong> This standalone demo uses synthetic examples. Recorded local checks do not establish current cloud health; signed-in canary acceptance and broader model qualification remain open. <a href={hrefFor('/validation')}>Review evidence and limitations →</a></div>
      </section>

      {/* Trust & Scalability */}
      <section className="band" id="trust" style={{ scrollMarginTop: 76 }}>
        <div className="band-head">
          <div className="band-kicker">Trust &amp; Scale</div>
          <h2>Security, Reliability &amp; Growth</h2>
        </div>
        <div className="trust-grid-4">
          {TRUST_PILLARS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                className={`trust-tile ${trustId === t.id ? 'active' : ''}`}
                onClick={() => setTrustId(t.id)}
              >
                <Icon size={18} color="#4263d7" />
                <strong>{t.title}</strong>
                <span>{t.sub}</span>
              </button>
            );
          })}
        </div>
        <div className="trust-spotlight" aria-live="polite">
          <span><strong>{activeTrust.title}:</strong> {activeTrust.detail}</span>
          <a href={hrefFor(activeTrust.route)} style={{ fontSize: 13, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            Read more <ArrowRight size={13} />
          </a>
        </div>

        <div className="grid-2" style={{ marginTop: 14 }}>
          <div className="bento-card">
            <div className="bento-head">Recorded deployment topology</div>
            <strong style={{ fontSize: 15 }}>Single ECS Fargate Task</strong>
            <p style={{ margin: '6px 0 0', fontSize: 13, color: '#6b7280' }}>
              4 vCPU · 16 GiB RAM · 10 containers sharing loopback networking and isolated SQS queues.
            </p>
          </div>
          <div className="bento-card">
            <div className="bento-head">Proposed scale path</div>
            <strong style={{ fontSize: 15 }}>Independent Services</strong>
            <p style={{ margin: '6px 0 0', fontSize: 13, color: '#6b7280' }}>
              Per-service IAM isolation, SQS-driven worker autoscaling, multi-task HA, and SLO alerting.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export function OverviewPage() {
  return (
    <div className="page-container">
      <div className="page-header">
        <div className="page-kicker">Overview</div>
        <h1>Context &amp; Design Principles</h1>
        <p>How Enterprise AI connects users, enterprise sources, governed retrieval, and asynchronous investigations.</p>
      </div>

      <section className="section grid-2">
        <div className="card">
          <h2 style={{ fontSize: 16 }}>Users</h2>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: '#4b5563', display: 'flex', flexDirection: 'column', gap: 6 }}>
            <li><strong>Analysts:</strong> Chat, Explorer, Analytics Studio, and Intelligence Feed.</li>
            <li><strong>Operators:</strong> Ingestion jobs, health checks, logs, and live evaluation canaries.</li>
            <li><strong>Architects:</strong> Service boundaries, ACL model, and deployment topology.</li>
          </ul>
        </div>
        <div className="card">
          <h2 style={{ fontSize: 16 }}>Sources</h2>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: '#4b5563', display: 'flex', flexDirection: 'column', gap: 6 }}>
            <li><strong>Active:</strong> ServiceNow and Jira.</li>
            <li><strong>Connector libraries:</strong> Confluence, SharePoint, and managed documents (gated until ACL &amp; credential onboarding).</li>
          </ul>
        </div>
      </section>

      <section className="section card">
        <h2 style={{ fontSize: 16.5, marginBottom: 10 }}>Core Principles</h2>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Principle</th><th>Rule</th></tr></thead>
            <tbody>
              <tr><td><strong>Source authority</strong></td><td>Indexing and roles never replace current source and field ACL checks.</td></tr>
              <tr><td><strong>Read-only Query</strong></td><td>Query Runtime reads corpus state through read-only pools.</td></tr>
              <tr><td><strong>No browser secrets</strong></td><td>No SQL DSNs, queue keys, or model credentials in the browser.</td></tr>
              <tr><td><strong>Fail-closed release</strong></td><td>UNKNOWN ACLs, stale versions, or budget overruns block release.</td></tr>
              <tr><td><strong>Fenced writes</strong></td><td>Deterministic job IDs, leases, and revision fencing handle duplicates.</td></tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
