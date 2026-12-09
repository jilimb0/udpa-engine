# UDPA Engine — Design Tool Instructions

Copy and paste the prompt below into **Additional instructions** in your AI design tool:

> Design for **UDPA Engine** (`jilimb0/udpa-engine@v1`), a composite GitHub Action implementing the **UDPA Institutional Quality & Security Gate** (deterministic assay, SARIF 2.1.0, Ed25519 passport, `architecture-diff.json`).
>
> - **Theme Mode:** Dark-first institutional audit aesthetic (`#090D16` canvas, `#111827` cards, `#0EA5E9` sky primary, `#6366F1` indigo passport accent, `#10B981` Pass / `#F59E0B` Advisory / `#EF4444` Breach).
> - **Target Platform:** GitHub PR-report & Job Summary cards (`760px` max width) + developer documentation (`1080px` max width).
> - **Key Screens / Components:**
>   1. **GateScoreBadge & PRReportSummaryCard:** Split status badge (`UDPA Gate | 92/100 PASS`), stage indicator (`Scale`), and artifact status rows (`udpa-audit.sarif`, `udpa-zk-passport.json`, `architecture-diff.json`).
>   2. **Advisory vs Strict Mode Comparison:** Visual callout showing `fail-on-breach: 'false'` (`::warning::` advisory) vs strict gate failure.
>   3. **Docs & Workflow Integration:** Copyable GitHub Actions YAML block + inputs/outputs reference table.
> - **Logos:** No raster logo attached yet; use a crisp geometric shield/gavel mark in `#0EA5E9` and `#6366F1`.
> - **Typography & Privacy:** Use **zero external CDN fonts** (`system-ui` + `ui-monospace` with `tabular-nums`). Never display source contents or secrets.
> - **Accessibility:** Meet **WCAG 2.1 AA** contrast (`>= 4.5:1`) and pair every status color with an explicit text label/icon.
