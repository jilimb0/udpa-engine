# Common Development Tasks: udpa-engine

## 1. Update the bundled engine
1. In `gavel`, run `pnpm build:udpa-engine` to build `dist/bin/gavel-engine.cjs` (bundles `typescript` inline).
2. Copy `dist/bin/gavel-engine.cjs` to `engine/gavel-engine.cjs`.
3. Update `engine/BUILD_INFO.json`: `gavelCommit` = `git rev-parse HEAD` in a clean `gavel` checkout, `sha256` = `shasum -a 256 engine/gavel-engine.cjs`. `tests/release-integrity.test.mjs` checks the hash.
4. Commit here and wait for the self-test workflow to pass.
5. Move the tag manually (no automatic push): `git tag -f v1` then push after owner approval.

## 2. Use the gate in a project
Add `uses: jilimb0/udpa-engine@v1` with `target-path`, `min-score`, and optionally `fail-on-breach: 'false'` for advisory runs.

## 3. Add an input
1. Add it to `action.yml` with a default that preserves current behavior.
2. Pass it to the `run` step through `env:` and use the quoted variable; never put `${{ }}` inside `run`.
3. Document it in `README.md` and verify via the self-test workflow.
