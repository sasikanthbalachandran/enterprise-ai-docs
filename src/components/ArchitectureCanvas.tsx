import { useModalFocus } from './useModalFocus';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Download, Expand, Maximize2, X, ZoomIn, ZoomOut } from 'lucide-react';
import { architectureView, connectionBadgePoint, displayedConnections } from '../data/architecture-view';
import { assignDistinctEdgeColors, baseEdgeColor, colorMarkerKey } from '../data/arrow-colors';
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

// Matte layer colors keep component grouping visible without competing with arrows.
const LAYER_COLORS: Record<string, { fill: string; frame: string; stroke: string; label: string }> = {
  'zone-edge': { fill: '#edf3fa', frame: '#f7f9fc', stroke: '#c4d2e3', label: '#405a78' },
  'zone-sources': { fill: '#f6f1e7', frame: '#fbf9f4', stroke: '#d9ceb7', label: '#746044' },
  'zone-services': { fill: '#f0edf7', frame: '#f9f7fc', stroke: '#d0c8e0', label: '#605078' },
  'zone-ingestion': { fill: '#faeee5', frame: '#fdf8f4', stroke: '#e2cbb8', label: '#805b40' },
  'zone-data': { fill: '#eaf4f1', frame: '#f5faf8', stroke: '#bfd7ce', label: '#40695b' },
  'zone-support': { fill: '#eef1f4', frame: '#f8f9fb', stroke: '#cbd2db', label: '#526173' },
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
  const [fitMode, setFitMode] = useState<'fit' | 'fill'>('fit');
  const [selectedId, setSelectedId] = useState<string>('query');
  const [inspecting, setInspecting] = useState(false);
  const selectNode = (id: string) => { setSelectedId(id); setInspecting(true); };
  const [expanded, setExpanded] = useState<boolean>(false);
  const [showAllConnections, setShowAllConnections] = useState(false);

  const [hoveredEdgeId, setHoveredEdgeId] = useState<string>();
  const [focusedEdgeId, setFocusedEdgeId] = useState<string>();
  const [pinnedEdgeId, setPinnedEdgeId] = useState<string>();
  const [connectionKind, setConnectionKind] = useState('all');
  const [showReferences, setShowReferences] = useState(false);
  useEffect(() => { setHoveredEdgeId(undefined); setFocusedEdgeId(undefined); setPinnedEdgeId(undefined); }, [lens, selectedId, connectionKind, showAllConnections, expanded, activeEdgeId]);
  const modalRef = useModalFocus(expanded);
  const ownsFullscreen = useRef(false);
  const fullscreenRequest = useRef(0);
  const modalCanvasRef = useRef<HTMLDivElement>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });
  const closeExpanded = useCallback(() => {
    fullscreenRequest.current += 1;
    setExpanded(false);
    if (ownsFullscreen.current && document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    ownsFullscreen.current = false;
  }, []);
  const openFullscreen = () => {
    setFitMode('fill'); setZoom(1); setConnectionKind('all'); setExpanded(true);
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      ownsFullscreen.current = true;
      const request = ++fullscreenRequest.current;
      void document.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(() => {
        if (request !== fullscreenRequest.current && document.fullscreenElement === document.documentElement) void document.exitFullscreen().catch(() => {});
      }).catch(() => { if (request === fullscreenRequest.current) ownsFullscreen.current = false; });
    }
  };
  useEffect(() => {
    const onFullscreenChange = () => {
      if (ownsFullscreen.current && !document.fullscreenElement) { ownsFullscreen.current = false; setExpanded(false); }
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => {
      fullscreenRequest.current += 1;
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      if (ownsFullscreen.current && document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    };
  }, []);

  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeExpanded();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [expanded, closeExpanded]);

  useEffect(() => {
    if (!expanded || !modalCanvasRef.current) return;
    const canvas = modalCanvasRef.current;
    const measure = () => {
      const style = getComputedStyle(canvas);
      setCanvasSize({ width: canvas.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight), height: canvas.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom) });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(canvas); measure();
    return () => observer.disconnect();
  }, [expanded, fitMode]);

  const isFlowMode = Boolean(highlightNodeIds && highlightNodeIds.length > 0);
  const { nodes: visibleNodes, edges: visibleEdges } = useMemo(
    () => architectureView(ARCH_NODES, ARCH_EDGES, lens, revealNodeIds, isFlowMode),
    [lens, revealNodeIds, isFlowMode]
  );
  const visibleSelectedId = visibleNodes.some(node => node.id === selectedId) ? selectedId : visibleNodes[0]?.id;
  const selectedNode: ArchNode | undefined = visibleNodes.find(node => node.id === visibleSelectedId);
  const connections = visibleEdges.filter(edge => edge.from === visibleSelectedId || edge.to === visibleSelectedId);
  const candidateEdges = displayedConnections(visibleEdges, visibleSelectedId, showAllConnections, isFlowMode, activeEdgeId && (!highlightEdgeIds || highlightEdgeIds.includes(activeEdgeId)) ? activeEdgeId : undefined);
  const renderedEdges = candidateEdges.filter(edge => isFlowMode || (expanded && fitMode === 'fill') || connectionKind === 'all' || edge.kind === connectionKind);
  const inspectedEdge = renderedEdges.find(edge => edge.id === (hoveredEdgeId ?? focusedEdgeId ?? pinnedEdgeId));
  const inspectionReverse = Boolean(isFlowMode && inspectedEdge && activeFromId === inspectedEdge.to && activeToId === inspectedEdge.from);
  const inspectionFrom = inspectedEdge && (inspectionReverse ? inspectedEdge.to : inspectedEdge.from);
  const inspectionTo = inspectedEdge && (inspectionReverse ? inspectedEdge.from : inspectedEdge.to);
  const flowContextEdges = useMemo(
    () => (isFlowMode ? visibleEdges.filter((edge) => (!highlightEdgeIds || highlightEdgeIds.includes(edge.id)) && edge.id !== activeEdgeId) : []),
    [isFlowMode, visibleEdges, highlightEdgeIds, activeEdgeId]
  );
  const edgeColors = useMemo(
    () => assignDistinctEdgeColors(isFlowMode ? visibleEdges.filter((e) => !highlightEdgeIds || highlightEdgeIds.includes(e.id)) : showAllConnections ? visibleEdges : connections),
    [isFlowMode, visibleEdges, highlightEdgeIds, showAllConnections, renderedEdges, connections]
  );
  const inspectionColor = inspectedEdge ? edgeColors.get(inspectedEdge.id) || baseEdgeColor(inspectedEdge) : '#2563EB';
  const uniqueColors = useMemo(
    () => Array.from(new Set([...renderedEdges.map((edge) => edgeColors.get(edge.id) || baseEdgeColor(edge)), ...flowContextEdges.map((edge) => edgeColors.get(edge.id) || baseEdgeColor(edge)), '#9ca3af', '#4263d7', '#94a3b8', inspectionColor])),
    [renderedEdges, flowContextEdges, edgeColors, inspectionColor]
  );
  const badgePositions = new Map<string, [number, number]>();
  if (!isFlowMode && !showAllConnections) {
    for (const edge of renderedEdges) {
      const point = connectionBadgePoint(edge, [...badgePositions.values()]);
      if (point) badgePositions.set(edge.id, point);
    }
  }

  const baseUrl = import.meta.env.BASE_URL;

  const isNodeActive = (id: string) =>
    isFlowMode ? id === activeFromId || id === activeToId : id === visibleSelectedId || renderedEdges.some(edge => edge.from === id || edge.to === id);

  const isNodeFocal = (id: string) => id === activeFromId || id === activeToId;

  const isEdgeHighlighted = (edge: ArchEdge) => {
    if (!isFlowMode) return edge.from === visibleSelectedId || edge.to === visibleSelectedId;
    return edge.id === activeEdgeId;
  };

  const renderSvg = (idPrefix: string, currentZoom: number, inModal = false) => {
    const fittedScale = Math.min(canvasSize.width / 1200, canvasSize.height / 916);
    const svgStyle =
      fitMode === 'fill' && inModal
        ? {
            width: fittedScale > 0 ? `${1200 * fittedScale * currentZoom}px` : '100%',
            height: fittedScale > 0 ? `${916 * fittedScale * currentZoom}px` : '100%',
            flexShrink: 0,
            display: 'block',
            margin: '0 auto',
          }
        : {
            width: `${currentZoom * 100}%`,
            maxWidth: currentZoom <= 1 && inModal ? '100%' : undefined,
            maxHeight: currentZoom <= 1 && inModal ? 'calc(100vh - 76px)' : undefined,
            minWidth: currentZoom > 1 ? undefined : 0,
            height: 'auto',
            display: 'block',
            margin: inModal ? '0 auto' : undefined,
          };

    return (
    <svg
      viewBox="0 0 1200 916"
      preserveAspectRatio="xMidYMid meet"
      style={svgStyle}
      role="group"
      aria-label="Enterprise AI system architecture map"
      onMouseLeave={() => setHoveredEdgeId(undefined)}
    >
      <defs>
        {uniqueColors.map((hex) => (
          <marker
            key={hex}
            id={`${idPrefix}-m-${colorMarkerKey(hex)}`}
            viewBox="0 0 10 10"
            refX="8.5"
            refY="5"
            markerUnits="userSpaceOnUse"
            markerWidth="8"
            markerHeight="8"
            orient="auto-start-reverse"
          >
            <path d="M 1 2 L 9 5 L 1 8 z" fill={hex} />
          </marker>
        ))}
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
            fill={LAYER_COLORS[z.id]?.frame || z.fill}
            stroke={LAYER_COLORS[z.id]?.stroke || z.stroke}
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

      {/* Faint context paths for the rest of the selected flow so the full flow reads as one connected diagram */}
      {flowContextEdges.map((edge) => {
        const edgeColor = edgeColors.get(edge.id) || baseEdgeColor(edge);
        return (
          <path
            key={`ctx-${edge.id}`}
            d={edgePath(edge)}
            fill="none"
            stroke={edgeColor}
            strokeWidth={1.0}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="4 4"
            markerEnd={`url(#${idPrefix}-m-${colorMarkerKey(edgeColor)})`}
            opacity={0.28}
          >
            <title>{`${componentName(edge.from, ARCH_NODES)} → ${componentName(edge.to, ARCH_NODES)}: ${edge.label}`}</title>
          </path>
        );
      })}

      {/* Distinct matching colors for visible arrows so incoming/outgoing paths stay easy to trace */}
      {[...renderedEdges].sort((a, b) => Number(a.id === inspectedEdge?.id) - Number(b.id === inspectedEdge?.id)).map((edge) => {
        const highlighted = isEdgeHighlighted(edge);
        const edgeColor = edgeColors.get(edge.id) || baseEdgeColor(edge);
        const inspectingEdge = inspectedEdge?.id === edge.id;
        const strokeColor = edgeColor;
        const opacity = inspectedEdge ? inspectingEdge ? 1 : 0.45 : 1;
        const badge = badgePositions.get(edge.id);
        const reference = `C${connections.findIndex(item => item.id === edge.id) + 1}`;
        const reverse = isFlowMode && highlighted && activeFromId === edge.to && activeToId === edge.from;

        return (
          <g key={edge.id} className="arch-connection" data-inspected={inspectingEdge || undefined}
            role="button" tabIndex={0} aria-pressed={pinnedEdgeId === edge.id}
            aria-label={componentName(reverse ? edge.to : edge.from, ARCH_NODES) + ' → ' + componentName(reverse ? edge.from : edge.to, ARCH_NODES) + ': ' + edge.label}
            onMouseEnter={() => setHoveredEdgeId(edge.id)} onMouseLeave={() => setHoveredEdgeId(undefined)}
            onFocus={() => setFocusedEdgeId(edge.id)} onBlur={() => setFocusedEdgeId(undefined)}
            onClick={() => setPinnedEdgeId(pinnedEdgeId === edge.id ? undefined : edge.id)}
            onKeyDown={event => {
              if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setPinnedEdgeId(pinnedEdgeId === edge.id ? undefined : edge.id); }
              if (event.key === 'Escape') { event.stopPropagation(); setPinnedEdgeId(undefined); setFocusedEdgeId(undefined); setHoveredEdgeId(undefined); }
            }}>
          <title>{`${componentName(reverse ? edge.to : edge.from, ARCH_NODES)} → ${componentName(reverse ? edge.from : edge.to, ARCH_NODES)}: ${edge.label}`}</title>
          {/* Give straight SVG arrows a nonzero focus box without intercepting the pointer. */}
          {edge.points?.[0] && <rect x={edge.points[0][0] - 7} y={edge.points[0][1] - 7} width={14} height={14} fill="none" pointerEvents="none"/>}
          <path d={edgePath(edge, reverse)} fill="none" stroke="transparent" strokeWidth={14} pointerEvents="stroke" />
          <path
            data-edge-id={edge.id}
            data-from={reverse ? edge.to : edge.from}
            data-to={reverse ? edge.from : edge.to}
            d={edgePath(edge, reverse)}
            fill="none"
            stroke={strokeColor}
            strokeWidth={inspectingEdge ? 3 : isFlowMode && highlighted ? 1.8 : 1.1}
            pointerEvents="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={!highlighted && edge.dashed ? '4 4' : undefined}
            markerEnd={`url(#${idPrefix}-m-${colorMarkerKey(strokeColor)})`}
            opacity={opacity}
            className={isFlowMode && highlighted && animateFlow ? 'edge-active' : undefined}
          >
            <title>{`${componentName(reverse ? edge.to : edge.from, ARCH_NODES)} → ${componentName(reverse ? edge.from : edge.to, ARCH_NODES)}: ${edge.label}`}</title>
          </path>
          {badge && (showReferences || inspectingEdge) && <g pointerEvents="none" aria-hidden="true"><circle cx={badge[0]} cy={badge[1]} r={10} fill="#fff" stroke={strokeColor} strokeWidth={1.1}/><text x={badge[0]} y={badge[1] + 2.8} textAnchor="middle" fontSize={7.5} fontWeight={700} fill={strokeColor}>{reference}</text></g>}
          </g>
        );
      })}

      {/* Matte layer fills stay stable when selection or hover changes. */}
      {visibleNodes.map((node) => {
        const theme = LAYER_COLORS[node.zone] || LAYER_COLORS['zone-support'];
        const selected = visibleSelectedId === node.id && (!isFlowMode || inspecting);
        const focal = isFlowMode && isNodeFocal(node.id);
        const endpoint = node.id === inspectionFrom || node.id === inspectionTo;
        const active = inspectedEdge ? endpoint : isNodeActive(node.id);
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
            opacity={active ? 1 : inspectedEdge ? 0.48 : 0.9}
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
              fill={theme.fill}
              stroke={endpoint ? inspectionColor : selected || focal ? '#4263d7' : theme.stroke}
              strokeWidth={endpoint ? 2.8 : selected || focal ? 2 : 1.15}
            />
            <text
              x={node.x + 12}
              y={node.y + 22}
              fontSize={9}
              fontWeight={600}
              fill={theme.label}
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
      {inspectedEdge?.points && <g pointerEvents="none" aria-hidden="true">
        {[inspectedEdge.points[0], inspectedEdge.points.at(-1)!].map(([x, y], index) => <g key={index}>
          <circle cx={x} cy={y} r={8} fill="white" stroke={inspectionColor} strokeWidth={2}/>
          <circle cx={x} cy={y} r={3} fill={inspectionColor}/>
        </g>)}
      </g>}
    </svg>
    );
  };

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
        {!isFlowMode && <div className="connection-list"><h4>Connection references in this view</h4>{connections.length ? connections.map((edge, index) => {
          const otherId = edge.from === selectedNode.id ? edge.to : edge.from;
          const other = visibleNodes.find(node => node.id === otherId);
          const color = edgeColors.get(edge.id) || baseEdgeColor(edge);
          return <button key={edge.id} type="button" onMouseEnter={() => setHoveredEdgeId(edge.id)} onMouseLeave={() => setHoveredEdgeId(undefined)} onFocus={() => setFocusedEdgeId(edge.id)} onBlur={() => setFocusedEdgeId(undefined)} onClick={() => selectNode(otherId)}><strong><span className="connection-number" style={{ borderColor: color, color, background: `${color}14` }}>{`C${index + 1}`}</span>{edge.from === selectedNode.id ? selectedNode.label : other?.label} → {edge.from === selectedNode.id ? other?.label : selectedNode.label}</strong><span>{edge.label} · {edge.kind === 'queue' ? 'MESSAGE DIRECTION' : edge.kind.toUpperCase()}</span></button>;
        }) : <p>No direct connections in this view. Select another lens or reveal the next layer.</p>}</div>}
        {selectedNode.serviceId && (
          <div style={{ marginTop: 14 }}>
            <a
              className="btn btn-secondary btn-sm"
              style={{ width: '100%', justifyContent: 'center' }}
              href={hrefFor(`/services/${selectedNode.serviceId}`)}
              onClick={closeExpanded}
            >
              Service reference
            </a>
          </div>
        )}
      </>
    );

  const renderConnectionControls = () => !isFlowMode && <div className="arch-connection-controls">
    <label>Connection type <select aria-label="Connection type" value={connectionKind} onChange={event => setConnectionKind(event.target.value)}>
      <option value="all">All types</option>{[...new Set(visibleEdges.map(edge => edge.kind))].map(kind => <option key={kind} value={kind}>{({ http: 'API / HTTP', auth: 'Identity / ACL', sql: 'SQL / Store', queue: 'Queue', model: 'Model', source: 'Source', ops: 'Operations', internal: 'Internal' })[kind]}</option>)}
    </select></label>
    <label><input type="checkbox" checked={showReferences} onChange={event => setShowReferences(event.target.checked)}/> Show C references</label>
    <span>{renderedEdges.length} connections visible</span>
    {pinnedEdgeId && <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setPinnedEdgeId(undefined); setFocusedEdgeId(undefined); setHoveredEdgeId(undefined); }}>Clear pinned connection</button>}
  </div>;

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
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-secondary btn-sm" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.1).toFixed(2))))}>
                <ZoomOut size={13} />
              </button>
              <span style={{ fontSize: 12, fontWeight: 500, minWidth: 38, textAlign: 'center', color: '#4b5563' }}>
                {Math.round(zoom * 100)}%
              </span>
              <button type="button" className="btn btn-secondary btn-sm" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(1.8, Number((z + 0.1).toFixed(2))))}>
                <ZoomIn size={13} />
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setFitMode('fit'); setZoom(1); }}>
                <Maximize2 size={13} /> Fit
              </button>
              <button
                type="button"
                className={`btn btn-sm ${fitMode === 'fill' ? 'btn-primary' : 'btn-secondary'}`}
                aria-pressed={fitMode === 'fill'}
                onClick={openFullscreen}
              >
                Full screen
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setExpanded(true)}>
                <Expand size={13} /> Expand
              </button>
              {!compact && (
                <a className="btn btn-secondary btn-sm" href={`${baseUrl}architecture/07-enterprise-ai-end-to-end.svg`} download="07-enterprise-ai-end-to-end.svg">
                  <Download size={13} /> Connection SVG
                </a>
              )}
            </div>
          </div>

          {!isFlowMode && <div className="arch-view-note">{lens === 'data-flow' ? 'Logical data dependencies: Browser User → UI Workspace. Cloud routing is collapsed; see Deployment for the recorded CloudFront → ALB → nginx path.' : lens === 'deployment' ? 'Recorded cloud topology, not current health. Local development uses the UI dev proxy. Containers share task networking and IAM.' : 'This is a dependency map. API and database arrows point from caller to target; queue arrows show message delivery. Crossings are not junctions. Use Flow Explorer for execution order.'}</div>}
          {isFlowMode && <div className="arch-view-note">Select a component for its details. Use the step list or sequence arrows to change the replay step.</div>}
          {!isFlowMode && <div className="arch-view-note"><strong>How to read the arrows:</strong> C1, C2, … match entries in the selected component's connection list; they are not sequence steps and change when you select another component or lens. API / SQL arrows point from caller to dependency; responses and returned data travel back. Queue arrows show message delivery. Service prefixes (01–06) identify services. For operation order, open <a href={hrefFor('/flows')}>Flow Explorer</a> and choose a scenario.</div>}
          {!isFlowMode && <div className="connection-focus"><span>Connections for <strong>{selectedNode?.label}</strong></span><label><input type="checkbox" checked={showAllConnections} onChange={event => setShowAllConnections(event.target.checked)}/> Show all connections</label></div>}
          {isFlowMode && <div className="connection-focus"><strong>{activeFromId === activeToId ? `Within ${ARCH_NODES.find(node => node.id === activeFromId)?.label}` : `${ARCH_NODES.find(node => node.id === activeFromId)?.label} → ${ARCH_NODES.find(node => node.id === activeToId)?.label}`}</strong><span>{activeFromId === activeToId ? 'Internal processing; no network arrow.' : 'Active step solid · other flow paths dashed.'}</span></div>}
          {renderConnectionControls()}
          <div className="arch-viewport" role="region" aria-label="Architecture diagram">
            {renderSvg(`${instanceId}-map`, zoom)}
          </div>

          <div className="arch-legend"><span>Thin colored arrows show the selected component’s connections. The highlighted arrow and endpoint rings show the connection you are tracing. Crossings are not junctions.</span></div>
          {!showDrawer && inspecting && !expanded && selectedNode && <section className="component-inspector" aria-label="Selected component details" aria-live="polite"><div className="component-inspector-header"><strong>Component details</strong><button type="button" className="btn btn-secondary btn-sm" aria-label="Close component details" onClick={() => setInspecting(false)}><X size={14}/></button></div>{renderDetails()}</section>}
        </div>

        {showDrawer && selectedNode && (
          <aside className="drawer-panel" aria-label="Selected component and connections" tabIndex={0} aria-live="polite">
            {renderDetails()}
          </aside>
        )}
      </div>

      {expanded && (
        <div ref={modalRef} className="diagram-modal-backdrop" role="dialog" aria-label="Expanded system architecture" aria-modal="true" onClick={closeExpanded}>
          <div className={`diagram-modal-panel ${fitMode === 'fill' ? 'architecture-fullscreen' : ''}`} onClick={(e) => e.stopPropagation()}>
            <div className="diagram-modal-header">
              <strong style={{ fontSize: 15 }}>System Architecture</strong>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                {pinnedEdgeId && <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setPinnedEdgeId(undefined); setFocusedEdgeId(undefined); setHoveredEdgeId(undefined); }}>Clear pinned connection</button>}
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
                {!isFlowMode && <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, margin: '0 8px', fontSize: 12, color: '#475569', cursor: 'pointer' }}>
                  <input type="checkbox" checked={showAllConnections} onChange={event => setShowAllConnections(event.target.checked)}/>
                  Show all connections
                </label>}
                <button type="button" className="btn btn-secondary btn-sm" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.15).toFixed(2))))}>
                  <ZoomOut size={13} />
                </button>
                <span style={{ fontSize: 12, fontWeight: 600, minWidth: 40, textAlign: 'center', color: '#475569' }}>
                  {Math.round(zoom * 100)}%
                </span>
                <button type="button" className="btn btn-secondary btn-sm" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))))}>
                  <ZoomIn size={13} />
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${fitMode === 'fit' ? 'btn-primary' : 'btn-secondary'}`}
                  aria-pressed={fitMode === 'fit'}
                  onClick={() => { setFitMode('fit'); setZoom(1); }}
                >
                  Fit
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${fitMode === 'fill' ? 'btn-primary' : 'btn-secondary'}`}
                  aria-pressed={fitMode === 'fill'}
                  onClick={openFullscreen}
                >
                  Full screen
                </button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={closeExpanded}>
                  <X size={14} /> Close · Esc
                </button>
              </div>
            </div>
            {fitMode !== 'fill' && renderConnectionControls()}
            <div
              className="diagram-modal-body"
              style={fitMode === 'fill' ? { gridTemplateColumns: '1fr' } : undefined}
            >
              <div
                ref={modalCanvasRef}
                className="diagram-modal-canvas"
                style={fitMode === 'fill' ? { padding: '8px 12px', minHeight: 0, overflow: 'auto' } : undefined}
              >
                {renderSvg(`${instanceId}-modal`, zoom, true)}
              </div>
              {fitMode !== 'fill' && (
                <aside className="diagram-modal-side" aria-live="polite">{renderDetails()}</aside>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
