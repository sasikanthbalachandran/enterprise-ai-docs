import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';

const source = fs.readFileSync(new URL('../src/data/effort-model.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 } }).outputText;
const { calculateEffort, BASELINE, ACTIVITIES, EFFORT_SCENARIOS } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`);

test('effort projection applies eligibility and usage without claiming task gains for the whole workload', () => {
  const result = calculateEffort(BASELINE, EFFORT_SCENARIOS[1].minutes, 300, 60, 70);
  assert.equal(result.baseline, 105);
  assert.equal(result.assisted, 60);
  assert.equal(result.assistedCases, 126);
  assert.equal(result.changeHours, 94.5);
  assert.equal(result.baselineHours, 525);
  assert.equal(result.modeledHours, 430.5);
  assert.equal(result.workloadPercent, 18);
  assert.ok(Math.abs(result.taskPercent - 42.8571428571) < 1e-8);
});

test('extra review can increase total effort and monthly hours', () => {
  const result = calculateEffort(BASELINE, EFFORT_SCENARIOS[3].minutes, 300, 60, 70);
  assert.equal(result.difference, -15);
  assert.equal(result.changeHours, -31.5);
  assert.equal(result.modeledHours, 556.5);
  assert.ok(result.taskPercent < 0);
});

test('no eligibility or no adoption produces no workload benefit', () => {
  for (const [eligible, adoption] of [[0, 70], [60, 0]]) {
    const result = calculateEffort(BASELINE, EFFORT_SCENARIOS[1].minutes, 300, eligible, adoption);
    assert.equal(result.changeHours, 0);
    assert.equal(result.modeledHours, result.baselineHours);
  }
});

test('zero workload and zero baseline avoid undefined numerical outputs', () => {
  const empty = calculateEffort(BASELINE, EFFORT_SCENARIOS[1].minutes, 0, 60, 70);
  assert.equal(empty.changeHours, 0);
  assert.equal(empty.workloadPercent, null);
  const noBaseline = calculateEffort([0], [15], 100, 100, 100);
  assert.equal(noBaseline.taskPercent, null);
  assert.equal(noBaseline.workloadPercent, null);
  assert.equal(noBaseline.modeledHours, 25);
});

test('full assistance reconciles per task and whole workload percentages', () => {
  const result = calculateEffort([60], [15], 100, 100, 100);
  assert.equal(result.taskPercent, 75);
  assert.equal(result.workloadPercent, 75);
  assert.equal(result.modeledHours, 25);
});

test('every scenario accounts for the same six activities with nonnegative effort', () => {
  assert.equal(BASELINE.length, ACTIVITIES.length);
  for (const scenario of EFFORT_SCENARIOS) {
    assert.equal(scenario.minutes.length, ACTIVITIES.length);
    assert.ok(scenario.minutes.every(value => Number.isFinite(value) && value >= 0));
  }
});
