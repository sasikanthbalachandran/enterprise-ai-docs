import { ProductPageHeader } from '../components/ProductPageHeader';
import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Lock,
  ShieldCheck,
  ShieldEllipsis,
} from 'lucide-react';
import {
  GUARDRAIL_CATEGORIES,
  GUARDRAILS,
  type GuardrailCategory,
} from '../data/guardrails';
import { hrefFor } from '../router';
import { GUARDRAIL_EXPLANATIONS } from '../data/guardrail-explanations';

export function GuardrailsPage() {
  const [category, setCategory] = useState<GuardrailCategory>('All');
  const [selectedId, setSelectedId] = useState<string>(GUARDRAILS[0].id);

  const filtered = useMemo(
    () => (category === 'All' ? GUARDRAILS : GUARDRAILS.filter((g) => g.category === category)),
    [category]
  );

  const active = filtered.find((g) => g.id === selectedId) || filtered[0];

  const counts = useMemo(() => ({
    total: GUARDRAILS.length,
    implemented: GUARDRAILS.filter((g) => g.status === 'Implemented').length,
    readonly: GUARDRAILS.filter((g) => g.status === 'Read-only').length,
    gated: GUARDRAILS.filter((g) => g.status === 'Gated' || g.status === 'Proposed' || g.status === 'Not configured').length,
  }), []);

  const handleCategoryChange = (next: GuardrailCategory) => {
    setCategory(next);
    const nextList = next === 'All' ? GUARDRAILS : GUARDRAILS.filter((g) => g.category === next);
    if (nextList.length > 0 && !nextList.some((g) => g.id === selectedId)) {
      setSelectedId(nextList[0].id);
    }
  };

  return (
    <div className="page-container">
      <ProductPageHeader page="guardrails">
        <div className="page-kicker">Safety, Security &amp; Reliability Controls</div>
        <h1>Guardrails</h1>
        <p>
          Review the documented controls for identity, data access, evidence, model use and background processing. Each control explains its purpose, exact implementation mechanism, failure behavior and evidence boundary. Implementation labels do not establish a complete security audit or compliance certification.
        </p>
      </ProductPageHeader>

      <div className="section callout info"><strong>How to read this page:</strong> Start with what the control protects, then inspect the mechanism. Implemented describes reviewed code; Gated, Proposed and Not configured identify remaining conditions or gaps. Read only describes a restriction on data changes, not a maturity grade. <a href={hrefFor('/validation')}>Read the evidence status definitions →</a></div>

      {/* Compact control summary + category selector (matches Flows / Services formatting) */}
      <div className="guardrail-toolbar card">
        <div className="guardrail-stats">
          <div className="guardrail-stat">
            <ShieldCheck size={16} color="#059669" />
            <strong>{counts.total}</strong>
            <span>Total controls</span>
          </div>
          <span className="guardrail-divider" aria-hidden="true" />
          <div className="guardrail-stat">
            <span className="status-dot active" aria-hidden="true" />
            <strong>{counts.implemented}</strong>
            <span>Implemented</span>
          </div>
          <div className="guardrail-stat">
            <Lock size={14} color="#0f766e" />
            <strong>{counts.readonly}</strong>
            <span>Read-only boundary</span>
          </div>
          <div className="guardrail-stat">
            <ShieldEllipsis size={15} color="#b45309" />
            <strong>{counts.gated}</strong>
            <span>Gated / proposed / gap</span>
          </div>
        </div>

        <label className="guardrail-filter">
          <span>Category</span>
          <select
            value={category}
            onChange={(e) => handleCategoryChange(e.target.value as GuardrailCategory)}
            aria-label="Filter guardrails by category"
          >
            {GUARDRAIL_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? `All categories (${GUARDRAILS.length})` : c}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Two-pane Explorer (Left list + Sticky Right Explanation Panel) */}
      <div className="guardrail-split">
        <aside className="guardrail-list card" aria-label="Guardrails list">
          <div className="guardrail-list-head">
            <span>Controls</span>
            <span className="guardrail-list-count">{filtered.length} / {GUARDRAILS.length}</span>
          </div>
          <div className="guardrail-list-items">
            {filtered.map((item) => {
              const isSelected = active.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`guardrail-item ${isSelected ? 'active' : ''}`}
                  style={{ '--g-color': item.color, '--g-bg': item.bg } as React.CSSProperties}
                  onClick={() => setSelectedId(item.id)}
                  aria-current={isSelected ? 'true' : undefined}
                >
                  <span className="guardrail-num">{item.order}</span>
                  <div className="guardrail-item-copy">
                    <strong>{item.title}</strong>
                    <span>{item.category}</span>
                  </div>
                  <span className={`guardrail-mini-status ${item.status.toLowerCase().replace(/[^a-z]/g, '')}`}>
                    {item.status}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        <section
          className="guardrail-detail card sticky-detail-panel"
          style={{ '--g-color': active.color, '--g-bg': active.bg } as React.CSSProperties}
          aria-live="polite"
        >
          <div className="guardrail-detail-top">
            <div className="guardrail-detail-meta">
              <span className="guardrail-cat-chip">{active.category}</span>
              <span className={`status-badge ${active.status === 'Gated' ? 'status-gated' : ''}`}>
                {active.status}
              </span>
            </div>
            <span className="guardrail-detail-order">Guardrail {active.order} of {GUARDRAILS.length}</span>
          </div>

          <h2>{active.title}</h2>
          <p><strong>Why this matters:</strong> {GUARDRAIL_EXPLANATIONS[active.id]}</p>
          <h3 className="section-title">Technical behavior</h3>
          <p className="guardrail-detail-summary">{active.summary}</p>

          <div className="guardrail-detail-grid">
            <div className="guardrail-box">
              <span className="guardrail-box-label">Enforcement mechanism</span>
              <p>{active.enforcedBy}</p>
            </div>
            <div className="guardrail-box warning">
              <span className="guardrail-box-label">
                <AlertTriangle size={12} /> On failure or violation
              </span>
              <p>{active.ifViolated}</p>
            </div>
          </div>

          <div className="guardrail-note-row">
            <span className="guardrail-box-label">Evidence &amp; boundary note</span>
            <p>{active.evidenceNote}</p>
          </div>

          <div className="guardrail-detail-footer">
            <div>
              <span className="guardrail-owner-label">Primary owner</span>
              <a href={hrefFor(active.ownerRoute)} className="guardrail-owner-link">
                {active.owner} <ArrowRight size={13} />
              </a>
            </div>
            {active.flowRef && (
              <a href={hrefFor(`/flows?flow=${active.flowRef}`)} className="btn btn-secondary btn-sm">
                Trace {active.flowRef} <ArrowRight size={13} />
              </a>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
