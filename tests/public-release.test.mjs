import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
function files(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const name = path.join(directory, entry.name);
    return entry.isDirectory() ? files(name) : [name];
  });
}
const releaseFiles = files(path.join(root, 'dist'));
const checks = {
  'private key': /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  'AWS access key': /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/,
  'GitHub token': /\b(?:gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/,
  'JWT value': /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/,
  'database connection URI': /\bpostgres(?:ql)?:\/\/[^\s"'<>]+/,
  'deployment hostname': /\b[a-z0-9.-]+\.(?:cloudfront\.net|zitadel\.cloud|neon\.tech)\b/i,
  'AWS resource identifier': /\b(?:fs|pl|sg|vpc|subnet)-[0-9a-f]{8,}\b/i,
  'AWS ARN': /\barn:aws(?:-[a-z]+)?:/,
  'tenant identifier': /\bTenant\s+\d{15,}/i,
  'real-format ticket reference': /\b(?:INC\d{5,}|KAN-\d+)\b/,
  'personal email address': /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/,
};
test('built release has no recognized credential or deployment identifier patterns', () => {
  const failures = [];
  for (const file of releaseFiles) {
    if (path.extname(file) === '.woff2') continue;
    const text = fs.readFileSync(file, 'utf8');
    for (const [name, expression] of Object.entries(checks)) {
      if (expression.test(text)) failures.push(`${path.relative(root, file)}: ${name}`);
    }
  }
  assert.deepEqual(failures, [], 'Reports categories/paths only; matching values are not printed.');
});
test('release contains only intended static file types, without maps or env files', () => {
  assert.ok(releaseFiles.length > 0);
  for (const file of releaseFiles) {
    const relative = path.relative(path.join(root, 'dist'), file).replaceAll('\\', '/');
    assert.ok(['.html', '.js', '.css', '.svg', '.woff2'].includes(path.extname(file)) || relative === 'fonts/OFL-Manrope.txt', relative);
    if (file.endsWith('.woff2')) assert.equal(fs.readFileSync(file).subarray(0, 4).toString(), 'wOF2');
  }
  assert.ok(fs.existsSync(path.join(root, 'dist/fonts/OFL-Manrope.txt')), 'Bundled font includes its license');
});
test('downloadable SVGs contain no active content or remote dependencies', () => {
  const svgs = releaseFiles.filter(file => file.endsWith('.svg'));
  assert.equal(svgs.length, 8, 'Logo plus seven architecture downloads');
  for (const file of svgs) {
    const text = fs.readFileSync(file, 'utf8');
    assert.ok(!/<script\b|<foreignObject\b|\bon(?:load|error|click)\s*=|(?:href|xlink:href)\s*=\s*["'](?:https?:|javascript:|data:)/i.test(text), path.relative(root, file));
  }
});
