# dsh-ppap-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 純離線本機唯讀外掛
<!-- /automd:compat -->

## 簡介

`dsh-ppap-check` 是面向 DeepSeek Harness（DSH）的 PPAP（生產件核准程序）提交要素離線核對外掛。它針對汽車零組件與製造供應鏈中的結構化 PPAP 提交清單（JSON / YAML），自動檢查顧客要求要素的提交狀態、提交日期、受控文件版本、表頭零件號與提交等級、範本佔位符殘留及要素序號唯一性。

> **依據與邊界聲明**：因 AIAG《生產件核准程序（PPAP）手冊》為商業出版物、本外掛未附帶標準原文，所有內建規則的預設級別均封頂為 `warn` 與 `info`。外掛不內建提交等級（Level 1–5）與 18 項要素的預設對照表，`PP-001` 直接讀取清單自身的「是否要求」欄進行核對；提交等級合法取值（`PP-005`）出廠置空預設跳過。核對結果僅供提交前自查提示，不替代主機廠 SQE 審核或 PSW 核准結論。

![dsh-ppap-check 工具卡片截圖](docs/assets/dsh-ppap-check-tool-card-2026-12-13.png)

## 快速上手

1. 在 DeepSeek Harness 中安裝並啟用外掛：

```bash
dsh plugin --profile <name> add dsh-ppap-check
```

### 裝完後第一句試試

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(內建範例路徑：`samples/quickstart/input/PP-001-unsafe.json`，零準備直接可測)*

2. 在對話中執行內建範例（`samples/quickstart/input/PP-001-unsafe.json`），或在儲存庫根目錄執行本機腳本快速驗證：

```bash
node samples/quickstart/run.mjs
```

範例核對預期輸出 `1 issue(s) — error 0, warn 1, info 0` 與 `skipped: 1`。

![快速上手執行結果截圖](docs/assets/quickstart.png)

## 核心能力

- **要求要素與提交日期核查（`PP-001`、`PP-002`）**：依據清單自身的「是否要求」欄（匹配 `是`、`Y`、`yes`、`true`、`要求`、`√`）檢查對應要素是否已提交，並核對已提交項是否填寫提交日期。
- **受控文件版本校驗（`PP-003`）**：檢查設計紀錄、FMEA、控制計畫、過程流程圖、尺寸結果、MSA、PSW 等受控要素是否寫明有效版本號。
- **表頭中繼資料與等級口徑（`PP-004`、`PP-005`）**：校驗表頭是否聲明零件號（`partNo`）與提交等級（`level`），並支援依主機廠口徑設定合法等級取值清單 `values`。
- **佔位符清理與序號去重（`PP-006`、`PP-007`）**：辨識要素欄中殘留的範本佔位符（如待填、TBD），並確保要素序號（`elementNo`）唯一。

## 工作原理

外掛以離線唯讀方式讀取使用者提供的 JSON/YAML PPAP 提交清單（或內聯 `material` 物件），載入內建或自訂 YAML 規則集，逐項執行 7 條齊備性與一致性核對，最終向 DSH 工具卡片輸出問題定位、分級彙總與跳過項明細。

![dsh-ppap-check 工作流程圖](docs/assets/dsh-ppap-check-flow-v5-light.svg)

## 命令、工具與介面

外掛向 DeepSeek Harness 註冊 1 個唯讀工具，並在對話區展示分級核對卡片：

| 工具名 | 必填輸入 | 輸出摘要 |
|---|---|---|
| `ppap_check` | `file`（本機 JSON/YAML 路徑）或 `material`（結構化物件）二選一 | `issueCount`、分級統計（`error` / `warn` / `info`）、問題詳情與 `skipped` 清單 |

完整參數與 7 條內建規則參考見 [docs/configuration.md](docs/configuration.md)。

## 設定

開箱即用即可執行 6 條核心核查規則。如需啟用主機廠提交等級白名單（`PP-005`）或按專案屏蔽特定規則，可在 DSH 外掛設定中指定 `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes` 或 `timeoutMs`（預設 `120000` 毫秒）：

```yaml
dsh-ppap-check:
  rulesFile: ./custom-ppap-rules.yaml
```

完整設定項與自訂規則範例請參閱 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **純離線零外聯**：`network: false`、`writes: []`、`external: []`，不連線主機廠入口網站、不上傳圖面或品質紀錄、不修改本機檔案。
- **不內建商業標準映射**：不硬編碼 Level 1–5 與要素必填矩陣，所有「是否要求」判定嚴格來自輸入清單本身。
- **內容邊界**：僅檢查清單欄位完整性、版本號與佔位符，不核實尺寸量測數據、MSA 統計值或試驗報告結論本身。
- **安全回報**：安全漏洞通報請見 [SECURITY.md](SECURITY.md)。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **套件管理器**：`pnpm@11.28.5`
- **執行平台**：Windows、macOS、Linux（純 ESM，零執行期外部依賴）

## 擴充與進階

- **依主機廠維護等級規則**：複製 `rules/ppap-check.yaml`，在 `PP-005` 中設定客戶允許的等級清單（如 `Level 3`、`Level 4`）並透過 `rulesFile` 掛載。
- **配合 FMEA 與 SPC 外掛聯動**：在 PPAP 打包前結合 `dsh-fmea-table-check`、`dsh-spc-gbt-adapter` 與 `dsh-sop-sync-check`，形成提交前品質自查閉環。
- **疑難排解**：輸入欄位與佔位符規則說明見 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)。

## FAQ

**為什麼內建規則最高級別是 `warn` 而不是 `error`？**
因 AIAG PPAP 手冊屬受版權保護的商業出版物、本儲存庫未附帶標準原文，遵循證據分級原則將全部內建規則封頂為 `warn` 與 `info`。

**為什麼 `PP-005` 預設會被跳過？**
不同主機廠對提交等級的命名口徑（如 `Level 3`、`三級`、`L3`）不統一，出廠將 `values` 留空，設定自訂規則後即自動啟用。

**如果清單中「是否要求」欄使用了自訂標記怎麼辦？**
可在自訂 `rulesFile` 中覆寫 `PP-001` 的 `conditionValues` 清單，加入本單位或客戶範本使用的識別符號。

## 生態與互操作

`dsh-ppap-check` 屬於 PerryLink 維護的 DeepSeek Harness 外掛家族，可與 `dsh-fmea-table-check`、`dsh-spc-gbt-adapter` 及 `dsh-sop-sync-check` 等製造品質外掛協同使用。全部家族外掛目錄見 [docs/family.md](docs/family.md)。

## 開發與授權條款

在儲存庫根目錄執行以下命令安裝依賴、建置並執行全量門禁檢查：

```bash
pnpm install
pnpm run build
pnpm run check
```

變更歷史見 [CHANGELOG.md](CHANGELOG.md)。本專案採用 [Apache-2.0](LICENSE) 授權條款開源。

<!-- automd:footer -->
<!-- /automd:footer -->
