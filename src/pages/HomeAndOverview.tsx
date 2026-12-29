import { useState } from 'react';
import {
  Activity,
  ArrowRight,
  BarChart3,
  ChevronRight,
  Database,
  FileSearch,
  GitBranch,
  Layers,
  LayoutGrid,
  Lock,
  MessageSquare,
  Network,
  ShieldCheck,
  Sparkles,
  Terminal,
  UploadCloud,
  Workflow,
  Zap,
} from 'lucide-react';
import { VALUE_OUTCOMES } from '../data/value';
import { SYNTHETIC_ANALYTICS_BARS } from '../data/demo';
import { hrefFor } from '../router';

type MockTab = 'intelligence' | 'chat' | 'feed' | 'analytics' | 'explorer' | 'logs';

const VALUE_CHAIN_STAGES = [
  { title: 'Sources', sub: 'Business records', icon: Database, color: '#0f766e', bg: '#f0fdfa', border: '#99f6e4', route: '/services/ingestion' },
  { title: 'Prepare data', sub: 'Index and store', icon: Layers, color: '#c2410c', bg: '#fff7ed', border: '#fed7aa', route: '/services/ingestion' },
  { title: 'Check access', sub: 'Permitted evidence', icon: ShieldCheck, color: '#4338ca', bg: '#eef2ff', border: '#c7d2fe', route: '/security' },
  { title: 'Workspace', sub: 'Answers and insights', icon: LayoutGrid, color: '#1d4ed8', bg: '#eff6ff', border: '#bfdbfe', route: '/services/ui' },
];

const CAPABILITIES = [
  { title: 'Proactive intelligence', desc: 'Eligible source changes start background analysis. Review the finding, inspect its evidence and follow up from the Intelligence Feed.', icon: Workflow, color: '#059669', bg: '#ecfdf5', route: '/intelligence', group: 'Core capability' },
  { title: 'AI log troubleshooting', desc: 'Trace selected logs across available identifiers, inspect computed metrics and ask for an evidence linked diagnosis and follow ups.', icon: Terminal, color: '#7c3aed', bg: '#f5f3ff', route: '/log-intelligence', group: 'Core capability' },
  { title: 'Conversational answers', desc: 'Ask questions and inspect the permitted source passages behind an answer. Keep observations and possible causes distinct.', icon: MessageSquare, color: '#0d9488', bg: '#f0fdfa', route: '/services/query', group: 'Core capability' },
  { title: 'Data Explorer', desc: 'Browse, filter and sort records within the sources and fields you are permitted to inspect.', icon: FileSearch, color: '#4263d7', bg: '#eef2ff', route: '/flows?flow=F07', group: 'Record analysis' },
  { title: 'Analytics Studio', desc: 'Explore counts and aggregate patterns computed by the backend over the permitted data scope.', icon: BarChart3, color: '#0284c7', bg: '#f0f9ff', route: '/flows?flow=F07', group: 'Record analysis' },
  { title: 'Observability', desc: 'Inspect logs, job state and readiness checks to locate a failure. AI interpretation has its own diagnosis path and access checks.', icon: Activity, color: '#0f766e', bg: '#f0fdfa', route: '/observability', group: 'Operating foundation' },
  { title: 'Ingestion and document extraction', desc: 'Prepare source content for search and eligible background analysis. Document extraction and OCR still require connector and policy acceptance.', icon: UploadCloud, color: '#ea580c', bg: '#fff7ed', route: '/services/ingestion', group: 'Operating foundation' },
  { title: 'Access controls', desc: 'Backend checks restrict the records and fields each reader may see, including saved findings.', icon: ShieldCheck, color: '#7c3aed', bg: '#f5f3ff', route: '/services/access-control', group: 'Trust controls' },
];

const TRUST_PILLARS = [
  {
    id: 'acl',
    title: 'Identity and permissions',
    sub: 'Sign in · Check source access',
    icon: ShieldCheck,
    detail: 'Protected requests verify the caller. Before returning an answer or feed finding, backend checks confirm which source records and fields the reader may see.',
    route: '/security',
  },
  {
    id: 'data',
    title: 'Data Protection',
    sub: 'Backend credentials · Model limits',
    icon: Lock,
    detail: 'Database and model credentials stay on the backend. The shared model gateway controls what may be sent to the AI provider and enforces the configured request budget.',
    route: '/technology',
  },
  {
    id: 'reliability',
    title: 'Reliability',
    sub: 'Repeated work · Source versions',
    icon: Zap,
    detail: 'Queues can deliver a message more than once. Job identifiers help recognize repeat work; ownership leases and source revision checks prevent obsolete workers from publishing current findings.',
    route: '/observability',
  },
  {
    id: 'observability',
    title: 'Observability',
    sub: 'Logs · Readiness checks',
    icon: Activity,
    detail: 'Logs and job status help operators locate failures. A running process, usable dependencies and a successful user request are separate checks.',
    route: '/observability',
  },
];

