import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { VALUE_OUTCOMES } from '../data/value';
import { hrefFor } from '../router';

export function ValueExplorer() {
  const [selected, setSelected] = useState(VALUE_OUTCOMES[0].id);
  const active = VALUE_OUTCOMES.find(item => item.id === selected) || VALUE_OUTCOMES[0];
  return (
    <div className="value-explorer">
      <div className="value-options" role="group" aria-label="Operational outcomes">
        {VALUE_OUTCOMES.map((item, index) => (
          <button key={item.id} type="button" className={`value-option ${selected === item.id ? 'active' : ''}`} aria-pressed={selected === item.id} onClick={() => setSelected(item.id)}>
            <span className="value-number">0{index + 1}</span>
            <strong>{item.title}</strong><span>{item.benefit}</span>
          </button>
        ))}
      </div>
      <div className="value-detail card" aria-live="polite" aria-atomic="true">
        <div className="value-detail-head"><div><div className="page-kicker">From capability to operational value</div><h3>{active.benefit}</h3></div><span className="chip">{active.flow} · Illustrative</span></div>
        <div className="grid-2">
          <div><h4>Operational friction</h4><p>{active.friction}</p><h4>How Enterprise AI helps</h4><p>{active.mechanism}</p></div>
          <div className="value-example"><h4>Synthetic example</h4><p>{active.example}</p><h4>Human decision</h4><p>{active.decision}</p></div>
        </div>
        <div className="value-measure"><strong>Measure the benefit</strong><span>{active.measure}</span></div>
        <p className="value-boundary">{active.boundary}</p>
        <a className="value-link" href={hrefFor(`/flows?flow=${active.flow}`)}>Inspect the supporting flow <ArrowRight size={14} /></a>
      </div>
    </div>
  );
}
