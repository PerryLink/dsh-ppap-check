# dsh-ppap-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**5,855**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-ppap-check)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-ppap-check` 是面向 DeepSeek Harness（DSH）的 PPAP（生产件批准程序）提交要素离线核对插件。它针对汽车零部件及制造供应链中的结构化 PPAP 提交清单（JSON / YAML），自动检查顾客要求要素的提交状态、提交日期、受控文件版本、表头零件号与提交等级、模板占位符残留及要素序号唯一性。

> **依据与边界声明**：因 AIAG《生产件批准程序（PPAP）手册》为商业出版物、本插件未附带标准原文，所有内置规则的默认级别均封顶为 `warn` 与 `info`。插件不内置提交等级（Level 1–5）与 18 项要素的默认对应表，`PP-001` 直接读取清单自身的「是否要求」列进行核对；提交等级合法取值（`PP-005`）出厂置空默认跳过。核对结果仅用于提交前自查提示，不替代主机厂 SQE 审核或 PSW 批准结论。

![dsh-ppap-check 工具卡片截图](docs/assets/dsh-ppap-check-tool-card-2026-12-13.png)

## 快速上手

1. 在 DeepSeek Harness 中安装并启用插件：

```bash
dsh plugin --profile <name> add dsh-ppap-check
```

### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(自带样例路径：`samples/quickstart/input/PP-001-unsafe.json`，零准备直接可测)*


2. 在对话中运行自带样例（`samples/quickstart/input/PP-001-unsafe.json`），或在仓库根目录执行本地脚本快速验证：

```bash
node samples/quickstart/run.mjs
```

样例核对预期输出 `1 issue(s) — error 0, warn 1, info 0` 与 `skipped: 1`。

**首跑对话示例**：*「用 `dsh-ppap-check` 核验 `samples/quickstart/input/PP-001-unsafe.json`，检查要求要素的提交状态、提交日期与受控文件版本号。」*

![快速上手运行结果截图](docs/assets/quickstart.png)


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **要求要素与提交日期核查（`PP-001`、`PP-002`）**：依据清单自身的「是否要求」列（匹配 `是`、`Y`、`yes`、`true`、`要求`、`√`）检查对应要素是否已提交，并核对已提交项是否填写提交日期。
- **受控文件版本校验（`PP-003`）**：检查设计记录、FMEA、控制计划、过程流程图、尺寸结果、MSA、PSW 等受控要素是否写明有效版本号。
- **表头元数据与等级口径（`PP-004`、`PP-005`）**：校验表头是否声明零件号（`partNo`）与提交等级（`level`），并支持按主机厂口径配置合法等级取值列表 `values`。
- **占位符清理与序号去重（`PP-006`、`PP-007`）**：识别要素栏中残留的模板占位符（如待填、TBD），并确保要素序号（`elementNo`）唯一。

## 工作原理

插件以离线只读方式读取用户提供的 JSON/YAML PPAP 提交清单（或内联 `material` 对象），加载内置或自定义 YAML 规则集，逐项执行 7 条齐备性与一致性核对，最终向 DSH 工具卡片输出问题定位、分级汇总与跳过项明细。

![dsh-ppap-check 工作流程图](docs/assets/dsh-ppap-check-flow-v5-light.svg)

## 命令、工具与界面

插件向 DeepSeek Harness 注册 1 个只读工具，并在对话区展示分级核对卡片：

| 工具名 | 必填输入 | 输出摘要 |
|---|---|---|
| `ppap_check` | `file`（本地 JSON/YAML 路径）或 `material`（结构化对象）二选一 | `issueCount`、分级统计（`error` / `warn` / `info`）、问题详情与 `skipped` 列表 |

完整参数与 7 条内置规则参考见 [docs/configuration.md](docs/configuration.md)。

## 配置

开箱即用即可运行 6 条核心核查规则。如需启用主机厂提交等级白名单（`PP-005`）或按项目屏蔽特定规则，可在 DSH 插件配置中设置 `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes` 或 `timeoutMs`（默认 `120000` 毫秒）：

```yaml
dsh-ppap-check:
  rulesFile: ./custom-ppap-rules.yaml
```

完整配置项与自定义规则示例请参阅 [配置与规则参考](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯离线零外联**：`network: false`、`writes: []`、`external: []`，不连接主机厂门户、不上传图纸或质量记录、不修改本地文件。
- **不内置商业标准映射**：不硬编码 Level 1–5 与要素必填矩阵，所有「是否要求」判定严格来自输入清单本身。
- **内容边界**：仅检查清单字段完整性、版本号与占位符，不核实尺寸测量数据、MSA 统计值或试验报告结论本身。
- **安全反馈**：安全漏洞上报请见 [SECURITY.md](SECURITY.md)。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **包管理器**：`pnpm@11.28.5`
- **运行平台**：Windows、macOS、Linux（纯 ESM，零运行时外部依赖）

## 扩展与进阶

- **按主机厂维护等级规则**：复制 `rules/ppap-check.yaml`，在 `PP-005` 中配置客户允许的等级列表（如 `Level 3`、`Level 4`）并通过 `rulesFile` 挂载。
- **配合 FMEA 与 SPC 插件联动**：在 PPAP 打包前结合 FMEA 表格核查与控制图规则核查，形成提交前质量自查闭环。
- **故障排查**：输入字段与占位符规则说明见 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)。

## FAQ

**为什么内置规则最高级别是 `warn` 而不是 `error`？**
因 AIAG PPAP 手册属受版权保护的商业出版物、本仓库未附带标准原文，遵循证据分级原则将全部内置规则封顶为 `warn` 与 `info`。

**为什么 `PP-005` 默认会被跳过？**
不同主机厂对提交等级的命名口径（如 `Level 3`、`三级`、`L3`）不统一，出厂将 `values` 留空，配置自定义规则后即自动启用。

**如果清单中「是否要求」列使用了自定义标记怎么办？**
可在自定义 `rulesFile` 中覆盖 `PP-001` 的 `conditionValues` 列表，加入本单位或客户模板使用的标识符号。

## 生态与互操作

`dsh-ppap-check` 属于 PerryLink 维护的 DeepSeek Harness 插件家族，可与 FMEA 表格核对（`dsh-fmea-table-check`）、SPC 统计过程控制（`dsh-spc-gbt-adapter`）及 SOP 同步核对（`dsh-sop-sync-check`）等制造质量插件协同使用。全部 99 个插件目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

在仓库根目录执行以下命令安装依赖、构建并运行全量门禁检查：

```bash
pnpm install
pnpm run build
pnpm run check
```

变更历史见 [CHANGELOG.md](CHANGELOG.md)。本项目采用 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
