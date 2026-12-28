import { useState } from 'react';
import { CONNECTIONS } from '../data/connections';
import { SERVICES } from '../data/services';
import type { ServiceId } from '../data/types';

export function ConnectionReference({ serviceId }: { serviceId?: ServiceId }) {
  const [filter, setFilter] = useState<string>(serviceId ?? 'all');
  const rows = CONNECTIONS.filter(row => filter === 'all' || row.service === filter);
  return <section className="section card" id="connection-reference" aria-label="Implementation connection reference">
    <div className="connection-reference-heading"><div><h2 className="section-title">Implementation connection reference</h2><p className="value-copy">Source-reviewed dependencies and configuration conditions. This describes implementation and recorded topology; it does not certify live cloud connectivity.</p></div>
      {!serviceId && <label>Service <select aria-label="Filter connection reference by service" value={filter} onChange={event => setFilter(event.target.value)}><option value="all">All services</option>{SERVICES.map(service => <option key={service.id} value={service.id}>{service.shortName}</option>)}<option value="platform">Platform</option></select></label>}
    </div>
    <div className="table-wrap"><table><thead><tr>{!serviceId && <th>Owner</th>}<th>Dependency / purpose</th><th>When it applies / evidence</th></tr></thead><tbody>{rows.map((row, index) => <tr key={`${row.service}-${index}`}>
      {!serviceId && <td>{SERVICES.find(service => service.id === row.service)?.shortName ?? 'Platform'}</td>}
      <td><strong>{row.target}</strong><p>{row.purpose}</p></td><td>{row.condition}<details><summary>Source evidence ({row.evidence.length})</summary><ul className="source-evidence">{row.evidence.map(ref => <li key={ref}><code>{ref}</code></li>)}</ul></details></td>
    </tr>)}</tbody></table></div>
    <p className="value-boundary">PostgreSQL stays behind backend APIs. Corpus reads, application state, status projections, log files, model caches and evaluation reports have different owners. Shared task IAM and secret injection are platform configuration; ECR and build artifacts are delivery dependencies.</p>
  </section>;
}
