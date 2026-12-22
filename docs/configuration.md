# dsh-ppap-check 配置与规则参考

本文档汇总 `dsh-ppap-check` 的插件配置项、工具输入参数与完整规则清单（默认规则文件：`rules/ppap-check.yaml`）。

## 插件配置项

在 DeepSeek Harness 配置文件的 `dsh-ppap-check` 插件节点下支持以下选项：

| 配置项 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `rulesFile` | `string` | 内置 `rules/ppap-check.yaml` | 自定义规则集 YAML 文件路径，用于配置顾客指定提交等级或受控要素口径 |
| `disabledRules` | `string[]` | `[]` | 按规则编号屏蔽不需要执行的规则（如 `["PP-005"]`） |
| `onlyRules` | `string[]` | `[]` | 仅运行指定规则编号；非空时优先于 `disabledRules` |
| `skipNotes` | `Record<string, string>` | `{}` | 为已跳过规则补充项目或主机厂内部口径说明，原样写入报告 |
| `timeoutMs` | `number` | `120000` | 单次核对执行的超时上限（毫秒） |

## 工具输入参数（`ppap_check`）

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `file` | `string` | 与 `material` 二选一 | 本地 PPAP 提交要素清单文件路径（JSON / YAML） |
| `material` | `object` | 与 `file` 二选一 | 直接传入的 PPAP 提交清单结构化对象 |

## 内置规则清单

> 因 AIAG《生产件批准程序（PPAP）手册》为商业出版物、本插件未附带标准原文，所有内置规则默认级别封顶为 `warn`/`info`。本插件不内置 Level 1–5 与 18 项要素的默认映射关系，`PP-001` 直接依据清单自身的「是否要求」列开展核对。

| 规则编号 | 默认级别 | 依据来源 | 检查内容 | 关键参数与默认行为 |
|---|---|---|---|---|
| `PP-001` | `warn` | principle | 核查清单中标记为顾客要求的要素是否均已提交 | `conditionValues: ["是", "Y", "yes", "true", "要求", "√"]` |
| `PP-002` | `warn` | principle | 核查已提交要素是否填写有效的提交日期 | 无额外参数 |
| `PP-003` | `warn` | principle | 核查受控文件要素（设计记录、FMEA、控制计划、过程流程图、尺寸结果、MSA、PSW 等）是否填写版本号 | 受控要素关键词列表内置于规则文件 |
| `PP-004` | `warn` | principle | 核查表头是否声明零件号（`partNo`）与提交等级（`level`） | 无额外参数 |
| `PP-005` | `info` | local | 核查提交等级是否落在顾客允许的取值列表 `values` 内 | `values: []`（出厂留空，默认 `skipped`） |
| `PP-006` | `warn` | principle | 核查各要素栏位是否残留模板占位符（如 TBD、待填等） | 无额外参数 |
| `PP-007` | `warn` | principle | 核查清单中要素序号（`elementNo`）是否唯一 | 无额外参数 |

## 自定义规则示例

```yaml
# custom-ppap-rules.yaml
rules:
  - id: PP-005
    severity: warn
    params:
      values:
        - "Level 3"
        - "Level 4"
```
