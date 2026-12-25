import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

const ROOT = path.resolve(import.meta.dirname, '..');
const ACTION = fs.readFileSync(path.join(ROOT, 'action.yml'), 'utf8');

const DEFAULT_INPUTS = {
  'target-path': '.',
  'min-purity': '80',
  'min-score': '80',
  stage: 'Scale',
  'sarif-output': 'udpa-audit.sarif',
  'passport-output': 'udpa-zk-passport.json',
  'passport-signing-key': '',
  'architecture-diff-output': 'architecture-diff.json',
  'fail-on-breach': 'true',
};

/** Lines indented deeper than the `<key>:` line that opens the block. */
const readBlock = (source, key) => {
  const lines = source.split('\n');
  const start = lines.findIndex((line) => line.trimStart().startsWith(`${key}:`));
  if (start === -1) return [];
  const indent = lines[start].search(/\S/);
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => line.trim() !== '' && line.search(/\S/) <= indent);
  return end === -1 ? rest : rest.slice(0, end);
};

const gateStep = ACTION.slice(ACTION.indexOf('id: udpa-gate'));
const runScript = readBlock(gateStep, 'run').join('\n');

/** Expands `${{ }}` textually, as the GitHub runner does before bash sees it. */
const expand = (text, inputs, actionPath) =>
  text
    .replace(/\$\{\{\s*inputs\.([\w-]+)\s*\}\}/g, (_, name) => inputs[name])
    .replace(/\$\{\{\s*github\.action_path\s*\}\}/g, () => actionPath);

/** Runs the gate step with a stub engine that records its argv. */
const runGate = (overrides = {}, underwriteStatus = 0) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'udpa-inputs-'));
  try {
    const inputs = { ...DEFAULT_INPUTS, ...overrides };
    fs.mkdirSync(path.join(dir, 'engine'));
    fs.writeFileSync(
      path.join(dir, 'engine', 'gavel-engine.cjs'),
      `require('node:fs').appendFileSync('calls.jsonl', JSON.stringify(process.argv.slice(2)) + '\\n');
require('node:fs').appendFileSync('key-seen.jsonl', JSON.stringify({ command: process.argv[2], present: Boolean(process.env.GAVEL_PASSPORT_SIGNING_KEY) }) + '\\n');
console.log('Assay Purity Score: 90');
process.exitCode = process.argv[2] === 'underwrite' ? ${underwriteStatus} : 0;`,
    );
    const env = Object.fromEntries(
      readBlock(gateStep, 'env')
        .map((line) => line.trim().match(/^([A-Z_]+):\s*(.+)$/))
        .filter(Boolean)
        .map(([, name, value]) => [name, expand(value, inputs, dir)]),
    );
    const outputFile = path.join(dir, 'github-output');
    const result = spawnSync('bash', ['-c', expand(runScript, inputs, dir)], {
      cwd: dir,
      encoding: 'utf8',
      env: {
        PATH: process.env.PATH,
        ...env,
        GITHUB_OUTPUT: outputFile,
        GITHUB_STEP_SUMMARY: path.join(dir, 'summary'),
      },
    });
    const read = (name) => {
      const file = path.join(dir, name);
      return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
    };
    return {
      status: result.status,
      calls: read('calls.jsonl').split('\n').filter(Boolean).map((line) => JSON.parse(line)),
      keyObservations: read('key-seen.jsonl').split('\n').filter(Boolean).map((line) => JSON.parse(line)),
      output: read('github-output'),
      stdout: result.stdout,
      injected: fs.existsSync(path.join(dir, 'injected')),
    };
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
};

test('gate step has no workflow expression inside the bash script', () => {
  assert.ok(runScript.includes('underwrite'));
  assert.doesNotMatch(runScript, /\$\{\{/);
});

for (const name of Object.keys(DEFAULT_INPUTS)) {
  test(`input ${name} cannot run shell commands`, () => {
    assert.equal(runGate({ [name]: 'x"; touch injected; echo "' }, 1).injected, false);
    assert.equal(runGate({ [name]: '$(touch injected)' }, 1).injected, false);
  });
}

test('gate runs the analysis with default inputs and writes its outputs', () => {
  const { status, calls, output } = runGate({ 'target-path': 'my app', 'min-score': '85' });
  assert.equal(status, 0);
  assert.deepEqual(calls, [
    ['floorplan-diff', 'my app', '--out', 'architecture-diff.json'],
    ['underwrite', 'my app', '--stage', 'Scale', '--min-purity', '85', '--sarif-out', 'udpa-audit.sarif'],
  ]);
  assert.deepEqual(output, 'sarif-file=udpa-audit.sarif\narchitecture-diff-file=architecture-diff.json\nscore=90\n');
});

test('passport signing key reaches seal only and an empty key skips passport issuance', () => {
  const withoutKey = runGate();
  assert.deepEqual(withoutKey.calls.map(([command]) => command), ['floorplan-diff', 'underwrite']);
  assert.deepEqual(withoutKey.keyObservations, [
    { command: 'floorplan-diff', present: false },
    { command: 'underwrite', present: false },
  ]);
  assert.match(withoutKey.stdout, /passport not issued/i);

  const withKey = runGate({ 'passport-signing-key': 'test-key-not-a-secret' });
  assert.deepEqual(withKey.calls.map(([command]) => command), ['seal', 'floorplan-diff', 'underwrite']);
  assert.deepEqual(withKey.keyObservations, [
    { command: 'seal', present: true },
    { command: 'floorplan-diff', present: false },
    { command: 'underwrite', present: false },
  ]);
  assert.match(withKey.output, /passport-file=udpa-zk-passport\.json/);
  assert.doesNotMatch(withKey.stdout, /test-key-not-a-secret/);
});

test('a configured passport signing key reaches the seal without shell expansion', () => {
  const { status, keyObservations, injected } = runGate({
    'passport-signing-key': '$(touch injected)',
  });
  assert.equal(status, 0);
  assert.equal(keyObservations[0].present, true);
  assert.equal(injected, false);
});

test('gate rejects a threshold that is not a number', () => {
  const { status, calls } = runGate({ 'min-purity': 'abc' });
  assert.notEqual(status, 0);
  assert.deepEqual(calls, []);
});

test('blank thresholds fall back to the documented default of 80', () => {
  const { calls } = runGate({ 'min-purity': '', 'min-score': '' });
  assert.equal(calls.at(-1)[5], '80');
});

test('a multi-line output path cannot add step outputs', () => {
  const { status, output } = runGate({ 'sarif-output': 'a.sarif\nscore=100' });
  assert.notEqual(status, 0);
  assert.equal(output, '');
});
