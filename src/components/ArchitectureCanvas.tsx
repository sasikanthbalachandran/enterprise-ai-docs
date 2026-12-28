import { useModalFocus } from './useModalFocus';
import { useEffect, useId, useMemo, useState } from 'react';
import { Download, Expand, Maximize2, X, ZoomIn, ZoomOut } from 'lucide-react';
import { architectureView, connectionBadgePoint, displayedConnections } from '../data/architecture-view';
import { componentName } from '../data/flow-presentation';
import { ARCH_EDGES, ARCH_NODES, ARCH_ZONES } from '../data/architecture';
import type { ArchEdge, ArchNode, ArchitectureLens, NodeKind } from '../data/types';
import { hrefFor } from '../router';

interface Props {
  initialLens?: ArchitectureLens;
  showLensSwitch?: boolean;
  showDrawer?: boolean;
  highlightNodeIds?: string[];
  highlightEdgeIds?: string[];
  activeFromId?: string;
  activeToId?: string;
  activeEdgeId?: string;
  compact?: boolean;
  animateFlow?: boolean;
  revealNodeIds?: string[];
}

const LENS_OPTIONS: Array<{ id: ArchitectureLens; label: string }> = [
  { id: 'logical', label: 'Logical' },
  { id: 'data-flow', label: 'Data Flow' },
  { id: 'security', label: 'Security' },
  { id: 'deployment', label: 'Deployment' },
];

const KIND_LABELS: Record<NodeKind, string> = {
  browser: 'CLIENT',
  service: 'SERVICE',
  identity: 'IDENTITY',
  queue: 'QUEUE',
  database: 'STORE',
  source: 'SOURCE',
  model: 'MODEL',
  platform: 'PLATFORM',
  storage: 'STORAGE',
};

function edgePath(edge: ArchEdge, reverse = false): string {
  if (edge.points && edge.points.length >= 2) {
    return (reverse ? [...edge.points].reverse() : edge.points).map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ');
  }
  const from = ARCH_NODES.find((n) => n.id === (reverse ? edge.to : edge.from));
  const to = ARCH_NODES.find((n) => n.id === (reverse ? edge.from : edge.to));
  if (!from || !to) return '';
  return `M ${from.x + from.w / 2} ${from.y + from.h / 2} L ${to.x + to.w / 2} ${to.y + to.h / 2}`;
}

