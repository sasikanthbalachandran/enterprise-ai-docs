import { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { navigate } from '../router';
import { FLOWS, FLOW_BY_ID } from '../data/flows';
import { ARCH_EDGES, ARCH_NODES } from '../data/architecture';
import { ARROW_PALETTE, baseEdgeColor } from '../data/arrow-colors';
import { componentName } from '../data/flow-presentation';

export function FlowPlayer({ initialFlowId = 'F03' }: { initialFlowId?: string }) {
  const validInitial = FLOW_BY_ID[initialFlowId] ? initialFlowId : 'F03';
  const [flowId, setFlowId] = useState(validInitial);
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (validInitial !== flowId) {
      setFlowId(validInitial);
      setStepIndex(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [validInitial]);

  const flow = FLOW_BY_ID[flowId] || FLOWS[0];
  const step = flow.steps[stepIndex] || flow.steps[0];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') setStepIndex((i) => Math.min(flow.steps.length - 1, i + 1));
      if (e.key === 'ArrowLeft') setStepIndex((i) => Math.max(0, i - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [flow.steps.length]);

  const selectFlow = (id: string) => {
    navigate(`/flows?flow=${id}`);
    setFlowId(id);
    setStepIndex(0);
  };

  const stepColor = (idx: number, edgeId?: string) => {
    const edge = edgeId ? ARCH_EDGES.find((e) => e.id === edgeId) : undefined;
    return edge ? baseEdgeColor(edge) : ARROW_PALETTE[idx % ARROW_PALETTE.length];
  };

  const activeColor = stepColor(stepIndex, step.edgeId);
  const fromLabel = componentName(step.from, ARCH_NODES);
  const toLabel = componentName(step.to, ARCH_NODES);
  const isSame = step.from === step.to;
  const pct = ((stepIndex + 1) / Math.max(flow.steps.length, 1)) * 100;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

      {/* Top toolbar: Capability dropdown + manual step controls */}
      <div className="flow-controls" role="region" aria-label="Flow controls" style={{ position: 'static' }}>
        <label htmlFor="flow-select" style={{ fontSize: 12.5, fontWeight: 600, color: '#4b5563' }}>
          Capability
        </label>
        <select
          id="flow-select"
          value={flowId}
          onChange={(e) => selectFlow(e.target.value)}
          style={{
            padding: '6px 10px',
            borderRadius: 7,
            border: '1px solid #d1d5db',
            fontSize: 13,
            fontWeight: 500,
            background: '#fff',
          }}
        >
          {FLOWS.map((f) => (
            <option key={f.id} value={f.id}>{f.title}</option>
          ))}
        </select>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 'auto', flexWrap: 'wrap' }}>
          <span className="key-hint" aria-hidden="true">← / → keys</span>
          <span className="flow-progress" aria-live="polite">
            Step {stepIndex + 1} / {flow.steps.length}
          </span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
            disabled={stepIndex === 0}
          >
            <ChevronLeft size={14} /> Prev
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => setStepIndex((i) => Math.min(flow.steps.length - 1, i + 1))}
            disabled={stepIndex >= flow.steps.length - 1}
          >
            Next <ChevronRight size={14} />
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setStepIndex(0)}
            aria-label="Restart"
            disabled={stepIndex === 0}
          >
            <RotateCcw size={13} />
          </button>
        </div>
      </div>

      <section className="doc-flow-overview card" aria-label="Selected operation overview">
        <div className="doc-eyebrow">Understand the operation before its steps</div><h2>{flow.title}</h2><p>{flow.summary}</p>
        <div className="doc-flow-context"><div><strong>What starts it</strong><p>{flow.trigger}</p></div><div><strong>Expected result</strong><p>{flow.outcome}</p></div><div><strong>Scope</strong><p>{flow.environment}. This walkthrough illustrates the operation; it does not run it.</p></div></div>
      </section>

      {/* Two-section layout: LEFT = steps list, RIGHT = explanation of selected step */}
      <div className="doc-flow-browser"
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(260px, 340px) minmax(0, 1fr)',
          gap: 16,
          alignItems: 'start',
        }}
      >
        {/* LEFT: Steps list */}
        <aside className="card" style={{ padding: 12 }} aria-label="Steps">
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
              Steps
            </span>
            <span style={{ fontSize: 11.5, color: '#64748b', fontWeight: 600 }}>
              {stepIndex + 1} / {flow.steps.length}
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }} role="list">
            {flow.steps.map((s, idx) => {
              const color = stepColor(idx, s.edgeId);
              const active = idx === stepIndex;
              const sFrom = componentName(s.from, ARCH_NODES);
              const sTo = componentName(s.to, ARCH_NODES);
              return (
                <button
                  key={`${flow.id}-${idx + 1}`}
                  type="button"
                  role="listitem"
                  onClick={() => setStepIndex(idx)}
                  aria-current={active ? 'step' : undefined}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '9px 10px',
                    borderRadius: 9,
                    border: active ? `1.5px solid ${color}` : '1px solid #e2e8f0',
                    borderLeft: `3.5px solid ${active ? color : `${color}77`}`,
                    background: active ? `${color}0E` : '#ffffff',
                    cursor: 'pointer',
                    display: 'grid',
                    gridTemplateColumns: '24px minmax(0, 1fr)',
                    gap: 10,
                    alignItems: 'center',
                  }}
                >
                  <span
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 999,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 11,
                      fontWeight: 700,
                      background: active ? color : `${color}1C`,
                      color: active ? '#fff' : color,
                    }}
                  >
                    {idx + 1}
                  </span>
                  <span style={{ minWidth: 0 }}>
                    <strong style={{ display: 'block', fontSize: 13, color: '#0f172a', lineHeight: 1.25 }}>
                      {s.title}
                    </strong>
                    <span style={{ display: 'block', fontSize: 11.2, color: '#64748b', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {s.from === s.to ? `${sFrom} (internal)` : `${sFrom} → ${sTo}`}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* RIGHT: Explanation of the selected step (stays visible while scrolling steps) */}
        <section
          className="card sticky-detail-panel"
          style={{
            padding: 0,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
          }}
          aria-live="polite"
        >
          {/* Thin step progress bar */}
          <div style={{ height: 4, background: '#e2e8f0', width: '100%' }}>
            <div style={{ height: '100%', width: `${pct}%`, background: activeColor, transition: 'width 0.2s ease' }} />
          </div>

          <div className="doc-detail-body" style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: activeColor }}>
                  Step {stepIndex + 1} of {flow.steps.length}
                </span>
                <span className="chip">{flow.kind === 'runtime' ? 'Runtime flow' : flow.kind === 'checklist' ? 'Checklist' : 'Release procedure'}</span>
                {step.isInternal && <span className="chip">Internal</span>}
              </div>
              <h2 style={{ margin: 0, fontSize: 22, color: '#0f172a', letterSpacing: '-0.02em' }}>
                {step.title}
              </h2>
              <div
                style={{
                  display: 'inline-flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: 6,
                  marginTop: 8,
                  padding: '5px 11px',
                  borderRadius: 999,
                  background: `${activeColor}12`,
                  color: activeColor,
                  fontSize: 12.2,
                  fontWeight: 600,
                }}
              >
                <span>{fromLabel}</span>
                {!isSame ? (
                  <>
                    <ArrowRight size={13} aria-hidden="true" />
                    <span>{toLabel}</span>
                  </>
                ) : (
                  <span>(within component)</span>
                )}
              </div>
            </div>

            <p style={{ margin: 0, fontSize: 15, color: '#1e293b', lineHeight: 1.55 }}>
              {step.action}
            </p>

            <div className="doc-fact-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
              <div style={{ padding: '12px 14px', borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#64748b' }}>Payload</div>
                <div style={{ fontSize: 13.2, color: '#0f172a', marginTop: 4 }}>{step.payload}</div>
              </div>
              <div style={{ padding: '12px 14px', borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#64748b' }}>Authorization</div>
                <div style={{ fontSize: 13.2, color: '#0f172a', marginTop: 4 }}>{step.authBoundary}</div>
              </div>
              <div style={{ padding: '12px 14px', borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#64748b' }}>State change</div>
                <div style={{ fontSize: 13.2, color: '#0f172a', marginTop: 4 }}>{step.stateChange}</div>
              </div>
              <div style={{ padding: '12px 14px', borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#64748b' }}>Outcome</div>
                <div style={{ fontSize: 13.2, color: '#0f172a', marginTop: 4 }}>{step.observableOutcome}</div>
              </div>
            </div>

            {flow.failureBranches.length > 0 && (
              <div className="callout warn" style={{ fontSize: 12.6, padding: '10px 14px' }}>
                <strong>If it fails:</strong> {flow.failureBranches.join(' · ')}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
