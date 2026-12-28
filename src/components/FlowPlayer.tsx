import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { navigate } from '../router';
import { FLOWS, FLOW_BY_ID } from '../data/flows';
import { ARCH_EDGES, ARCH_NODES } from '../data/architecture';
import { componentName, describeFlowStep } from '../data/flow-presentation';
import { FlowStepDiagram } from './FlowStepDiagram';
import { ArchitectureCanvas } from './ArchitectureCanvas';
import { SequenceDiagram } from './SequenceDiagram';

export function FlowPlayer({ initialFlowId = 'F03' }: { initialFlowId?: string }) {
  const validInitial = FLOW_BY_ID[initialFlowId] ? initialFlowId : 'F03';
  const [flowId, setFlowId] = useState(validInitial);
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(2200);
  const [viewMode, setViewMode] = useState<'step' | 'map' | 'sequence'>('step');

  useEffect(() => {
    if (validInitial !== flowId) {
      setFlowId(validInitial);
      setStepIndex(0);
      setPlaying(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [validInitial]);

  const flow = FLOW_BY_ID[flowId] || FLOWS[0];
  const step = flow.steps[stepIndex] || flow.steps[0];
  const mode = flow.kind === 'runtime' ? viewMode : 'step';
  const presentation = describeFlowStep(step, flow.kind, ARCH_NODES, ARCH_EDGES);

  useEffect(() => {
    if (!playing) return;
    if (stepIndex >= flow.steps.length - 1) { setPlaying(false); return; }
    const timer = window.setTimeout(() => setStepIndex((idx) => idx + 1), speedMs);
    return () => window.clearTimeout(timer);
  }, [playing, speedMs, flow.steps.length, stepIndex]);

  const selectFlow = (id: string) => {
    navigate(`/flows?flow=${id}`);
    setFlowId(id);
    setStepIndex(0);
    setPlaying(false);
  };

  return (
    <div>
      <div className="flow-controls" role="region" aria-label="Flow controls">
        <span className="flow-progress" aria-live="polite">Step {stepIndex + 1}/{flow.steps.length}</span>
        <label htmlFor="flow-select" style={{ fontSize: 12.5, fontWeight: 600, color: '#4b5563' }}>
          Flow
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

        <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginLeft: 'auto', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => { setPlaying(false); setStepIndex((i) => Math.max(0, i - 1)); }}
            disabled={stepIndex === 0}
          >
            <ChevronLeft size={14} /> Prev
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm flow-play-button"
            aria-label={playing ? 'Pause flow replay' : 'Play flow replay'}
            aria-pressed={playing}
            onClick={() => {
              if (!playing && stepIndex >= flow.steps.length - 1) setStepIndex(0);
              setPlaying((p) => !p);
            }}
          >
            {playing ? <Pause size={13} /> : <Play size={13} />}
            <span>{playing ? 'Pause' : stepIndex === flow.steps.length - 1 ? 'Replay' : 'Play'}</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => { setPlaying(false); setStepIndex((i) => Math.min(flow.steps.length - 1, i + 1)); }}
            disabled={stepIndex >= flow.steps.length - 1}
          >
            Next <ChevronRight size={14} />
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => { setPlaying(false); setStepIndex(0); }}
            aria-label="Restart"
          >
            <RotateCcw size={13} />
          </button>
          <select
            aria-label="Speed"
            value={speedMs}
            onChange={(e) => setSpeedMs(Number(e.target.value))}
            style={{ padding: '5px 8px', borderRadius: 7, border: '1px solid #d1d5db', fontSize: 12 }}
          >
            <option value={3200}>0.7x</option>
            <option value={2200}>1x</option>
            <option value={1300}>1.7x</option>
          </select>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 14, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: 14 }}>
        <div style={{ maxWidth: '72ch' }}>
          <div className="flow-kind">{flow.kind === 'runtime' ? 'Runtime walkthrough' : flow.kind === 'checklist' ? 'Operator checklist' : 'Historical release procedure'}</div>
          <h2 style={{ margin: 0, fontSize: 18 }}>{flow.title}</h2>
          <p style={{ margin: '4px 0 0', fontSize: 13.5, color: '#475569' }}>{flow.summary}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 10, fontSize: 12.6, color: '#334155' }}>
            <span><strong>Trigger:</strong> {flow.trigger}</span>
            <span><strong>Outcome:</strong> {flow.outcome}</span>
          </div>
        </div>
        {flow.kind === 'runtime' && <div className="flow-view-switch" role="group" aria-label="Flow presentation">
          <button type="button" className={`chip btn-chip ${mode === 'step' ? 'active' : ''}`} aria-pressed={mode === 'step'} onClick={() => setViewMode('step')}>Step view</button>
          <button type="button" className={`chip btn-chip ${mode === 'map' ? 'active' : ''}`} aria-pressed={mode === 'map'} onClick={() => setViewMode('map')}>
            System context
          </button>
          <button type="button" className={`chip btn-chip ${mode === 'sequence' ? 'active' : ''}`} aria-pressed={mode === 'sequence'} onClick={() => setViewMode('sequence')}>
            Sequence diagram
          </button>
        </div>}
      </div>

      <div className="flow-reading-guide">{flow.kind === 'runtime' ? 'Read one operation at a time: FROM → TO names the direction of this step. A response reverses the earlier request; internal processing stays inside one component. The replay is illustrative, not live traffic.' : 'Read these as ordered operator tasks. They are not a chain of service calls, and this demo performs none of these operations.'}</div>
      <div className="arch-shell">
        {mode === 'step' ? <FlowStepDiagram key={`${flow.id}-${stepIndex}`} step={step} kind={flow.kind} playing={playing}/> : mode === 'map' ? (
          <ArchitectureCanvas
            showLensSwitch={false}
            revealNodeIds={flow.nodeIds}
            showDrawer={false}
            highlightNodeIds={flow.nodeIds}
            highlightEdgeIds={flow.edgeIds}
            activeFromId={step.from}
            activeToId={step.to}
            activeEdgeId={step.edgeId}
            animateFlow={playing}
            compact
          />
        ) : (
          <div className="card" style={{ padding: 14 }}>
            <SequenceDiagram
              steps={flow.steps.map((s) => ({
                from: componentName(s.from, ARCH_NODES),
                to: componentName(s.to, ARCH_NODES),
                label: s.title,
                isInternal: s.isInternal,
              }))}
              activeIndex={stepIndex}
              onSelectStep={(idx) => { setPlaying(false); setStepIndex(idx); }}
              title={`${flow.title} sequence diagram`}
            />
          </div>
        )}

        <aside className="drawer-panel" aria-live="polite">
          <div style={{ fontSize: 11, fontWeight: 600, color: '#4263d7', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
            Step {stepIndex + 1} of {flow.steps.length}{step.isInternal ? ' · Internal' : ''}
          </div>
          <h3 style={{ margin: '6px 0 4px', fontSize: 16.5 }}>{step.title}</h3>
          <p style={{ margin: 0, fontSize: 13.2, color: '#374151' }}>{step.action}</p>
          <ul className="drawer-kv">
            <li><strong>{flow.kind === 'runtime' ? presentation.label : 'Scope'}</strong>{presentation.from}{step.from !== step.to ? `${flow.kind === 'runtime' ? ' → ' : ', '}${presentation.to}` : ''}</li>
            <li><strong>Payload</strong>{step.payload}</li>
            <li><strong>Authorization</strong>{step.authBoundary}</li>
            <li><strong>State change</strong>{step.stateChange}</li>
            <li><strong>Outcome</strong>{step.observableOutcome}</li>
          </ul>
        </aside>
      </div>

      <div className="grid-2" style={{ marginTop: 14 }}>
        <div className="card">
          <h3 style={{ fontSize: 14.5, marginBottom: 4 }}>Steps (1 to {flow.steps.length})</h3>
          <div className="step-list" role="list">
            {flow.steps.map((s, idx) => (
              <button
                key={`${flow.id}-${idx + 1}`}
                type="button"
                className={`step-row ${idx === stepIndex ? 'active' : ''}`}
                onClick={() => { setPlaying(false); setStepIndex(idx); }}
                aria-current={idx === stepIndex ? 'step' : undefined}
              >
                <span className="step-num">{idx + 1}</span>
                <span>
                  <strong style={{ display: 'block', fontSize: 13 }}>{s.title}</strong>
                  <span style={{ fontSize: 12, color: '#6b7280' }}>
                    {componentName(s.from, ARCH_NODES)}{s.from === s.to ? ' · within component' : `${flow.kind === 'runtime' ? ' → ' : ', '}${componentName(s.to, ARCH_NODES)}`}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
        <div className="card">
          <h3 style={{ fontSize: 14.5, marginBottom: 8 }}>Failure handling</h3>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: '#4b5563', display: 'flex', flexDirection: 'column', gap: 7 }}>
            {flow.failureBranches.map((b) => <li key={b}>{b}</li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}
