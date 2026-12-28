import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';

async function source(name) {
  const text = fs.readFileSync(new URL(`../src/data/${name}.ts`, import.meta.url), 'utf8');
  const js = ts.transpileModule(text, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText;
  return import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`);
}
const { ARCH_NODES: nodes, ARCH_EDGES: edges } = await source('architecture');
const { architectureView } = await source('architecture-view');
const { FLOWS } = await source('flows');
const lenses = ['logical', 'data-flow', 'security', 'deployment'];

test('every lens draws only connections with two visible endpoints', () => {
  for (const lens of lenses) {
    const view = architectureView(nodes, edges, lens);
    const ids = new Set(view.nodes.map(node => node.id));
    for (const edge of view.edges) {
      assert.ok(ids.has(edge.from) && ids.has(edge.to), `${lens}: ${edge.id}`);
    }
  }
});
test('Data Flow connects Browser User to UI without an invisible cloud edge', () => {
  const view = architectureView(nodes, edges, 'data-flow');
  assert.ok(view.edges.some(edge => edge.from === 'browser' && edge.to === 'ui'));
  assert.ok(!view.edges.some(edge => edge.id === 'e-browser-edge'));
});
test('Deployment preserves the recorded Browser → edge → UI route', () => {
  const view = architectureView(nodes, edges, 'deployment');
  for (const [from, to] of [['browser', 'edge'], ['edge', 'ui']]) {
    assert.ok(view.edges.some(edge => edge.from === from && edge.to === to));
  }
});
test('partial layer reveal cannot leak connections to unrevealed components', () => {
  const view = architectureView(nodes, edges, 'logical', ['sources', 'ing-api', 'sqs-ing', 'ing-con']);
  assert.ok(view.edges.some(edge => edge.from === 'ing-con' && edge.to === 'sources'));
  assert.ok(!view.edges.some(edge => edge.to === 'postgres'));
});
test('all authored arrow endpoints attach to their named node boundaries', () => {
  const boundary = (point, node) => {
    const [x, y] = point, epsilon = 2;
    const inX = x >= node.x - epsilon && x <= node.x + node.w + epsilon;
    const inY = y >= node.y - epsilon && y <= node.y + node.h + epsilon;
    return inX && inY && Math.min(Math.abs(x-node.x), Math.abs(x-node.x-node.w), Math.abs(y-node.y), Math.abs(y-node.y-node.h)) <= epsilon;
  };
  for (const edge of edges) {
    const from = nodes.find(node => node.id === edge.from), to = nodes.find(node => node.id === edge.to);
    assert.ok(from && to, edge.id);
    if (edge.points) {
      assert.ok(boundary(edge.points[0], from), `${edge.id}: start`);
      assert.ok(boundary(edge.points.at(-1), to), `${edge.id}: end`);
    }
  }
});
test('trace arrows match the displayed participants, including reverse responses', () => {
  for (const flow of FLOWS) for (const step of flow.steps) {
    if (step.isInternal) assert.equal(step.from, step.to, flow.id);
    if (!step.edgeId) continue;
    const edge = edges.find(item => item.id === step.edgeId);
    assert.ok(edge, `${flow.id}: ${step.edgeId}`);
    assert.ok((edge.from === step.from && edge.to === step.to) || (edge.from === step.to && edge.to === step.from), `${flow.id}: step ${step.stepNumber}`);
  }
});
test('corpus access remains backend-only and log reads use the UI endpoint', () => {
  assert.ok(!edges.some(edge => edge.from === 'browser' && ['postgres', 'bedrock', 'sqs-ing', 'sqs-intel'].includes(edge.to)));
  assert.ok(edges.some(edge => edge.from === 'ui' && edge.to === 'efs' && edge.label.includes('/ui-logs-api/logs')));
  assert.ok(!edges.some(edge => edge.from === 'query' && edge.to === 'efs'));
});
