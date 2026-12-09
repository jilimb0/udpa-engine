---
version: "alpha"
name: "UDPA Engine"
description: "UDPA Institutional Quality & Security Gate (jilimb0/udpa-engine@v1) — design system for developer docs, PR-report badges, SARIF 2.1.0 audit summaries, and Ed25519 passport status UI."
colors:
  primary: "#0EA5E9"
  primary-foreground: "#FFFFFF"
  accent: "#6366F1"
  background: "#090D16"
  surface: "#111827"
  surface-elevated: "#1E293B"
  foreground: "#F8FAFC"
  muted: "#94A3B8"
  border: "#1F2937"
  pass: "#10B981"
  advisory: "#F59E0B"
  breach: "#EF4444"
typography:
  sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
  mono: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
  base-size: "14px"
  scale: "1.2"
rounded:
  card: "10px"
  badge: "6px"
  pill: "9999px"
spacing:
  unit: "4px"
  card-padding: "16px 20px"
  section-gap: "24px"
components:
  - "GateScoreBadge"
  - "PRReportSummaryCard"
  - "PassportVerificationPill"
  - "ArchitectureDiffRow"
  - "SarifFindingItem"
  - "WorkflowYamlSnippet"
---

# UDPA Engine Design System

## Overview

`udpa-engine` (`jilimb0/udpa-engine@v1`) is the single-source-of-truth composite GitHub Action implementing the **UDPA Institutional Quality & Security Gate**. It runs the bundled Gavel CLI (`engine/gavel-engine.cjs`) to emit deterministic quality scores, SARIF 2.1.0 audit files, Ed25519 cryptographic passports, and `architecture-diff.json` (`gavel/floorplan-diff@1`). Its design system focuses on **high-signal institutional trust**: crisp PR-report badges, GitHub Job Summary tables, and deterministic pass/advisory/breach status indicators.

## Colors

| Token | Value | Usage |
| :--- | :--- | :--- |
| `--udpa-primary` | `#0EA5E9` | Documentation links, action version tags (`@v1`), focus rings |
| `--udpa-accent` | `#6366F1` | Cryptographic passport / Ed25519 verification badges |
| `--udpa-bg` | `#090D16` | Dark documentation & report viewer canvas |
| `--udpa-surface` | `#111827` | PR summary cards, YAML workflow blocks |
| `--udpa-surface-elevated` | `#1E293B` | Table headers, interactive row hover |
| `--udpa-fg` | `#F8FAFC` | Primary headings, score readouts |
| `--udpa-muted` | `#94A3B8` | Stage labels (`Scale`), timestamps, artifact paths |
| `--udpa-border` | `#1F2937` | Card and table borders |
| `--udpa-pass` | `#10B981` | Score `>= min-score`, verified passport, gate passed |
| `--udpa-advisory` | `#F59E0B` | `fail-on-breach: 'false'` (`::warning::` advisory mode) |
| `--udpa-breach` | `#EF4444` | Score below threshold, gate failed |

## Typography

- **Sans (`--udpa-font-sans`):** `system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif` — zero external CDN fonts.
- **Mono (`--udpa-font-mono`):** `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace` — used for `min-score: '85'`, `udpa-audit.sarif`, `udpa-zk-passport.json`, `architecture-diff.json`, and GitHub Actions YAML.
- **Numeric:** `font-variant-numeric: tabular-nums` for score counters (`88 / 100`), purity metrics, and finding counts.

## Layout

- **PR Report / Job Summary:** Compact `760px` max-width markdown/HTML card layout optimized for GitHub PR comments and Actions Job Summaries.
- **Docs Portal:** `1080px` max-width container with `24px` section spacing and clean input/output reference tables.

## Elevation & Depth

- **Flat, audit-grade precision:** `1px solid #1F2937` borders with zero ornamental shadows; status emphasis comes from `3px` left-border semantic stripes (`#10B981`, `#F59E0B`, `#EF4444`).

## Shapes

- **PRReportSummaryCard:** `10px` radius.
- **GateScoreBadge (Shields-style):** `6px` radius (split label/value pill).
- **PassportVerificationPill / Stage Tag:** `9999px` pill radius.

## Components

- **GateScoreBadge:** Split two-tone badge (`UDPA Gate` | `92 / 100 PASS` or `ADVISORY` or `BREACH`) for READMEs and PR headers.
- **PRReportSummaryCard:** Displays target stage (`Scale`), numeric score vs `min-score`, and artifact links (`sarif-file`, `passport-file`, `architecture-diff-file`).
- **PassportVerificationPill:** Ed25519 signature status pill (`Verified` / `Unverified`) without exposing any key material.
- **ArchitectureDiffRow:** Compact diff line for `gavel/floorplan-diff@1` showing structural additions/removals without printing source contents.
- **SarifFindingItem:** Severity-tagged finding row (`error`, `warning`, `note`) with rule ID and file location.

## Do's and Don'ts

- **Do** use `tabular-nums` for all scores and thresholds.
- **Do** distinguish `PASS` (`#10B981`), `ADVISORY` (`#F59E0B`), and `BREACH` (`#EF4444`) with both color AND explicit text/icon labels (WCAG AA).
- **Do** use system fonts only (zero external CDN fonts).
- **Don't** print source file contents, secrets, tokens, or customer data in `architecture-diff` or PR-report UI.
- **Don't** use decorative gradients or heavy shadows that obscure audit readability.
