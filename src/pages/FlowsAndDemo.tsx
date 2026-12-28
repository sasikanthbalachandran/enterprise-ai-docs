import { useState } from 'react';
import { Play } from 'lucide-react';
import { FlowPlayer } from '../components/FlowPlayer';
import {
  DEMO_SCENARIOS,
  FIVE_MIN_SCRIPT,
  SYNTHETIC_ANALYTICS_BARS,
  TWELVE_MIN_ADDITIONS,
} from '../data/demo';
import { hrefFor } from '../router';

export function FlowsPage({ initialFlowId }: { initialFlowId?: string }) {
  return (
    <div className="page-container wide">
      <div className="page-header">
        <div className="page-kicker">Interactive Execution Traces</div>
        <h1>Flow Explorer (F01 to F10)</h1>
        <p>
          Follow one named operation at a time, or open the sequence diagram for the full order. F01 to F08 are runtime walkthroughs; F09 is an operator checklist and F10 is a historical release procedure. Replay is illustrative, with no autoplay or live requests.
        </p>
      </div>
      <FlowPlayer initialFlowId={initialFlowId || 'F03'} />
    </div>
  );
}

export function DemoPage() {
  const [mode, setMode] = useState<'5min' | '12min'>('5min');
  const maxBar = Math.max(...SYNTHETIC_ANALYTICS_BARS.map((b) => b.count));

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="page-kicker">Presentation Walkthrough</div>
        <h1>Guided Demo &amp; Synthetic Scenarios</h1>
        <p>
          Structured 5-minute and 12-minute walkthroughs replacing a static slide deck. Every record, metric, and
          replay state shown here is explicitly synthetic and makes zero production API calls.
        </p>
      </div>

      <section className="section callout info"><strong>Start with the operational decision.</strong> Show what the analyst can observe, what remains a hypothesis, and what they should validate before remediation. <a href={hrefFor('/value')}>Explore business value and pilot measures →</a></section>

      <section className="section card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
          <h2 style={{ margin: 0, fontSize: 17 }}>Presentation Script</h2>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className={`chip btn-chip ${mode === '5min' ? 'active' : ''}`}
              onClick={() => setMode('5min')}
            >
              5-minute walkthrough
            </button>
            <button
              type="button"
              className={`chip btn-chip ${mode === '12min' ? 'active' : ''}`}
              onClick={() => setMode('12min')}
            >
              12-minute technical tour
            </button>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead><tr><th style={{ width: 120 }}>Time</th><th style={{ width: 200 }}>Segment</th><th>Speaker Guidance</th></tr></thead>
            <tbody>
              {FIVE_MIN_SCRIPT.map((row) => (
                <tr key={row.time}>
                  <td><code>{row.time}</code></td>
                  <td><strong>{row.title}</strong></td>
                  <td>{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {mode === '12min' && (
          <div style={{ marginTop: 14 }}>
            <h3 style={{ fontSize: 14.5, marginBottom: 8 }}>Additional 12-minute technical topics</h3>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.2, color: '#334155', display: 'flex', flexDirection: 'column', gap: 6 }}>
              {TWELVE_MIN_ADDITIONS.map((a) => (
                <li key={a.title}><strong>{a.title}:</strong> {a.note}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section className="section">
        <h2 className="section-title">Synthetic Scenario Set</h2>
        <div className="grid-2">
          {DEMO_SCENARIOS.map((sc) => (
            <div className="card" key={sc.id} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
                <strong style={{ fontSize: 14.5 }}>{sc.title}</strong>
                <span className="chip">{sc.flowId}</span>
              </div>
              <p style={{ margin: 0, fontSize: 13, color: '#334155' }}>{sc.content}</p>
              <p style={{ margin: 0, fontSize: 12.5, color: '#64748b' }}><strong>Expected takeaway:</strong> {sc.outcome}</p>
              <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, paddingTop: 6 }}>
                <span style={{ fontSize: 11.5, color: '#64748b', fontStyle: 'italic' }}>{sc.syntheticNote}</span>
                <a className="btn btn-accent btn-sm" href={hrefFor(`/flows?flow=${sc.flowId}`)}>
                  <Play size={12} /> Play illustrative flow
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="section card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
          <h2 style={{ margin: 0, fontSize: 16.5 }}>Disclosed Synthetic Analytics Dataset</h2>
          <span className="chip" style={{ background: '#fffbeb', color: '#b45309', borderColor: '#fde68a' }}>
            Fabricated example. Not live telemetry.
          </span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {SYNTHETIC_ANALYTICS_BARS.map((bar) => (
            <div key={bar.label} style={{ display: 'grid', gridTemplateColumns: '140px 1fr 40px', gap: 10, alignItems: 'center', fontSize: 13 }}>
              <strong>{bar.label}</strong>
              <div style={{ background: '#f1f5f9', borderRadius: 6, height: 18, overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${(bar.count / maxBar) * 100}%`,
                    height: '100%',
                    background: bar.color,
                    borderRadius: 6,
                  }}
                />
              </div>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, textAlign: 'right' }}>{bar.count}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