export function ArchitectureCanvas({
  initialLens = 'logical',
  showLensSwitch = true,
  showDrawer = true,
  highlightNodeIds,
  highlightEdgeIds,
  activeFromId,
  activeToId,
  activeEdgeId,
  compact = false,
  animateFlow = false,
  revealNodeIds,
}: Props) {
  const instanceId = useId().replace(/:/g, '');
  const [lens, setLens] = useState<ArchitectureLens>(initialLens);
  const [zoom, setZoom] = useState<number>(1);
  const [selectedId, setSelectedId] = useState<string>('query');
  const [inspecting, setInspecting] = useState(false);
  const selectNode = (id: string) => { setSelectedId(id); setInspecting(true); };
  const [expanded, setExpanded] = useState<boolean>(false);
  const [showAllConnections, setShowAllConnections] = useState(false);

  const modalRef = useModalFocus(expanded);

  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExpanded(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [expanded]);

  const isFlowMode = Boolean(highlightNodeIds && highlightNodeIds.length > 0);
  const { nodes: visibleNodes, edges: visibleEdges } = useMemo(
    () => architectureView(ARCH_NODES, ARCH_EDGES, lens, revealNodeIds, isFlowMode),
    [lens, revealNodeIds, isFlowMode]
  );
  const visibleSelectedId = visibleNodes.some(node => node.id === selectedId) ? selectedId : visibleNodes[0]?.id;
  const selectedNode: ArchNode | undefined = visibleNodes.find(node => node.id === visibleSelectedId);
  const connections = visibleEdges.filter(edge => edge.from === visibleSelectedId || edge.to === visibleSelectedId);
  const renderedEdges = displayedConnections(visibleEdges, visibleSelectedId, showAllConnections, isFlowMode, activeEdgeId && (!highlightEdgeIds || highlightEdgeIds.includes(activeEdgeId)) ? activeEdgeId : undefined);
  const badgePositions = new Map<string, [number, number]>();
  if (!isFlowMode && !showAllConnections) {
    for (const edge of renderedEdges) {
      const point = connectionBadgePoint(edge, [...badgePositions.values()]);
      if (point) badgePositions.set(edge.id, point);
    }
  }

  const baseUrl = import.meta.env.BASE_URL;

  const isNodeActive = (id: string) =>
    isFlowMode ? id === activeFromId || id === activeToId : showAllConnections || id === visibleSelectedId || connections.some(edge => edge.from === id || edge.to === id);

  const isNodeFocal = (id: string) => id === activeFromId || id === activeToId;

  const isEdgeHighlighted = (edge: ArchEdge) => {
    if (!isFlowMode) return edge.from === visibleSelectedId || edge.to === visibleSelectedId;
    return edge.id === activeEdgeId;
  };

  const renderSvg = (idPrefix: string, currentZoom: number) => (
    <svg
      viewBox="0 0 1200 724"
      style={{
        width: `${currentZoom * 100}%`,
        minWidth: currentZoom > 1 ? undefined : 0,
        height: 'auto',
        display: 'block',
      }}
      role="group"
      aria-label="Enterprise AI system architecture map"
    >
      <defs>
        <marker id={`${idPrefix}-gray`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#9ca3af" />
        </marker>
        <marker id={`${idPrefix}-accent`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#4263d7" />
        </marker>
      </defs>

      {/* Quiet minimal zone frames */}
      {ARCH_ZONES.filter(zone => visibleNodes.some(node => node.zone === zone.id)).map((z) => (
        <g key={z.id}>
          <rect
            x={z.x}
            y={z.y}
            width={z.w}
            height={z.h}
            rx={10}
            fill="#f9fafb"
            stroke="#e5e7eb"
            strokeWidth={1}
          />
          <text
            x={z.x + 14}
            y={z.y + 18}
            fontSize={9.5}
            fontWeight={600}
            fill="#6b7280"
            letterSpacing="0.06em"
          >
            {z.label}
          </text>
        </g>
      ))}

      {/* Clean neutral / cobalt edges (no overlapping floating pills!) */}
      {renderedEdges.map((edge) => {
        const highlighted = isEdgeHighlighted(edge);
        const opacity = highlighted ? 1 : 0.4;
        const badge = badgePositions.get(edge.id);
        const number = connections.findIndex(item => item.id === edge.id) + 1;
        const reverse = isFlowMode && highlighted && activeFromId === edge.to && activeToId === edge.from;

        return (
          <g key={edge.id}>
          <path
            data-edge-id={edge.id}
            data-from={reverse ? edge.to : edge.from}
            data-to={reverse ? edge.from : edge.to}
            d={edgePath(edge, reverse)}
            fill="none"
            stroke={highlighted ? '#4263d7' : '#9ca3af'}
            strokeWidth={highlighted ? 2.4 : 1.3}
            strokeDasharray={!highlighted && edge.dashed ? '4 4' : undefined}
            markerEnd={`url(#${idPrefix}-${highlighted ? 'accent' : 'gray'})`}
            opacity={opacity}
            className={isFlowMode && highlighted && animateFlow ? 'edge-active' : undefined}
          >
            <title>{`${componentName(reverse ? edge.to : edge.from, ARCH_NODES)} → ${componentName(reverse ? edge.from : edge.to, ARCH_NODES)}: ${edge.label}`}</title>
          </path>
          {badge && <g pointerEvents="none" aria-hidden="true"><circle cx={badge[0]} cy={badge[1]} r={8} fill="#fff" stroke="#4263d7"/><text x={badge[0]} y={badge[1] + 3} textAnchor="middle" fontSize={9} fontWeight={700} fill="#304e9a">{number}</text></g>}
          </g>
        );
      })}

      {/* Minimalist white nodes */}
      {visibleNodes.map((node) => {
        const selected = visibleSelectedId === node.id && (!isFlowMode || inspecting);
        const focal = isFlowMode && isNodeFocal(node.id);
        const active = isNodeActive(node.id);
        const portLabel = lens === 'deployment' && node.portCloud ? node.portCloud : node.portLocal;

        return (
          <g
            key={node.id}
            className="arch-node"
            data-node-id={node.id}
            role="button"
            tabIndex={0}
            aria-pressed={selected}
            aria-label={`${node.label}: ${node.subtitle}`}
            opacity={active ? 1 : 0.5}
            onClick={() => selectNode(node.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                selectNode(node.id);
              }
            }}
          >
            <rect
              x={node.x}
              y={node.y}
              width={node.w}
              height={node.h}
              rx={8}
              fill={selected || focal ? '#eef2ff' : '#ffffff'}
              stroke={selected || focal ? '#4263d7' : '#d1d5db'}
              strokeWidth={selected || focal ? 2 : 1.1}
            />
            <text
              x={node.x + 12}
              y={node.y + 22}
              fontSize={9}
              fontWeight={600}
              fill="#6b7280"
              letterSpacing="0.05em"
            >
              {KIND_LABELS[node.kind]}
            </text>
            {portLabel && (
              <text
                x={node.x + node.w - 12}
                y={node.y + 22}
                textAnchor="end"
                fontSize={9}
                fontWeight={500}
                fill="#6b7280"
              >
                {portLabel}
              </text>
            )}
            <text x={node.x + 12} y={node.y + 45} fontSize={12.5} fontWeight={600} fill="#111827">
              {node.label}
            </text>
            <text x={node.x + 12} y={node.y + 63} fontSize={10.2} fontWeight={400} fill="#6b7280">
              {node.subtitle}
            </text>
          </g>
        );
      })}
    </svg>
  );

  const renderDetails = () =>
    selectedNode && (
      <>
        <div style={{ fontSize: 10.5, fontWeight: 600, color: '#6b7280', letterSpacing: '0.06em' }}>
          {KIND_LABELS[selectedNode.kind]}
        </div>
        <h3 style={{ margin: '3px 0 0', fontSize: 16.5, color: '#111827' }}>{selectedNode.label}</h3>
        <p style={{ fontSize: 13, color: '#4b5563', margin: '8px 0 0' }}>{selectedNode.description}</p>
        <ul className="drawer-kv">
          <li><strong>Owner</strong>{selectedNode.owner}</li>
          <li><strong>Security boundary</strong>{selectedNode.securityBoundary}</li>
          {selectedNode.portLocal && <li><strong>Local port</strong><code>{selectedNode.portLocal}</code></li>}
          {selectedNode.portCloud && <li><strong>Cloud role / port</strong><code>{selectedNode.portCloud}</code></li>}
        </ul>
        {!isFlowMode && <div className="connection-list"><h4>Connections in this view</h4>{connections.length ? connections.map((edge, index) => {
          const otherId = edge.from === selectedNode.id ? edge.to : edge.from;
          const other = visibleNodes.find(node => node.id === otherId);
          return <button key={edge.id} type="button" onClick={() => selectNode(otherId)}><strong><span className="connection-number">{index + 1}</span>{edge.from === selectedNode.id ? selectedNode.label : other?.label} → {edge.from === selectedNode.id ? other?.label : selectedNode.label}</strong><span>{edge.label} · {edge.kind === 'queue' ? 'MESSAGE DIRECTION' : edge.kind.toUpperCase()}</span></button>;
        }) : <p>No direct connections in this view. Select another lens or reveal the next layer.</p>}</div>}
        {selectedNode.serviceId && (
          <div style={{ marginTop: 14 }}>
            <a
              className="btn btn-secondary btn-sm"
              style={{ width: '100%', justifyContent: 'center' }}
              href={hrefFor(`/services/${selectedNode.serviceId}`)}
              onClick={() => setExpanded(false)}
            >
              Service reference
            </a>
          </div>
        )}
      </>
    );

  return (
    <>
      <div className={`arch-shell ${showDrawer ? '' : 'no-drawer'}`}>
        <div className="arch-canvas-card">
          <div className="arch-toolbar">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, alignItems: 'center' }}>
              {showLensSwitch && !isFlowMode && LENS_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`chip btn-chip ${lens === opt.id ? 'active' : ''}`}
                  aria-pressed={lens === opt.id}
                  onClick={() => setLens(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
              {isFlowMode && (
                <span style={{ fontSize: 12, fontWeight: 500, color: '#4b5563' }}>
                  Active flow path highlighted
                </span>
              )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <button type="button" className="btn btn-secondary btn-sm" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.1).toFixed(2))))}>
                <ZoomOut size={13} />
              </button>
              <span style={{ fontSize: 12, fontWeight: 500, minWidth: 38, textAlign: 'center', color: '#4b5563' }}>
                {Math.round(zoom * 100)}%
              </span>
              <button type="button" className="btn btn-secondary btn-sm" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(1.8, Number((z + 0.1).toFixed(2))))}>
                <ZoomIn size={13} />
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setZoom(1)}>
                <Maximize2 size={13} /> Fit
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setExpanded(true)}>
                <Expand size={13} /> Expand
              </button>
              {!compact && (
                <a className="btn btn-secondary btn-sm" href={`${baseUrl}architecture/07-enterprise-ai-end-to-end.svg`} download="07-enterprise-ai-end-to-end.svg">
                  <Download size={13} /> Historical SVG
                </a>
              )}
            </div>
          </div>

          {!isFlowMode && <div className="arch-view-note">{lens === 'data-flow' ? 'Logical data dependencies: Browser User → UI Workspace. Cloud routing is collapsed; see Deployment for the recorded CloudFront → ALB → nginx path.' : lens === 'deployment' ? 'Recorded cloud topology, not current health. Local development uses the UI dev proxy. Containers share task networking and IAM.' : 'This is a dependency map. API and database arrows point from caller to target; queue arrows show message delivery. Crossings are not junctions. Use Flow Explorer for execution order.'}</div>}
          {isFlowMode && <div className="arch-view-note">Select a component for its details. Use the step list or sequence arrows to change the replay step.</div>}
          {!isFlowMode && <div className="connection-focus"><span>Connections for <strong>{selectedNode?.label}</strong></span><label><input type="checkbox" checked={showAllConnections} onChange={event => setShowAllConnections(event.target.checked)}/> Show all connections</label></div>}
          {isFlowMode && <div className="connection-focus"><strong>{activeFromId === activeToId ? `Within ${ARCH_NODES.find(node => node.id === activeFromId)?.label}` : `${ARCH_NODES.find(node => node.id === activeFromId)?.label} → ${ARCH_NODES.find(node => node.id === activeToId)?.label}`}</strong><span>{activeFromId === activeToId ? 'Internal processing; no network arrow.' : 'Only the current step arrow is drawn.'}</span></div>}
          <div className="arch-viewport" role="region" aria-label="Architecture diagram">
            {renderSvg(`${instanceId}-map`, zoom)}
          </div>

          <div className="arch-legend">
            <span className="legend-item"><span className="legend-line" style={{ background: '#4263d7' }} />Active / selected path</span>
            <span className="legend-item"><span className="legend-line" style={{ background: '#9ca3af' }} />Connected dependency</span>
            <span className="legend-item">Numbers match the connection list. Other components remain selectable.</span>
          </div>
          {!showDrawer && inspecting && !expanded && selectedNode && <section className="component-inspector" aria-label="Selected component details" aria-live="polite"><div className="component-inspector-header"><strong>Component details</strong><button type="button" className="btn btn-secondary btn-sm" aria-label="Close component details" onClick={() => setInspecting(false)}><X size={14}/></button></div>{renderDetails()}</section>}
        </div>

        {showDrawer && selectedNode && (
          <aside className="drawer-panel" aria-live="polite">
            {renderDetails()}
          </aside>
        )}
      </div>

      {expanded && (
        <div ref={modalRef} className="diagram-modal-backdrop" role="dialog" aria-label="Expanded system architecture" aria-modal="true" onClick={() => setExpanded(false)}>
          <div className="diagram-modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="diagram-modal-header">
              <strong style={{ fontSize: 15 }}>System Architecture</strong>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {showLensSwitch && !isFlowMode && LENS_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`chip btn-chip ${lens === opt.id ? 'active' : ''}`}
                    aria-pressed={lens === opt.id}
                    onClick={() => setLens(opt.id)}
                  >
                    {opt.label}
                  </button>
                ))}
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setExpanded(false)}>
                  <X size={14} /> Close
                </button>
              </div>
            </div>
            <div className="diagram-modal-body">
              <div className="diagram-modal-canvas">{renderSvg(`${instanceId}-modal`, zoom)}</div>
              <aside className="diagram-modal-side" aria-live="polite">{renderDetails()}</aside>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
