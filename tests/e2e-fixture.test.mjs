import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const enginePath = path.join(repoRoot, 'engine', 'gavel-engine.cjs');

test('udpa-engine runs assay and floorplan E2E against a synthetic fixture project', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'udpa-e2e-fixture-'));
  try {
    fs.mkdirSync(path.join(tmpDir, 'src'), { recursive: true });
    fs.writeFileSync(
      path.join(tmpDir, 'package.json'),
      JSON.stringify(
        {
          name: 'fixture-app',
          version: '1.0.0',
          scripts: { test: 'node --test' },
        },
        null,
        2,
      ),
    );
    fs.writeFileSync(
      path.join(tmpDir, 'src', 'math.ts'),
      'export function add(a: number, b: number): number { return a + b; }\n',
    );
    fs.writeFileSync(
      path.join(tmpDir, 'src', 'math.test.ts'),
      'import assert from "node:assert/strict";\nimport { add } from "./math";\nassert.equal(add(1, 2), 3);\n',
    );

    const floorplanRaw = execFileSync('node', [enginePath, 'floorplan', tmpDir, '--floorplan-json'], {
      cwd: repoRoot,
      encoding: 'utf8',
    });
    const floorplan = JSON.parse(floorplanRaw);
    assert.ok(floorplan && typeof floorplan === 'object');

    const assayRaw = execFileSync('node', [enginePath, 'assay', tmpDir, '--json'], {
      cwd: repoRoot,
      encoding: 'utf8',
    });
    const assay = JSON.parse(assayRaw);
    assert.ok(assay && typeof assay === 'object');
    assert.equal(typeof assay.survivalIndex, 'number');
    assert.ok(Array.isArray(assay.vectors));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
