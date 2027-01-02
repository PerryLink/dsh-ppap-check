# PPAP Element Check (`dsh-ppap-check`)

An offline, read-only DeepSeek Harness plugin for automotive and manufacturing PPAP (Production Part Approval Process) submission checklists. Given a structured JSON/YAML checklist, it validates customer-required element status, submission dates, controlled document revisions, header part numbers and levels, leftover template placeholders, and unique element numbering.

![dsh-ppap-check tool card screenshot](assets/dsh-ppap-check-tool-card-2026-12-13.png)

## What It Checks

- **Required Elements & Dates (`PP-001`, `PP-002`)**: Reads the checklist's own required column (`是`, `Y`, `yes`, `true`, `要求`, `√`) to confirm required elements are submitted with dates.
- **Controlled Document Revisions (`PP-003`)**: Verifies revision numbers on controlled elements such as design records, FMEA, control plans, process flow diagrams, dimensional results, MSA, and PSW.
- **Header Metadata & OEM Level Lists (`PP-004`, `PP-005`)**: Checks `partNo` and `level` declarations and supports OEM-specific allowed level lists via custom `rulesFile`.
- **Placeholders & Unique Numbering (`PP-006`, `PP-007`)**: Flags leftover template placeholders (`TBD`, etc.) and duplicate `elementNo` entries.

## Try This First

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/PP-001-unsafe.json`; expected output: `1 issue(s) — error 0, warn 1, info 0` and `skipped: 1`.)*

![Quickstart verification output](assets/quickstart.png)

## Security & Scope Boundaries

- **Offline & Read-Only**: Declares `network: false`, `writes: []`, and `external: []`—no portal connections, no uploads, and no local file modifications.
- **Standards & Severity Cap**: Because the AIAG PPAP manual is a commercial publication not bundled here, no Level 1–5 matrix is hardcoded; built-in rules cap at `warn` / `info`, and `PP-005` ships empty (skipped by default).
- **Review Scope**: Pre-submission self-check only; does not replace OEM SQE review or PSW approval.
