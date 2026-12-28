import { useId, useMemo, useState } from 'react';

export interface SeqStep {
  from: string;
  to: string;
  label: string;
  isInternal?: boolean;
}

interface Props {
  steps: SeqStep[];
  activeIndex?: number;
  onSelectStep?: (idx: number) => void;
  accentColor?: string;
  title?: string;
}

export function SequenceDiagram({
  steps,
  activeIndex,
  onSelectStep,
  accentColor = '#4263d7',
  title = 'Sequence Diagram',
}: Props) {
  const markerId = useId().replace(/:/g, '');
  const [localIndex, setLocalIndex] = useState(0);
  const selectedIndex = Math.min(activeIndex ?? localIndex, Math.max(steps.length - 1, 0));
  const select = (index: number) => { setLocalIndex(index); onSelectStep?.(index); };
  const selected = steps[selectedIndex];
  const actors = useMemo(() => {
    const out: string[] = [];
    for (const s of steps) {
      if (!out.includes(s.from)) out.push(s.from);
      if (!out.includes(s.to)) out.push(s.to);
    }
    return out;
  }, [steps]);

  const colW = Math.max(150, Math.min(220, 1080 / Math.max(actors.length, 1)));
  const padX = 36;
  const width = padX * 2 + Math.max(actors.length - 1, 1) * colW + 140;
  const headH = 56;
  const rowH = 44;
  const height = headH + steps.length * rowH + 34;

  const xOf = (actor: string) => padX + 70 + actors.indexOf(actor) * colW;

  return (
    <div className="sequence-diagram" role="region" aria-label={title}>
      <p className="sequence-help">Select a numbered arrow row to inspect the full step. Use Tab and Enter or Space with the keyboard.</p>
      <div className="seq-wrap">
      <svg
        role="group"
        aria-label={`${title} selectable steps`}
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: '100%', minWidth: Math.min(width, 640), height: 'auto', display: 'block' }}
      >
        <defs>
          <marker id={`${markerId}-arr`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b" />
          </marker>
          <marker id={`${markerId}-arr-act`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill={accentColor} />
          </marker>
        </defs>

        {/* Lifelines & actor headers */}
        {actors.map((actor) => {
          const cx = xOf(actor);
          const boxW = Math.min(colW - 14, Math.max(106, actor.length * 7 + 22));
          return (
            <g key={actor}>
              <line
                x1={cx}
                y1={headH - 6}
                x2={cx}
                y2={height - 16}
                stroke="#cbd5e1"
                strokeWidth={1.3}
                strokeDasharray="4 4"
              />
              <rect
                x={cx - boxW / 2}
                y={12}
                width={boxW}
                height={34}
                rx={8}
                fill="#ffffff"
                stroke="#cbd5e1"
                strokeWidth={1.2}
              />
              <text
                x={cx}
                y={33}
                textAnchor="middle"
                fontSize={11.5}
                fontWeight={600}
                fill="#111827"
              >
                {actor.length > 20 ? `${actor.slice(0, 18)}…` : actor}
              </text>
            </g>
          );
        })}

        {/* Ordered messages */}
        {steps.map((s, idx) => {
          const y = headH + 22 + idx * rowH;
          const x1 = xOf(s.from);
          const x2 = xOf(s.to);
          const isSelf = x1 === x2;
          const isActive = selectedIndex === idx;
          const stroke = isActive ? accentColor : '#64748b';
          const shortLabel = s.label.length > 52 ? `${s.label.slice(0, 49)}…` : s.label;

          return (
            <g
              key={`${idx}-${s.from}-${s.to}`}
              className="sequence-step"
              role="button"
              tabIndex={0}
              aria-label={`Step ${idx + 1}: ${s.label}`}
              aria-pressed={isActive}
              data-step-index={idx}
              style={{ cursor: 'pointer' }}
              onClick={() => select(idx)}
              onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); select(idx); } }}
            >
              <rect className="sequence-hit-area" x={10} y={y - 21} width={width - 20} height={42} fill="transparent"/>
              {isActive && (
                <rect
                  x={10}
                  y={y - 20}
                  width={width - 20}
                  height={36}
                  rx={7}
                  fill={accentColor}
                  fillOpacity={0.07}
                />
              )}

              {isSelf ? (
                <>
                  <path
                    d={`M ${x1} ${y - 6} L ${x1 + 36} ${y - 6} L ${x1 + 36} ${y + 10} L ${x1 + 4} ${y + 10}`}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={isActive ? 2.1 : 1.4}
                    strokeDasharray="3 3"
                    markerEnd={`url(#${isActive ? `${markerId}-arr-act` : `${markerId}-arr`})`}
                  />
                  <text
                    x={x1 + 44}
                    y={y + 4}
                    fontSize={10.5}
                    fontWeight={isActive ? 700 : 500}
                    fill={isActive ? accentColor : '#334155'}
                  >
                    {idx + 1}. {shortLabel}
                  </text>
                </>
              ) : (
                <>
                  <line
                    x1={x1}
                    y1={y + 2}
                    x2={x2}
                    y2={y + 2}
                    stroke={stroke}
                    strokeWidth={isActive ? 2.2 : 1.4}
                    strokeDasharray={s.isInternal ? '4 3' : undefined}
                    markerEnd={`url(#${isActive ? `${markerId}-arr-act` : `${markerId}-arr`})`}
                  />
                  <rect
                    x={(x1 + x2) / 2 - Math.min(200, shortLabel.length * 3.05 + 18)}
                    y={y - 16}
                    width={Math.min(400, shortLabel.length * 6.1 + 36)}
                    height={16}
                    rx={4}
                    fill={isActive ? '#ffffff' : '#f8fafc'}
                  />
                  <text
                    x={(x1 + x2) / 2}
                    y={y - 4.5}
                    textAnchor="middle"
                    fontSize={10.3}
                    fontWeight={isActive ? 700 : 500}
                    fill={isActive ? accentColor : '#334155'}
                  >
                    {idx + 1}. {shortLabel}
                  </text>
                </>
              )}
            </g>
          );
        })}
      </svg>
      </div>
      {selected && <div className="sequence-selection" aria-live="polite"><strong>Step {selectedIndex + 1} of {steps.length}</strong><span>{selected.from} → {selected.to}{selected.isInternal ? ' · internal' : ''}</span><p>{selected.label}</p></div>}
    </div>
  );
}
