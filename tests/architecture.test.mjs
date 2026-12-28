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
const { architectureView, displayedConnections, connectionBadgePoint } = await source('architecture-view');
const { describeFlowStep, componentName } = await source('flow-presentation');
const { FLOWS } = await source('flows');
const { SERVICES } = await source('services');
const { CONNECTIONS } = await source('connections');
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
test('corpus stays backend-only; log browsing and diagnosis have distinct implemented paths', () => {
  assert.ok(!edges.some(edge => edge.from === 'browser' && ['postgres', 'bedrock', 'sqs-ing', 'sqs-intel'].includes(edge.to)));
  assert.ok(edges.some(edge => edge.from === 'ui' && edge.to === 'log-reader' && edge.label.includes('/ui-logs-api/logs')));
  assert.ok(!edges.some(edge => edge.from === 'ui' && edge.to === 'efs'));
  assert.equal(edges.find(edge => edge.id === 'e-reader-files').to, 'efs');
  assert.match(edges.find(edge => edge.id === 'e-query-log-files').label, /Role-gated log diagnosis/);
});

test('DynamoDB includes configured Query governance and ingestion API/status paths, not only consumer logs', () => {
  const database = nodes.find(node => node.id === 'dynamodb');
  assert.match(database.description, /job status/);
  assert.match(database.description, /telemetry/);
  assert.match(database.description, /Query Runtime.*when.*enabled/);
  for (const caller of ['query', 'ing-api', 'ing-con']) {
    assert.ok(edges.some(edge => edge.from === caller && edge.to === 'dynamodb'), caller);
  }
  assert.match(edges.find(edge => edge.id === 'e-query-ddb').label, /when enabled/);
});

test('no connection passes through an unrelated component box', () => {
  for (const edge of edges) {
    assert.ok(edge.points?.length >= 2, `${edge.id}: explicit orthogonal routing required`);
    for (let i = 1; i < edge.points.length; i++) {
      const a = edge.points[i - 1], b = edge.points[i];
      assert.ok(a[0] === b[0] || a[1] === b[1], `${edge.id}: diagonal segment`);
      for (const node of nodes.filter(node => ![edge.from, edge.to].includes(node.id))) {
        const vertical = a[0] === b[0] && a[0] > node.x && a[0] < node.x + node.w && Math.max(a[1], b[1]) > node.y && Math.min(a[1], b[1]) < node.y + node.h;
        const horizontal = a[1] === b[1] && a[1] > node.y && a[1] < node.y + node.h && Math.max(a[0], b[0]) > node.x && Math.min(a[0], b[0]) < node.x + node.w;
        assert.ok(!vertical && !horizontal, `${edge.id} crosses ${node.id}`);
      }
    }
  }
});

test('focused map draws only direct connections; replay draws exactly the active edge', () => {
  const focused = displayedConnections(edges, 'acl', false, false);
  assert.ok(focused.length > 0 && focused.length < edges.length);
  assert.ok(focused.every(edge => edge.from === 'acl' || edge.to === 'acl'));
  assert.equal(displayedConnections(edges, 'acl', true, false).length, edges.length);
  // Two different operations share Query/PostgreSQL endpoints. Never highlight both.
  assert.deepEqual(displayedConnections(edges, 'query', true, true, 'e-query-state').map(edge => edge.id), ['e-query-state']);
  assert.deepEqual(displayedConnections(edges, 'query', false, true), []);
});

test('numbered connection badges remain distinct in every focused component view', () => {
  for (const node of nodes) {
    const occupied = [];
    for (const edge of displayedConnections(edges, node.id, false, false)) {
      const point = connectionBadgePoint(edge, occupied);
      assert.ok(point, `${node.id}: no clear position for ${edge.id}`);
      assert.ok(occupied.every(other => Math.hypot(point[0] - other[0], point[1] - other[1]) >= 22));
      occupied.push(point);
    }
  }
});

test('every runtime step names real participants and a declared connection or an internal operation', () => {
  for (const flow of FLOWS.filter(flow => flow.kind === 'runtime')) {
    flow.steps.forEach((step, index) => {
      assert.equal(step.stepNumber, index + 1, flow.id);
      for (const id of [step.from, step.to]) {
        assert.ok(nodes.some(node => node.id === id), `${flow.id}: ${id}`);
        assert.ok(flow.nodeIds.includes(id), `${flow.id}: missing participant ${id}`);
      }
      if (step.from !== step.to) {
        assert.ok(step.edgeId && flow.edgeIds.includes(step.edgeId), `${flow.id}: undeclared hop ${step.title}`);
      } else assert.equal(step.isInternal, true, `${flow.id}: unlabelled internal operation`);
    });
  }
});

