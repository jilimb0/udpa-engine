# Changelog

All notable changes to `udpa-engine` are documented in this file.

## [Unreleased]
- Security: action inputs reach the gate script through `env:` and can no longer run as shell code.
- `min-purity` / `min-score` must be numeric (a non-number used to disable the gate); a blank value means 80.
- Self-test runs the action from the commit under test (`uses: ./`) and all tests; the SARIF upload action is pinned by SHA.
- Added `engine/BUILD_INFO.json` with the bundle SHA-256 and the `gavel` source commit.

## [v1] - 2026-12-03
- Added root governance baseline (`.editorconfig`, `SECURITY.md`, `renovate.json`, `AGENTS.md`, `.lefthook.yml`).
- Added `tests/action.test.mjs` smoke test for `action.yml` and bundled `engine/gavel-engine.cjs`.
