import { useId, useMemo, useState } from 'react';
import { ARROW_PALETTE, colorMarkerKey } from '../data/arrow-colors';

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

  // Assign distinct matching colors per caller->target route so multiple incoming arrows stay easy to distinguish
  const stepColors = useMemo(() => {
    const routeColor = new Map<string, string>();
    let nextIdx = 0;
    return steps.map((s) => {
      const key = `${s.from}->${s.to}`;
      if (!routeColor.has(key)) {
        routeColor.set(key, ARROW_PALETTE[nextIdx % ARROW_PALETTE.length]);
        nextIdx += 1;
      }
      return routeColor.get(key) || accentColor;
    });
  }, [steps, accentColor]);

  const uniqueColors = useMemo(() => Array.from(new Set([...stepColors, accentColor])), [stepColors, accentColor]);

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
          {uniqueColors.map((hex) => (
            <marker
              key={hex}
              id={`${markerId}-m-${colorMarkerKey(hex)}`}
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerUnits="userSpaceOnUse"
              markerWidth="8"
              markerHeight="8"
              orient="auto"
            >
              <path d="M 1 2 L 9 5 L 1 8 z" fill={hex} />
            </marker>
          ))}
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
          const stroke = stepColors[idx] || accentColor;
          const rowMarker = `${markerId}-m-${colorMarkerKey(stroke)}`;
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
                  fill={stroke}
                  fillOpacity={0.09}
                />
              )}

              {isSelf ? (
                <>
                  <path
                    d={`M ${x1} ${y - 6} L ${x1 + 36} ${y - 6} L ${x1 + 36} ${y + 10} L ${x1 + 4} ${y + 10}`}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={isActive ? 1.55 : 1.15}
                    strokeDasharray="3 3"
                    markerEnd={`url(#${rowMarker})`}
                  />
                  <text
                    x={x1 + 44}
                    y={y + 4}
                    fontSize={10.5}
                    fontWeight={isActive ? 700 : 500}
                    fill={isActive ? stroke : '#334155'}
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
                    strokeWidth={isActive ? 1.55 : 1.15}
                    strokeDasharray={s.isInternal ? '4 3' : undefined}
                    markerEnd={`url(#${rowMarker})`}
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
                    fill={isActive ? stroke : '#334155'}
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