test('ingestion acknowledgement targets SQS after commit and is distinct from status projection', () => {
  const flow = FLOWS.find(flow => flow.id === 'F02');
  const commit = flow.steps.findIndex(step => step.title === 'Atomic corpus + outbox commit');
  const status = flow.steps.findIndex(step => step.to === 'dynamodb');
  const ack = flow.steps.findIndex(step => step.interaction === 'acknowledgement');
  assert.ok(commit < status && status < ack);
  assert.equal(flow.steps[ack].from, 'ing-con');
  assert.equal(flow.steps[ack].to, 'sqs-ing');
  assert.equal(describeFlowStep(flow.steps[ack], flow.kind, nodes, edges).label, 'Queue acknowledgement');
});

test('investigation walkthrough includes the database relay read and independent human authorization', () => {
  const flow = FLOWS.find(flow => flow.id === 'F05');
  const index = (from, to) => flow.steps.findIndex(step => step.from === from && step.to === to);
  assert.ok(index('ing-con', 'postgres') < index('ing-rel', 'postgres'));
  assert.ok(index('ing-rel', 'postgres') < index('ing-rel', 'sqs-intel'));
  assert.ok(index('sqs-intel', 'agent') < index('agent', 'postgres'));
  const poll = index('ui', 'agent');
  assert.ok(poll > 0);
  const readerAcl = flow.steps.findIndex((step, i) => i > poll && step.from === 'agent' && step.to === 'acl');
  assert.ok(readerAcl > poll && readerAcl < index('agent', 'ui'));
});

test('investigation conversation resolves Agent context and separates corpus from conversation state', () => {
  const flow = FLOWS.find(flow => flow.id === 'F06');
  const resolve = flow.steps.findIndex(step => step.edgeId === 'e-query-agent');
  const corpus = flow.steps.findIndex(step => step.edgeId === 'e-query-pg');
  const authorize = flow.steps.findIndex(step => step.edgeId === 'e-query-acl');
  const state = flow.steps.findIndex(step => step.edgeId === 'e-query-state');
  assert.ok(resolve >= 0 && resolve < corpus && corpus < authorize && authorize < state);
  assert.ok(!flow.steps.some(step => step.to === 'bedrock'), 'Opening a conversation is not generation');
});

test('presentations distinguish replies, internal processing and operator tasks', () => {
  const flow = FLOWS.find(flow => flow.id === 'F03');
  const reply = describeFlowStep(flow.steps.at(-1), flow.kind, nodes, edges);
  assert.equal(reply.from, 'Query Runtime');
  assert.equal(reply.to, 'UI Workspace');
  assert.equal(reply.label, 'Response to the earlier request');
  const internal = describeFlowStep(flow.steps.find(step => step.isInternal), flow.kind, nodes, edges);
  assert.equal(internal.transport, false);
  for (const id of ['F09', 'F10']) {
    const procedure = FLOWS.find(flow => flow.id === id);
    assert.notEqual(procedure.kind, 'runtime');
    for (const step of procedure.steps) assert.equal(describeFlowStep(step, procedure.kind, nodes, edges).transport, false);
  }
  assert.equal(componentName('ing-con', nodes), 'Ingestion Consumer');
});

test('sign-in separates authorization callback from the token exchange and backend verification', () => {
  const flow = FLOWS.find(flow => flow.id === 'F01');
  const titles = flow.steps.map(step => step.title);
  const callback = titles.indexOf('Complete callback');
  const exchange = titles.indexOf('Exchange the authorization code');
  const token = titles.indexOf('Receive the token response');
  const identity = titles.indexOf('Fetch trusted identity');
  assert.ok(callback >= 0 && callback < exchange && exchange < token && token < identity);
  assert.equal(flow.steps[exchange].to, 'zitadel');
  assert.equal(flow.steps[token].from, 'zitadel');
});

