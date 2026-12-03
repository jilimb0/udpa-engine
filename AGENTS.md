# udpa-engine — Agent Instructions

Inherits `/Users/jilimbo/Documents/Personal/AGENTS.md` and `/Users/jilimbo/Documents/Personal/orchestrator/golden-standards.md`.

## Pre-Flight
1. Read `.ai/ARCHITECTURE.md`, `.ai/CONVENTIONS.md`, and `.ai/COMMON_TASKS.md`.
2. Read only active `.ai/adr/NNNN-*.md` whose `Applies-To` matches the files you touch (never `.ai/adr/archive/`).
3. Treat `MUST`, `MUST NOT`, and `DO NOT RE-INTRODUCE` clauses in active ADRs as hard invariants.

## Engineering Rules
- **TDD-First:** Write a failing test before implementing new logic or bug fixes.
- **Zero-Leakage & GitOps:** Never commit `.env*` secrets, log unredacted PII/tokens, or run automatic `git push`.
- **Verification:** Run the repository's lint, typecheck, test, and build checks before reporting completion.
- **Docs Sync:** After architectural changes, update `.ai/*` / ADRs and verify with `node /Users/jilimbo/Documents/Personal/project-audit/tools/docs-sync-check.mjs`.
