import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');

test('BUILD_INFO.json matches the bundled engine', () => {
  const info = JSON.parse(read('engine/BUILD_INFO.json'));
  const bundle = fs.readFileSync(path.join(ROOT, 'engine/gavel-engine.cjs'));
  assert.equal(info.sha256, createHash('sha256').update(bundle).digest('hex'));
  assert.ok(
    info.gavelCommit === null || /^[0-9a-f]{40}$/.test(info.gavelCommit),
    'gavelCommit must be a full commit SHA, or null when it was not recorded',
  );
});

test('self-test runs the action from the commit under test', () => {
  const workflow = read('.github/workflows/self-test.yml');
  assert.equal(workflow.match(/uses: \.\/$/gm)?.length, 2);
  assert.doesNotMatch(workflow, /uses: jilimb0\/udpa-engine@/);
});

test('third-party actions are pinned by commit SHA', () => {
  const files = [
    'action.yml',
    ...fs.readdirSync(path.join(ROOT, '.github/workflows')).map((f) => `.github/workflows/${f}`),
  ];
  const unpinned = files.flatMap((file) =>
    [...read(file).matchAll(/uses:\s*(\S+)/g)]
      .map(([, ref]) => ref)
      .filter((ref) => !ref.startsWith('./') && !ref.startsWith('jilimb0/udpa-engine@'))
      .filter((ref) => !/@[0-9a-f]{40}$/.test(ref))
      .map((ref) => `${file}: ${ref}`),
  );
  assert.deepEqual(unpinned, []);
});
