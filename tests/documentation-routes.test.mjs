import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createElement } from 'react';
import { renderToPipeableStream } from 'react-dom/server';
import { PassThrough } from 'node:stream';
import { createServer } from 'vite';

// Render the real router and pages to catch links that compile but reach a 404
// or the wrong page. Effects and live service requests are not executed.
test('documentation reading paths render and their local destinations exist', async () => {
  const server = await createServer({ server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] }, appType: 'custom' });
  const previousWindow = globalThis.window;
  try {
    globalThis.window = { location: { hash: '#/' } };
    const { App } = await server.ssrLoadModule('/src/App.tsx');
    const render = () => new Promise((resolve, reject) => {
      const output = new PassThrough();
      let html = '';
      output.on('data', chunk => { html += chunk.toString(); });
      output.on('end', () => resolve(html));
      output.on('error', reject);
      const stream = renderToPipeableStream(createElement(App), {
        onAllReady() { stream.pipe(output); },
        onError: reject,
      });
    });
    const { FLOWS } = await server.ssrLoadModule('/src/data/flows.ts');
    const { SERVICES } = await server.ssrLoadModule('/src/data/services.ts');
    const { GUARDRAILS } = await server.ssrLoadModule('/src/data/guardrails.ts');
    const { GUARDRAIL_EXPLANATIONS } = await server.ssrLoadModule('/src/data/guardrail-explanations.ts');
    const { WALKTHROUGH_STEPS, WALKTHROUGH_TRACKS } = await server.ssrLoadModule('/src/data/demo.ts');
    const flowIds = new Set(FLOWS.map(flow => flow.id));
    const serviceIds = new Set(SERVICES.map(service => service.id));
    const destinations = new Set([
      '/', '/overview', '/value', '/architecture', '/services', '/flows', '/technology',
      '/intelligence', '/log-intelligence',
      '/security', '/guardrails', '/observability', '/deployment', '/demo', '/walkthrough', '/validation', '/roadmap', '/glossary',
      ...WALKTHROUGH_STEPS.map((_, index) => `/walkthrough?step=${index + 1}`),
      ...WALKTHROUGH_TRACKS.flatMap(track => track.steps.map((_, index) => `/walkthrough?track=${track.id}&step=${index + 1}`)),
      '/walkthrough?step=0', '/walkthrough?step=invalid', '/walkthrough?step=99',
      '/walkthrough?track=invalid&step=2',
      ...SERVICES.map(service => `/services/${service.id}`),
      ...FLOWS.map(flow => `/flows?flow=${flow.id}`),
    ]);
    const rendered = new Map();
    for (const route of destinations) {
      globalThis.window.location.hash = `#${route}`;
      const html = await render();
      assert.doesNotMatch(html, /<h1>Page not found<\/h1>|Service not found\./, route);
      assert.match(html, /<h1[ >]/, `${route}: missing page heading`);
      rendered.set(route, html);
      for (const [, raw] of html.matchAll(/href="(#\/[^"<>]*)"/g)) {
        const target = raw.replaceAll('&amp;', '&').slice(1);
        const [pathname, query] = target.split('?');
        if (pathname.startsWith('/services/')) assert.ok(serviceIds.has(pathname.slice(10)), `${route}: ${target}`);
        else assert.ok(destinations.has(pathname), `${route}: ${target}`);
        const flow = new URLSearchParams(query).get('flow');
        if (flow) assert.ok(flowIds.has(flow), `${route}: unknown ${flow}`);
      }
      for (const [, asset] of html.matchAll(/href="[^"<>]*\/architecture\/([^"<>]+\.svg)"/g)) {
        assert.ok(fs.existsSync(new URL(`../public/architecture/${asset}`, import.meta.url)), `${route}: missing ${asset}`);
      }
    }
    assert.match(rendered.get('/overview'), /<h1>Enterprise AI<\/h1>/);
    assert.doesNotMatch(rendered.get('/'), /href="#\/overview"|>Start here</);
    assert.match(rendered.get('/demo'), /<h1>Self walkthrough<\/h1>/);
    for (let index = 0; index < WALKTHROUGH_STEPS.length; index++) {
      const html = rendered.get(`/walkthrough?step=${index + 1}`);
      assert.ok(html.includes(`<h2>${WALKTHROUGH_STEPS[index].title}</h2>`), `Missing selected walkthrough step ${index + 1}`);
      assert.match(html, /What to do|What to check/);
    }
    for (const value of ['0', 'invalid', '99']) assert.ok(rendered.get(`/walkthrough?step=${value}`).includes(`<h2>${WALKTHROUGH_STEPS[0].title}</h2>`), `Invalid walkthrough step ${value} needs a usable fallback`);
    for (const track of WALKTHROUGH_TRACKS) for (let index = 0; index < track.steps.length; index++) {
      assert.ok(rendered.get(`/walkthrough?track=${track.id}&step=${index + 1}`).includes(`<h2>${track.steps[index].title}</h2>`), `Missing ${track.id} step ${index + 1}`);
    }
    assert.ok(rendered.get('/walkthrough?track=invalid&step=2').includes(`<h2>${WALKTHROUGH_STEPS[1].title}</h2>`), 'Unknown capability needs a usable fallback');
    assert.doesNotMatch(rendered.get('/walkthrough?track=logs&step=1'), /<h3>Incident overview/);
    assert.match(rendered.get('/validation'), /Evidence status definitions/);
    for (const control of GUARDRAILS) assert.ok(GUARDRAIL_EXPLANATIONS[control.id]?.trim(), `Missing explanation: ${control.id}`);
    for (const control of GUARDRAILS) {
      assert.ok(destinations.has(control.ownerRoute), `Unknown guardrail owner route: ${control.id}`);
      if (control.flowRef) assert.ok(flowIds.has(control.flowRef), `Unknown guardrail flow: ${control.id}`);
    }
    const { GLOSSARY_TERMS } = await server.ssrLoadModule('/src/data/glossary.ts');
    for (const term of GLOSSARY_TERMS) {
      if (!term.relatedRoute) continue;
      const [pathname, query] = term.relatedRoute.split('?');
      assert.ok(destinations.has(pathname), `Unknown glossary route: ${term.term}`);
      const flow = new URLSearchParams(query).get('flow');
      if (flow) assert.ok(flowIds.has(flow), `Unknown glossary flow: ${term.term}`);
    }
    for (const service of SERVICES) assert.match(rendered.get(`/services/${service.id}`), /Service outputs and limits/);
    for (const [route, html] of rendered) {
      assert.doesNotMatch(html, /Suggested page reading order|class="doc-reading-order"/, `${route}: removed overview strip must not render`);
      assert.match(html, /Continue the documentation|Return to the product/, `${route}: missing reading continuation`);
      assert.doesNotMatch(html, /Presentation Script|Speaker Guidance|Guided walkthrough|5 minute walkthrough|12 minute technical tour/, `${route}: retired presenter content`);
      assert.doesNotMatch(html, /For sponsors|delivery leads|client review|personal deployment|\bpilot\b|\bconsulting\b/i, `${route}: external engagement wording`);
    }
    const assertOrder = (route, labels) => {
      const html = rendered.get(route);
      let position = -1;
      for (const label of labels) {
        const next = html.indexOf(label, position + 1);
        assert.ok(next > position, `${route}: missing or misplaced ${label}`);
        position = next;
      }
    };
    assertOrder('/', ['<h1>Enterprise AI</h1>', 'From new evidence to operational insight.', 'One workspace for proactive findings', 'Controls, operating boundaries and evidence.', 'Architecture and technical references']);
    assert.doesNotMatch(rendered.get('/'), /class="value-explorer"/);
    assert.match(rendered.get('/value'), /class="value-explorer"/);
    assertOrder('/deployment', ['Operating constraints:', 'What needs to be running?', 'Single Fargate task with 10 containers']);
    assertOrder('/walkthrough', ['Scenario overview', 'Self walkthrough steps', 'Explore a specific scenario', 'Inspect an illustrative analytics example']);
    assertOrder('/intelligence', ['<h1>Proactive intelligence</h1>', 'How ticket updates trigger investigations', 'How to review a finding', 'How the background work reaches the feed', 'Which updates can trigger a finding?']);
    assertOrder('/log-intelligence', ['<h1>AI log troubleshooting</h1>', 'How the system matches log entries', 'How to check an AI explanation', 'From log evidence to the next check', 'Scope and limits of AI diagnosis']);
    assert.match(rendered.get('/deployment'), /How much traffic can the system handle/);
    assertOrder('/architecture', ['Data access and service responsibilities', 'Request and investigation workflows', 'Logical Layers', 'Data Ownership Map', 'id="connection-reference"']);
    assertOrder('/security', ['Five security gates', 'Access controls and data protection', 'Control reference', 'Shared Fargate task caveat']);
    assertOrder('/observability', ['Locating the failure in a request', 'Log collection and AI diagnosis', 'Troubleshooting by symptom']);
    for (const service of SERVICES) assertOrder(`/services/${service.id}`, ['Service outputs and limits', 'Execution Sequence', 'Core Ownership Contract', 'API &amp; Entry Contracts', 'Related Flows']);
    for (const flow of FLOWS) assertOrder(`/flows?flow=${flow.id}`, ['Flow controls', 'Selected operation overview', 'aria-label="Steps"']);
    globalThis.window.location.hash = '#/not-a-documentation-page';
    assert.match(await render(), /<h1>Page not found<\/h1>/);
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
    await server.close();
  }
});
