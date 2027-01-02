# dsh-ppap-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Offline local read-only plugin
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **5,855** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-ppap-check); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-ppap-check` is an offline verification plugin for DeepSeek Harness (DSH) built for automotive and manufacturing PPAP (Production Part Approval Process) submission checklists. Operating on structured JSON/YAML checklists, it validates customer-required element submissions, submission dates, controlled document revisions, header part number and level metadata, leftover template placeholders, and unique element numbers.

> **Standards & Boundary Notice**: Because the AIAG *Production Part Approval Process (PPAP)* manual is a commercial publication whose full text is not bundled, all built-in rule severities are capped at `warn` and `info`. The plugin does not hardcode Level 1–5 element matrices; `PP-001` reads each checklist's own "required" column directly, and `PP-005` ships with an empty `values` list (skipped by default). Findings serve as pre-submission quality checks only and do not substitute for OEM SQE review or PSW approval.

![dsh-ppap-check tool card screenshot](docs/assets/dsh-ppap-check-tool-card-2026-12-13.png)

## Quick Start

1. Install and enable the plugin in DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-ppap-check
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/PP-001-unsafe.json`)*


2. Run the bundled sample (`samples/quickstart/input/PP-001-unsafe.json`) in chat, or execute the local verification script:

```bash
node samples/quickstart/run.mjs
```

Expected output on the sample: `1 issue(s) — error 0, warn 1, info 0` and `skipped: 1`.

**First-run chat prompt:** *"Check `samples/quickstart/input/PP-001-unsafe.json` with `dsh-ppap-check` for missing required elements, submission dates, and controlled document revisions."*

![Quickstart verification output](docs/assets/quickstart.png)

## Core Capabilities

- **Required Element & Submission Date Checks (`PP-001`, `PP-002`)**: Reads the checklist's required flag (`是`, `Y`, `yes`, `true`, `要求`, `√`) to confirm required elements are submitted and carry valid submission dates.
- **Controlled Document Revision Validation (`PP-003`)**: Ensures controlled elements (design records, FMEA, control plan, process flow diagram, dimensional results, MSA, PSW, etc.) declare revision numbers.
- **Header Metadata & Submission Level (`PP-004`, `PP-005`)**: Checks header declarations for `partNo` and `level`, and supports customer-specific allowed level lists via `values`.
- **Placeholder Detection & Unique Numbering (`PP-006`, `PP-007`)**: Flags leftover template placeholders and verifies that every `elementNo` is unique.

## How It Works

The plugin reads a local JSON/YAML PPAP checklist (or inline `material` object) in offline read-only mode, loads the built-in or custom YAML rule pack, evaluates all 7 completeness and consistency rules deterministically, and returns graded issues and skip explanations to the DSH tool card.

![dsh-ppap-check workflow diagram](docs/assets/dsh-ppap-check-flow-v5-light.svg)

## Commands, Tools & UI

The plugin registers 1 read-only tool in DeepSeek Harness and presents results in a structured tool card:

| Tool | Required Input | Output Summary |
|---|---|---|
| `ppap_check` | Either `file` (local JSON/YAML path) or `material` (structured object) | `issueCount`, severity breakdown (`error` / `warn` / `info`), findings, and `skipped` list |

Full parameter documentation and the 7-rule table are in [docs/configuration.md](docs/configuration.md).

## Configuration

Six core rules run out of the box. Configure `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, or `timeoutMs` (default `120000` ms) to enable customer submission-level validation (`PP-005`) or customize active rules:

```yaml
dsh-ppap-check:
  rulesFile: ./custom-ppap-rules.yaml
```

See [docs/configuration.md](docs/configuration.md) for all configuration keys and custom YAML examples.

## Security Boundaries, Permissions & Known Limitations

- **Offline & Read-Only**: Declares `network: false`, `writes: []`, and `external: []`—no OEM portal connections, no data uploads, and no file writes.
- **No Commercial Matrix Embedded**: Does not embed copyrighted AIAG Level 1–5 requirement tables; requirement flags come strictly from your checklist input.
- **Scope Boundary**: Checks metadata completeness, revisions, and placeholders only; does not validate dimensional test statistics, MSA studies, or lab certificates.
- **Security Policy**: Report security concerns per [SECURITY.md](SECURITY.md).

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Package Manager**: `pnpm@11.28.5`
- **Platforms**: Windows, macOS, Linux (pure ESM, zero runtime dependencies)

## Extensions & Advanced Usage

- **OEM-Specific Submission Profiles**: Copy `rules/ppap-check.yaml`, populate `values` in `PP-005` (e.g., `Level 3`, `Level 4`), and mount it via `rulesFile`.
- **Pre-Submission Quality Workflow**: Pair with `dsh-fmea-table-check`, `dsh-spc-gbt-adapter`, and `dsh-sop-sync-check` before submitting a PPAP package.
- **Troubleshooting**: See [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for schema and placeholder matching details.

## FAQ

**Why are all built-in rules capped at `warn` instead of `error`?**
Because the AIAG PPAP manual is a commercial publication whose verbatim text is not included in the repository, rule severities are capped at `warn` and `info`.

**Why is `PP-005` skipped by default?**
OEMs label submission levels differently (`Level 3`, `L3`, etc.). Keeping `values` empty by default avoids false positives until you define your customer's naming convention.

**What if my checklist uses custom markers in the "required" column?**
Override `conditionValues` on `PP-001` in a custom `rulesFile` to include your template's symbols.

## Ecosystem & Interoperability

`dsh-ppap-check` belongs to the PerryLink DeepSeek Harness plugin family and pairs with `dsh-fmea-table-check`, `dsh-spc-gbt-adapter`, and `dsh-sop-sync-check`. Browse all 99 family plugins in [docs/family.md](docs/family.md).

## Development & License

Install dependencies, build, and run the full check suite from the repository root:

```bash
pnpm install
pnpm run build
pnpm run check
```

Release notes are in [CHANGELOG.md](CHANGELOG.md). Licensed under the [Apache-2.0](LICENSE) License.

<!-- automd:footer -->
<!-- /automd:footer -->