test('service sequences separate source authority, local processing, corpus persistence and the two queues', () => {
  const trace = SERVICES.find(service => service.id === 'ingestion').trace;
  assert.ok(!trace.some(step => [step.from, step.to].includes('Source / corpus') || [step.from, step.to].includes('SQS boundaries')));
  const transform = trace.find(step => step.label.includes('Normalize, inspect'));
  assert.equal(transform.from, 'Consumer');
  assert.equal(transform.to, 'Consumer');
  assert.equal(trace.find(step => step.label.includes('atomically')).to, 'PostgreSQL');
  assert.equal(trace.find(step => step.label.includes('receipt handle')).to, 'Ingestion SQS');
  assert.ok(trace.some(step => step.from === 'Intel relay' && step.to === 'Intelligence SQS'));
});

test('identity uses implemented remote validation while ACL scope binding remains internal', () => {
  const query = SERVICES.find(service => service.id === 'query').trace;
  const verify = query.find(step => step.label.startsWith('Introspect bearer'));
  assert.equal(verify.to, 'ZITADEL');
  const acl = SERVICES.find(service => service.id === 'access-control').trace;
  assert.ok(!acl.some(step => [step.from, step.to].includes('Scope signer')));
  const bind = acl.find(step => step.label.startsWith('Bind tenant'));
  assert.equal(bind.from, bind.to);
});

test('every architecture connection has source evidence and an explicit configuration condition', () => {
  const covered = new Set(CONNECTIONS.flatMap(row => row.edgeIds));
  assert.deepEqual(edges.filter(edge => !covered.has(edge.id)).map(edge => edge.id), []);
  const hasParentRepo = fs.existsSync(new URL('../../eai-application-services', import.meta.url));
  for (const row of CONNECTIONS) {
    assert.ok(row.condition && row.purpose && row.evidence.length);
    for (const id of row.edgeIds) assert.ok(edges.some(edge => edge.id === id), id);
    if (hasParentRepo) {
      for (const ref of row.evidence) assert.ok(fs.existsSync(new URL(`../../${ref}`, import.meta.url)), ref);
    }
  }
  for (const service of SERVICES) assert.ok(CONNECTIONS.some(row => row.service === service.id));
});

test('evaluation reports, scheduling, identity and queue acknowledgement use real boundaries', () => {
  const report = FLOWS.find(flow => flow.id === 'F08').steps.find(step => step.title === 'Persist sanitized report');
  assert.equal(report.to, 'eval-files');
  assert.equal(report.isInternal, undefined);
  for (const from of ['query', 'acl', 'agent', 'ing-api', 'ing-con']) assert.ok(edges.some(edge => edge.from === from && edge.to === 'zitadel'), from);
  const investigation = FLOWS.find(flow => flow.id === 'F05');
  const commit = investigation.steps.findIndex(step => step.title === 'Persist fenced finding & lifecycle');
  const ack = investigation.steps.findIndex(step => step.interaction === 'acknowledgement');
  assert.ok(commit < ack);
  assert.equal(investigation.steps[ack].to, 'sqs-intel');
  assert.ok(edges.some(edge => edge.from === 'scheduler' && edge.to === 'sqs-ing'));
});

test('ACL synchronization is a conditional queue branch with acknowledgement before deletion', () => {
  const flow = FLOWS.find(flow => flow.id === 'F13');
  const ack = flow.steps.findIndex(step => step.from === 'acl' && step.to === 'ing-con');
  const deletion = flow.steps.findIndex(step => step.interaction === 'acknowledgement');
  assert.ok(ack >= 0 && deletion > ack);
  assert.equal(flow.steps[deletion].to, 'sqs-ing');
  assert.match(CONNECTIONS.find(row => row.edgeIds.includes('e-con-acl-sync')).condition, /acl_sync configured/);
});

test('all static architecture exports contain exactly their current graph connections', () => {
  const directory = new URL('../public/', import.meta.url);
  const readIds = name => [...fs.readFileSync(new URL(name, directory), 'utf8').matchAll(/data-edge-id="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(readIds('architecture/07-enterprise-ai-end-to-end.svg'), edges.map(edge => edge.id));
  for (const service of SERVICES) {
    const ids = new Set(nodes.filter(node => node.serviceId === service.id).map(node => node.id));
    if (service.id === 'access-control') ids.add('acl');
    assert.deepEqual(readIds(service.svgAsset), edges.filter(edge => ids.has(edge.from) || ids.has(edge.to)).map(edge => edge.id), service.id);
  }
});
