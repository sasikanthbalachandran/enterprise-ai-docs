import fs from 'node:fs';
import ts from 'typescript';

const root = new URL('../', import.meta.url);
async function data(name) {
  const source = fs.readFileSync(new URL(`src/data/${name}.ts`, root), 'utf8');
  const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText;
  return import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`);
}
const { ARCH_NODES: nodes, ARCH_EDGES: edges } = await data('architecture');
const { SERVICES: services } = await data('services');
const xml = value => String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[ch]));
function wrap(text, width) {
  const lines = [''];
  for (const word of text.split(/\s+/)) {
    if ((lines.at(-1) + ' ' + word).trim().length > width) lines.push(word);
    else lines[lines.length - 1] = (lines.at(-1) + ' ' + word).trim();
  }
  return lines;
}
function exportSvg(title, selected, filename) {
  const height = 154 + selected.length * 84;
  const label = id => nodes.find(node => node.id === id).label.replace(/^\d+\s*[·.]\s*/, '');
  const rows = selected.map((edge, index) => {
    const y = 134 + index * 84;
    const lines = wrap(edge.label, 53);
    return `<g data-edge-id="${xml(edge.id)}"><rect x="24" y="${y}" width="1252" height="76" rx="6" fill="${index % 2 ? '#f8fafc' : '#fff'}" stroke="#e2e8f0"/><text x="40" y="${y + 29}" fill="#1967d2" font-weight="600">${index + 1}</text><text x="78" y="${y + 29}" font-weight="600">${xml(label(edge.from))}</text><path d="M 350 ${y + 25} H 396" stroke="#64748b" stroke-width="1.5" marker-end="url(#arrow)"/><text x="416" y="${y + 29}" font-weight="600">${xml(label(edge.to))}</text><text x="704" y="${y + 25}" fill="#334155">${lines.map((line, i) => `<tspan x="704" dy="${i ? 17 : 0}">${xml(line)}</tspan>`).join('')}</text><text x="78" y="${y + 57}" fill="#64748b" font-size="11">${xml(edge.kind.toUpperCase())} · ${xml(edge.lenses.join(' / '))}</text></g>`;
  }).join('\n');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1300 ${height}" role="img" aria-labelledby="title desc"><title id="title">${xml(title)} connection atlas</title><desc id="desc">Generated from the interactive architecture data. Static reference. Arrows show callers or queue message direction, not execution order. Configuration conditions are in the implementation connection reference.</desc><defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 1 L 10 5 L 0 9" fill="#64748b"/></marker></defs><rect width="1300" height="${height}" fill="#fff"/><g font-family="Segoe UI, Arial, sans-serif" font-size="13"><text x="24" y="36" font-size="24" font-weight="600" fill="#202124">${xml(title)}</text><text x="24" y="62" fill="#475569">Implementation connection atlas · ${selected.length} declared connections · static export</text><text x="24" y="84" fill="#475569">Conditional adapters are capabilities, not a live deployment claim. Read platform and filesystem conditions in the site reference.</text><text x="78" y="119" fill="#64748b">CALLER / MESSAGE ORIGIN</text><text x="416" y="119" fill="#64748b">DEPENDENCY / MESSAGE RECIPIENT</text><text x="704" y="119" fill="#64748b">PURPOSE</text>${rows}</g></svg>\n`;
  fs.writeFileSync(new URL(`public/${filename}`, root), svg);
}
exportSvg('Enterprise AI system architecture', edges, 'architecture/07-enterprise-ai-end-to-end.svg');
for (const service of services) {
  const ids = new Set(nodes.filter(node => node.serviceId === service.id).map(node => node.id));
  // ACL graph ID and service ID intentionally differ.
  if (service.id === 'access-control') ids.add('acl');
  exportSvg(service.name, edges.filter(edge => ids.has(edge.from) || ids.has(edge.to)), service.svgAsset);
}
console.log('Exported seven architecture SVGs from reviewed connection data.');