export function HomePage() {
  const [mockTab, setMockTab] = useState<MockTab>('intelligence');
  const [trustId, setTrustId] = useState('acl');
  const maxBar = Math.max(...SYNTHETIC_ANALYTICS_BARS.map((b) => b.count));
  const activeTrust = TRUST_PILLARS.find((t) => t.id === trustId) || TRUST_PILLARS[0];

  return (
    <div>
      {/* Refined Hero */}
      <section className="min-hero hero-v2">
        <div className="min-hero-inner hero-v2-inner">
          <div className="hero-v2-left">
            <div className="hero-v2-kicker">
              <span className="hero-v2-dot" aria-hidden="true" />
              Enterprise intelligence, governed by design
            </div>
            <h1>Enterprise AI</h1>
            <p className="hero-v2-lead">
              Bring <span className="hero-feature">proactive intelligence</span>, <span className="hero-feature">AI log troubleshooting</span>,
              cited answers and record analytics into one workspace. Review background findings, trace operational evidence
              and choose the next check with the supporting context in view.
            </p>

            <p>Access checks restrict what each reader can see. Examples here are synthetic; recorded local checks do not establish business savings or production readiness.</p>

            <div className="hero-source-strip" aria-label="Configured and extensible sources">
              <div className="hero-source-group">
                <span className="hero-source-label">
                  <span className="status-dot active" aria-hidden="true" />
                  Recorded configuration
                </span>
                <span className="hero-pill">ServiceNow</span>
                <span className="hero-pill">Jira</span>
              </div>
              <span className="hero-source-divider" aria-hidden="true" />
              <div className="hero-source-group">
                <span className="hero-source-label">
                  <span className="status-dot gated" aria-hidden="true" />
                  Requires acceptance
                </span>
                <span className="hero-pill muted">Confluence</span>
                <span className="hero-pill muted">SharePoint</span>
                <span className="hero-pill muted">Docs &amp; OCR</span>
              </div>
            </div>

            <div className="btn-row hero-v2-cta">
              <a href={hrefFor('/value')} className="btn btn-primary">Explore business value <ArrowRight size={15} /></a>
              <a href={hrefFor('/architecture')} className="btn btn-secondary">Explore architecture</a>
            </div>

            <nav className="hero-v2-rail" aria-label="On this page">
              <span className="hero-v2-rail-label">Jump to</span>
              <a className="anchor-link" href="#value" onClick={(e) => { e.preventDefault(); document.getElementById('value')?.scrollIntoView({ behavior: 'smooth' }); }}>Operational Value</a>
              <a className="anchor-link" href="#capabilities" onClick={(e) => { e.preventDefault(); document.getElementById('capabilities')?.scrollIntoView({ behavior: 'smooth' }); }}>Capabilities</a>
              <a className="anchor-link" href="#stack" onClick={(e) => { e.preventDefault(); document.getElementById('stack')?.scrollIntoView({ behavior: 'smooth' }); }}>Tech &amp; AWS</a>
              <a className="anchor-link" href="#trust" onClick={(e) => { e.preventDefault(); document.getElementById('trust')?.scrollIntoView({ behavior: 'smooth' }); }}>Trust &amp; Operations</a>
            </nav>
          </div>

          {/* Right column: Value Chain + Interactive Workspace Preview */}
          <div className="hero-v2-right">
            <div className="vchain-card" aria-label="Conceptual value chain from source evidence to governed workspace">
              <div className="vchain-track">
                {VALUE_CHAIN_STAGES.map((stage, i) => {
                  const Icon = stage.icon;
                  return (
                    <div className="vchain-item" key={stage.title}>
                      <a
                        href={hrefFor(stage.route)}
                        className="vchain-node"
                        style={{ '--stage-color': stage.color, '--stage-bg': stage.bg, '--stage-border': stage.border } as React.CSSProperties}
                      >
                        <span className="vchain-icon">
                          <Icon size={15} />
                        </span>
                        <span className="vchain-title">{stage.title}</span>
                        <span className="vchain-sub">{stage.sub}</span>
                      </a>
                      {i < VALUE_CHAIN_STAGES.length - 1 && (
                        <span className="vchain-connector" aria-hidden="true">
                          <ChevronRight size={14} />
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="vchain-footer">
                <span>Conceptual value chain · Select a stage to inspect</span>
                <a href={hrefFor('/architecture')}>System Architecture <ArrowRight size={12} /></a>
              </div>
            </div>

            <div className="mockup-window hero-preview" aria-label="Workspace preview">
              <div className="hero-preview-bar">
                <div className="hero-preview-title">
                  <span className="hero-win-dots" aria-hidden="true">
                    <span /><span /><span />
                  </span>
                  <span>Workspace preview</span>
                </div>
                <span className="hero-preview-badge">Synthetic data · No live connections</span>
              </div>
              <div className="mockup-tabs hero-preview-tabs" role="tablist">
                <button type="button" role="tab" aria-selected={mockTab === 'intelligence'} className={`mockup-tab ${mockTab === 'intelligence' ? 'active' : ''}`} onClick={() => setMockTab('intelligence')}>
                  <Sparkles size={13} /> AI Intelligence
                </button>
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
                <button type="button" role="tab" aria-selected={mockTab === 'logs'} className={`mockup-tab ${mockTab === 'logs' ? 'active' : ''}`} onClick={() => setMockTab('logs')}>
                  <Terminal size={13} /> AI Logs
                </button>
              </div>

              <div className="mockup-body hero-preview-body">
                {mockTab === 'intelligence' && (
                  <div className="intel-stack">
                    <button type="button" className="intel-row" onClick={() => setMockTab('feed')}>
                      <span className="intel-badge feed"><Workflow size={13} /></span>
                      <div className="intel-copy">
                        <div className="intel-head">
                          <strong>Proactive Finding</strong>
                          <span className="intel-tag">Intelligence Feed</span>
                        </div>
                        <span>DEMO-101 checkout timeout flagged after a source change. Current permissions are checked before display.</span>
                      </div>
                      <span className="intel-state ready">Ready</span>
                    </button>

                    <button type="button" className="intel-row" onClick={() => setMockTab('chat')}>
                      <span className="intel-badge chat"><MessageSquare size={13} /></span>
                      <div className="intel-copy">
                        <div className="intel-head">
                          <strong>Grounded Answer</strong>
                          <span className="intel-tag">Cited · 1 field masked</span>
                        </div>
                        <span>Separates verified evidence (timeout post-change) from hypothesis (pool exhaustion).</span>
                      </div>
                      <span className="intel-state cited">Cited</span>
                    </button>

                    <button type="button" className="intel-row" onClick={() => setMockTab('logs')}>
                      <span className="intel-badge logs"><Terminal size={13} /></span>
                      <div className="intel-copy">
                        <div className="intel-head">
                          <strong>AI Log Diagnosis</strong>
                          <span className="intel-tag">Role-gated · EFS</span>
                        </div>
                        <span>2 upstream retries correlated with transient timeout; no schema mismatch detected.</span>
                      </div>
                      <span className="intel-state diag">Diagnosed</span>
                    </button>

                    <div className="hero-mock-chips" style={{ marginTop: 2 }}>
                      <span className="chip">GPT-OSS 20B</span>
                      <span className="chip">Fresh Field-Level ACL</span>
                      <span className="chip">Evidence-bound</span>
                      <span className="intel-hint">Select a row to inspect →</span>
                    </div>
                  </div>
                )}

                {mockTab === 'chat' && (
                  <>
                    <div className="mock-q hero-mock-q">Summarize DEMO-101 and separate evidence from causes.</div>
                    <div className="hero-mock-a">
                      <div className="hero-claim evidence">
                        <span className="hero-claim-label">Evidence</span>
                        <span>Timeout recorded after configuration change (rev 2).</span>
                      </div>
                      <div className="hero-claim hypothesis">
                        <span className="hero-claim-label">Unconfirmed hypothesis</span>
                        <span>Connection pool exhaustion; verify pool metrics and retry volume.</span>
                      </div>
                      <div className="hero-mock-chips">
                        <span className="chip">DEMO-101 · rev 2</span>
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
                        <strong>DEMO-101 · Checkout Timeout</strong>
                        <div style={{ fontSize: 11.8, color: '#64748b' }}>Source version checked · Permissions rechecked per reader</div>
                      </div>
                      <span className="chip">Completed</span>
                    </div>
                    <div className="mock-row">
                      <div>
                        <strong>DEMO-104 · Sync Delay</strong>
                        <div style={{ fontSize: 11.8, color: '#64748b' }}>Outbox → SQS → Agent</div>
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
                        <span style={{ fontFamily: 'var(--font-mono)', textAlign: 'right', color: '#64748b' }}>{bar.count}</span>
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
                          <tr><td><code>DEMO-101</code></td><td>Checkout timeout investigation</td><td>v2</td></tr>
                          <tr><td><code>DEMO-102</code></td><td>Role-mapping check</td><td>v1</td></tr>
                          <tr><td><code>DEMO-103</code></td><td>Ingestion retry</td><td>v3</td></tr>
                        </tbody>
                      </table>
                    </div>
                  </>
                )}

                {mockTab === 'logs' && (
                  <>
                    <div className="hero-log-line">
                      <code>14:02:18</code>
                      <span className="hero-log-svc">query-runtime</span>
                      <span>Bounded log window selected · read-only EFS JSON</span>
                    </div>
                    <div className="hero-claim evidence" style={{ marginTop: 8 }}>
                      <span className="hero-claim-label">Log diagnosis</span>
                      <span>No schema mismatch found; 2 upstream retries correlated with transient timeout.</span>
                    </div>
                    <div className="hero-mock-chips">
                      <span className="chip">Role-gated API</span>
                      <span className="chip">CloudWatch + EFS</span>
                      <span className="chip">Redacted example</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="band home-band-muted" id="value" style={{ scrollMarginTop: 76 }}>
        <div className="home-band-inner">
          <div className="band-head">
            <div className="band-kicker">Business value</div>
            <h2>From new evidence to operational insight.</h2>
            <p>Explore how each capability supports an operational decision, and what to measure to establish the benefit.</p>
          </div>
          <div className="cap-grid home-outcome-preview">{VALUE_OUTCOMES.map(item => <a className="cap-card" href={hrefFor('/value')} key={item.id}><span className="chip">Intended outcome</span><h3>{item.title}</h3><p>{item.benefit}</p><span className="doc-text-link">Explore the use case <ArrowRight size={14} aria-hidden="true" /></span></a>)}</div>
          <div className="value-summary">
            <span>Intended benefits · Operational outcomes require measurement</span>
            <a href={hrefFor('/value')}>See the resolution journey and measurement plan →</a>
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section className="band home-band-white" id="capabilities" style={{ scrollMarginTop: 76 }}>
        <div className="home-band-inner">
          <div className="band-head">
            <div className="band-kicker">Platform capabilities</div>
            <h2>One workspace for proactive findings, AI troubleshooting, answers and data.</h2>
            <p>Query reads indexed source data through backend APIs. Access checks restrict protected results; source changes and remediation follow separate approved processes.</p>
          </div>
          <div className="cap-grid">
            {CAPABILITIES.map((c) => {
              const Icon = c.icon;
              return (
                <a href={hrefFor(c.route)} key={c.title} className="cap-card">
                  <span className="icon-chip" style={{ background: c.bg, color: c.color }}>
                    <Icon size={18} />
                  </span>
                  <span className="chip">{c.group}</span>
                  <h3>{c.title}</h3>
                  <p>{c.desc}</p>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* Trust, Security & Cloud Foundation */}
      <section className="band home-band-muted" id="trust" style={{ scrollMarginTop: 76 }}>
        <div className="home-band-inner">
          <div className="band-head">
            <div className="band-kicker">Trust, security &amp; platform</div>
            <h2>Controls, operating boundaries and evidence.</h2>
            <p>Authorization, data protection, observability, and cloud tooling built around clear service boundaries.</p>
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
                  <Icon size={18} color="#1d4ed8" />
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

          <div className="home-foundation-grid" id="stack" style={{ scrollMarginTop: 84 }}>
            <div className="bento-card home-stack-card">
              <div className="bento-head">Tools &amp; cloud platform</div>
              <div className="home-stack-rows">
                <div className="home-stack-row">
                  <span className="home-stack-label">Sources</span>
                  <div className="tool-pills">
                    <span className="tool-pill">ServiceNow</span>
                    <span className="tool-pill">Jira</span>
                    <span className="tool-pill muted">Confluence · gated</span>
                    <span className="tool-pill muted">SharePoint · gated</span>
                    <span className="tool-pill muted">Docs &amp; OCR · gated</span>
                  </div>
                </div>
                <div className="home-stack-row">
                  <span className="home-stack-label">AWS Cloud</span>
                  <div className="tool-pills">
                    <span className="tool-pill">CloudFront</span>
                    <span className="tool-pill">ALB</span>
                    <span className="tool-pill">ECS Fargate</span>
                    <span className="tool-pill">SQS</span>
                    <span className="tool-pill">DynamoDB</span>
                    <span className="tool-pill">EFS</span>
                    <span className="tool-pill">CloudWatch</span>
                  </div>
                </div>
                <div className="home-stack-row">
                  <span className="home-stack-label">AI &amp; Data</span>
                  <div className="tool-pills">
                    <span className="tool-pill">PostgreSQL</span>
                    <span className="tool-pill">pgvector</span>
                    <span className="tool-pill">Bedrock</span>
                    <span className="tool-pill">BGE-small</span>
                    <span className="tool-pill">LangGraph</span>
                    <span className="tool-pill">DSPy</span>
                  </div>
                </div>
                <div className="home-stack-row">
                  <span className="home-stack-label">Identity &amp; UI</span>
                  <div className="tool-pills">
                    <span className="tool-pill">ZITADEL</span>
                    <span className="tool-pill">Central ACL</span>
                    <span className="tool-pill">React 19</span>
                    <span className="tool-pill">FastAPI</span>
                    <span className="tool-pill">ECharts</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="home-topology-col">
              <div className="bento-card">
                <div className="bento-head">Recorded deployment topology</div>
                <strong style={{ fontSize: 15, color: '#0f172a' }}>Single ECS Fargate Task</strong>
                <p style={{ margin: '6px 0 0', fontSize: 13, color: '#475569', lineHeight: 1.55 }}>
                  The recorded deployment groups services in one shared task. Runtime ownership and capacity limits need to be reviewed for the intended workload.
                </p><a className="doc-text-link" href={hrefFor('/deployment')}>Inspect the recorded layout <ArrowRight size={14} aria-hidden="true" /></a>
              </div>
              <div className="bento-card">
                <div className="bento-head">Capacity and growth</div>
                <strong style={{ fontSize: 15, color: '#0f172a' }}>Capacity must be qualified</strong>
                <p style={{ margin: '6px 0 0', fontSize: 13, color: '#475569', lineHeight: 1.55 }}>
                  Increasing volume does not automatically add capacity. Service separation or additional workers may help, but require bottleneck analysis, configuration and load testing.
                </p><a className="doc-text-link" href={hrefFor('/deployment')}>Review capacity requirements <ArrowRight size={14} aria-hidden="true" /></a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Explore Further — closing strip */}
      <section className="band home-band-white" aria-label="Explore architecture, flows, and evidence">
        <div className="home-band-inner">
          <div className="band-head" style={{ marginBottom: 14 }}>
            <div className="band-kicker">Explore further</div>
            <h2>Go deeper into the design.</h2>
          </div>
          <div className="grid-3">
            <a href={hrefFor('/architecture')} className="home-next-card">
              <span className="icon-chip" style={{ background: '#eff6ff', color: '#1d4ed8', flexShrink: 0 }}>
                <Network size={18} />
              </span>
              <div className="home-next-copy">
                <strong>System Architecture</strong>
                <span>Logical services, security boundaries, and AWS deployment topology.</span>
              </div>
              <ArrowRight size={15} className="home-next-arrow" />
            </a>
            <a href={hrefFor('/flows')} className="home-next-card">
              <span className="icon-chip" style={{ background: '#f0fdfa', color: '#0f766e', flexShrink: 0 }}>
                <GitBranch size={18} />
              </span>
              <div className="home-next-copy">
                <strong>Flow Explorer</strong>
                <span>Step-by-step traces for sign-in, ingestion, query, feed, analytics, and logs.</span>
              </div>
              <ArrowRight size={15} className="home-next-arrow" />
            </a>
            <a href={hrefFor('/validation')} className="home-next-card">
              <span className="icon-chip" style={{ background: '#f5f3ff', color: '#6d28d9', flexShrink: 0 }}>
                <ShieldCheck size={18} />
              </span>
              <div className="home-next-copy">
                <strong>Evidence &amp; Limitations</strong>
                <span>Synthetic demo scope, recorded local checks, and open acceptance gates.</span>
              </div>
              <ArrowRight size={15} className="home-next-arrow" />
            </a>
          </div>
          <p className="home-scope-note">
            Product and architecture showcase using synthetic examples. Recorded local checks do not establish current cloud health; signed-in canary acceptance and broader model qualification remain open.
          </p>
        </div>
      </section>
    </div>
  );
}
