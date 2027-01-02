# dsh-ppap-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応） · Node `^24.22.3 || >=26.13.1` · オフライン・ローカル読み取り専用プラグイン
<!-- /automd:compat -->

## 概要

`dsh-ppap-check` は、自動車部品および製造サプライチェーン向けの DeepSeek Harness（DSH）用 PPAP（生産部品承認プロセス）提出要素オフライン検証プラグインです。構造化された JSON / YAML 提出チェックリストを読み取り、顧客要求要素の提出状態、提出日、管理文書の版数、ヘッダー部品番号・提出レベル、テンプレートのプレースホルダ残留、要素番号の一意性を検証します。

> **基準と境界の注記**：AIAG『PPAP マニュアル』は商用出版物であり原文を同梱していないため、すべての組み込みルールの重要度は `warn` および `info` を上限としています。Level 1–5 の必須マトリクスはハードコードせず、`PP-001` はチェックリスト自身の「要求有無」列を直接参照します。`PP-005`（提出レベル許可リスト）は初期状態で空のためデフォルトでスキップされます。結果は提出前セルフチェック用途であり、OEM SQE 審査や PSW 承認を代替しません。

![dsh-ppap-check ツールカード画面](docs/assets/dsh-ppap-check-tool-card-2026-12-13.png)

## クイックスタート

1. DeepSeek Harness にプラグインをインストールして有効化します。

```bash
dsh plugin --profile <name> add dsh-ppap-check
```

### インストール後の最初の確認

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(同梱サンプル：`samples/quickstart/input/PP-001-unsafe.json`)*

2. チャットで同梱サンプルを実行するか、リポジトリルートでローカル検証スクリプトを実行します。

```bash
node samples/quickstart/run.mjs
```

期待出力：`1 issue(s) — error 0, warn 1, info 0` および `skipped: 1`。

![クイックスタート検証結果](docs/assets/quickstart.png)

## 主な機能

- **要求要素・提出日チェック（`PP-001`、`PP-002`）**：チェックリストの要求フラグ（`是`、`Y`、`yes`、`true`、`要求`、`√`）に基づき提出状況と提出日を確認します。
- **管理文書リビジョン検証（`PP-003`）**：設計記録、FMEA、コントロールプラン、工程フロー図、寸法結果、MSA、PSW などの管理文書に有効な版数があるか検証します。
- **ヘッダー項目・提出レベル検証（`PP-004`、`PP-005`）**：`partNo` と `level` の記載を確認し、顧客ごとの許可レベルリスト `values` の設定に対応します。
- **プレースホルダ検出・番号一意性（`PP-006`、`PP-007`）**：未記入のプレースホルダ残留と `elementNo` の重複を検出します。

## 動作の仕組み

ローカルの JSON/YAML PPAP チェックリスト（またはインラインの `material` オブジェクト）をオフライン読み取り専用で読み込み、組み込みまたはカスタムの YAML ルールセットで 7 ルールを順次評価し、重要度別サマリーとスキップ理由を DSH ツールカードに返します。

![dsh-ppap-check ワークフロー図](docs/assets/dsh-ppap-check-flow-v5-light.svg)

## コマンド・ツール・UI

DeepSeek Harness に読み取り専用ツールを 1 件登録し、構造化ツールカードを表示します。

| ツール名 | 必須入力 | 出力サマリー |
|---|---|---|
| `ppap_check` | `file`（ローカル JSON/YAML パス）または `material`（構造化オブジェクト） | `issueCount`、重要度別件数（`error` / `warn` / `info`）、指摘詳細、`skipped` 一覧 |

詳細なパラメータと 7 ルール一覧は [docs/configuration.md](docs/configuration.md) を参照してください。

## 設定

初期状態で 6 つの主要ルールが動作します。顧客別提出レベル検証（`PP-005`）の有効化やルール調整には、`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`（デフォルト `120000` ms）を設定します。

```yaml
dsh-ppap-check:
  rulesFile: ./custom-ppap-rules.yaml
```

全設定キーとカスタム YAML 例は [docs/configuration.md](docs/configuration.md) に記載しています。

## セキュリティ境界・権限・既知の制限

- **完全オフライン・読み取り専用**：`network: false`、`writes: []`、`external: []` を宣言し、外部通信やローカルファイル書き込みを行いません。
- **商用マトリクス非内蔵**：Level 1–5 の必須表は内蔵せず、入力チェックリストの要求列に厳密に従います。
- **検証範囲**：メタデータの欠落・版数・プレースホルダのみを検証し、寸法統計値や MSA・試験報告の妥当性は判定しません。
- **セキュリティ報告**：脆弱性の報告手順は [SECURITY.md](SECURITY.md) をご覧ください。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **パッケージマネージャ**：`pnpm@11.28.5`
- **対応プラットフォーム**：Windows、macOS、Linux（純粋 ESM、実行時外部依存なし）

## 拡張と応用

- **OEM 別プロファイル運用**：`rules/ppap-check.yaml` を複製し、`PP-005` の `values` に顧客許可レベル（例：`Level 3`、`Level 4`）を定義して `rulesFile` で読み込みます。
- **提出前品質ワークフロー連携**：`dsh-fmea-table-check`、`dsh-spc-gbt-adapter`、`dsh-sop-sync-check` と併用できます。
- **トラブルシューティング**：スキーマやプレースホルダ一致の詳細は [TROUBLESHOOTING.md](TROUBLESHOOTING.md) を参照してください。

## FAQ

**組み込みルールの上限が `error` ではなく `warn` なのはなぜですか？**
AIAG PPAP マニュアルは著作権保護された商用出版物であり原文を同梱していないため、すべての組み込みルールを `warn` / `info` 上限としています。

**`PP-005` がデフォルトでスキップされる理由は？**
OEM ごとに提出レベルの表記（`Level 3`、`L3` 等）が異なるため、初期状態では `values` を空にして誤検知を防いでいます。

**「要求有無」列に独自記号を使っている場合は？**
カスタム `rulesFile` で `PP-001` の `conditionValues` を上書きして独自記号を追加してください。

## エコシステムと相互運用

`dsh-ppap-check` は PerryLink の DeepSeek Harness プラグイン群に属し、`dsh-fmea-table-check`、`dsh-spc-gbt-adapter`、`dsh-sop-sync-check` と連携できます。全プラグイン一覧は [docs/family.md](docs/family.md) にあります。

## 開発とライセンス

リポジトリルートで依存関係のインストール、ビルド、全検証を実行します。

```bash
pnpm install
pnpm run build
pnpm run check
```

変更履歴は [CHANGELOG.md](CHANGELOG.md) を参照してください。[Apache-2.0](LICENSE) ライセンスで公開されています。

<!-- automd:footer -->
<!-- /automd:footer -->
