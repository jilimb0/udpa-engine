import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";

const ROOT = resolve(import.meta.dirname, "..");

test("action.yml declares composite UDPA Engine metadata and inputs", () => {
  const actionPath = resolve(ROOT, "action.yml");
  assert.equal(existsSync(actionPath), true);
  const content = readFileSync(actionPath, "utf8");
  assert.match(content, /^name:\s*'UDPA Engine/m);
  assert.match(content, /min-purity:/);
  assert.match(content, /gavel-engine\.cjs/);
});

test("bundled gavel-engine.cjs exists in engine/", () => {
  const enginePath = resolve(ROOT, "engine/gavel-engine.cjs");
  assert.equal(existsSync(enginePath), true);
});
