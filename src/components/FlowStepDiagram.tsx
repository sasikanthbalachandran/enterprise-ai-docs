import { useId, useState } from 'react';
import { ARCH_EDGES, ARCH_NODES } from '../data/architecture';
import { baseEdgeColor } from '../data/arrow-colors';
import { describeFlowStep } from '../data/flow-presentation';
import type { FlowRecord, FlowStep } from '../data/types';
import { hrefFor } from '../router';

function titleLines(label: string) {
  const words = label.split(' ');
  const lines: string[] = [''];
  for (const word of words) {
    if ((lines[lines.length - 1] + ' ' + word).trim().length > 24) lines.push(word);
    else lines[lines.length - 1] = (lines[lines.length - 1] + ' ' + word).trim();
  }
  return lines;
}

export function FlowStepDiagram({ step, kind, playing }: { step: FlowStep; kind: FlowRecord['kind']; playing: boolean }) {
  const marker = useId().replace(/:/g, '');
  const [inspected, setInspected] = useState<string>();
  const info = describeFlowStep(step, kind, ARCH_NODES, ARCH_EDGES);
  const edge = step.edgeId ? ARCH_EDGES.find((item) => item.id === step.edgeId) : undefined;
  const arrowColor = edge ? baseEdgeColor(edge) : '#2563EB';
  const selected = ARCH_NODES.find(node => node.id === inspected);
  const node = (id: string, label: string, x: number, y = 90) => (
    <g role="button" tabIndex={0} className="step-component" aria-label={`Inspect ${label}`} onClick={() => setInspected(id)} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setInspected(id); } }}>
      <rect x={x} y={y} width={260} height={96} rx={10} fill="#fff" stroke="#b8c9e3" />
      {titleLines(label).map((line, i, lines) => <text key={i} x={x + 130} y={y + 48 - (lines.length - 1) * 10 + i * 21} textAnchor="middle" fontSize={16} fontWeight={600} fill="#202124">{line}</text>)}
    </g>
  );
  return (
    <section className="flow-step-diagram" aria-label="Current flow step">
      <div className="flow-step-heading"><span className="chip">{info.label}</span><strong>{step.title}</strong></div>
      {kind === 'runtime' ? (
        <div className="flow-step-canvas">
          <svg className="step-svg-wide" viewBox="0 40 800 162" role="group" aria-label={step.isInternal ? `${info.from}: internal processing` : `${info.from} to ${info.to}: ${info.label}`}>
            <defs><marker id={marker} viewBox="0 0 10 10" refX="8.5" refY="5" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" orient="auto"><path d="M 1 2 L 9 5 L 1 8 z" fill={arrowColor} /></marker></defs>
            {step.isInternal ? <>
              <path d="M 530 138 L 600 138 L 600 54 L 400 54 L 400 90" fill="none" stroke={arrowColor} strokeWidth={1.6} markerEnd={`url(#${marker})`} className={playing ? 'edge-active' : undefined}/>
              {node(step.from, info.from, 270)}
            </> : <>
              <path d="M 300 138 L 500 138" fill="none" stroke={arrowColor} strokeWidth={1.6} markerEnd={`url(#${marker})`} className={playing ? 'edge-active' : undefined}/>
              <text x={170} y={72} textAnchor="middle" fontSize={11} fill="#626b78">FROM</text>
              <text x={630} y={72} textAnchor="middle" fontSize={11} fill="#626b78">TO</text>
              {node(step.from, info.from, 40)}{node(step.to, info.to, 500)}
            </>}
          </svg>
          <svg className="step-svg-narrow" viewBox={step.isInternal ? '20 84 336 168' : '20 18 336 344'} role="group" aria-label={step.isInternal ? `${info.from}: internal processing` : `${info.from} to ${info.to}: ${info.label}`}>
            <defs><marker id={`${marker}-mobile`} viewBox="0 0 10 10" refX="8.5" refY="5" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" orient="auto"><path d="M 1 2 L 9 5 L 1 8 z" fill={arrowColor} /></marker></defs>
            {step.isInternal ? <>
              <path d="M 310 188 L 340 188 L 340 100 L 180 100 L 180 140" fill="none" stroke={arrowColor} strokeWidth={1.6} markerEnd={`url(#${marker}-mobile)`} className={playing ? 'edge-active' : undefined}/>
              {node(step.from, info.from, 50, 140)}
            </> : <>
              <path d="M 180 146 L 180 250" fill="none" stroke={arrowColor} strokeWidth={1.6} markerEnd={`url(#${marker}-mobile)`} className={playing ? 'edge-active' : undefined}/>
              <text x={180} y={34} textAnchor="middle" fontSize={11} fill="#626b78">FROM</text>
              <text x={180} y={235} textAnchor="middle" fontSize={11} fill="#626b78">TO</text>
              {node(step.from, info.from, 50, 50)}{node(step.to, info.to, 50, 250)}
            </>}
          </svg>
          <p>{step.isInternal ? `This step runs within ${info.from}. It is not a call to another service.` : `${info.from} → ${info.to}. Select either component to inspect its role.`}</p>
        </div>
      ) : <div className="procedure-scope"><strong>{kind === 'checklist' ? 'Inspection scope' : 'Procedure scope'}</strong><span>{info.from}{step.from !== step.to ? `, ${info.to}` : ''}</span><p>These are ordered operator tasks. No service request or automatic deployment is represented.</p></div>}
      {selected && <div className="step-component-detail" aria-live="polite"><div><strong>{selected.label}</strong><button type="button" className="btn btn-secondary btn-sm" onClick={() => setInspected(undefined)}>Close details</button></div><p>{selected.description}</p>{selected.serviceId && <a href={hrefFor(`/services/${selected.serviceId}`)}>Service reference →</a>}</div>}
    </section>
  );
}
