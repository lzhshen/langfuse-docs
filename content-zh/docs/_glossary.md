---
title: 翻译术语表与规则
description: content-zh/docs 目录所有译文的统一术语与结构约束，翻译前必读。
---

# 翻译术语表与规则

本文件是 `content-zh/docs/` 全部译文的唯一契约。每一篇译文都必须与源文件（`public/md-src/docs/` 下同名 `.md`）逐行对应，只翻译自然语言。

## 一、必须保留原样的内容

以下内容**不得翻译、不得改动、不得重排**：

- 代码块：围栏行（三个反引号那一行）与围栏内全部内容，包括 `filename="..."` 等 info string。
- 行内代码（反引号内容）：按钮名、字段名、API 路径、环境变量、SDK 标识符、枚举值。
- URL、图片地址、`href`、`src`、跨页锚点（形如 `https://langfuse.com/...md#slug`）保持原样。
- JSX/MDX 标签及其属性：标签名、`variant`、`className`、`highlightColumn`、`filters`、`sections`、`src`、`title`、`allow` 等属性值与结构。
- 表格分隔行（`| --- |`）以及表格的行列数量。
- frontmatter 的键名与顺序；`noindex`、`category` 等非自然语言值。
- 有序列表的编号与缩进、引用层级、空行位置。

## 一之一、页内锚点必须重写

正文里的页内链接 `](#score-types)` 指向的是**标题的 slug**。标题译成中文后 slug 随之改变，原锚点必然失效，所以这类链接**必须**改成译后标题的 slug：

- 源：`## Score Types` + 正文 `[数据类型](#score-types)`
- 译：`## 评分类型` + 正文 `[数据类型](#评分类型)`

slug 按 GitHub/fumadocs 规则生成：小写拉丁字母保留，中文原样保留，空格转连字符，去掉标点。`## 常见问题（FAQ）` 的 slug 是 `常见问题faq`。

跨页链接（指向其他页面或带路径的 URL）里的锚点属于**目标页**，保持原样不动。

## 一之二、组件查找键必须跟着译名一起改

有些 MDX 组件的属性不是纯粹的英文标识符，而是**对正文文本做前缀匹配的查找键**。译了正文却留着英文键，组件会在运行时失败（详情点不开、筛选后表格空白）。这类属性值必须同步译成与译后文本一致：

- `CompatDetail name="Legacy read APIs"`：`name` 必须与表格该行首列的译名一致（如「已弃用的读取 API」）。
- `MatrixTable filters={[{ sections: ["Read APIs"] }]}`：`sections` 必须与表格分区标题行的译名一致（如「读取 API」）。
- 纯标识符属性（`variant="full"`、`className="…"`、`id="rest-api"`、`highlightColumn={3}`、`filterAliases` 的键与值、`src`、`href`）一律保持英文原样。

判断标准：该属性值是否要在页面上与其他文字做相等或前缀比较。是，就翻译；否，就保留。

## 二、必须翻译的内容

- 各级标题（`#` 到 `######`）的正文文字。
- 段落、列表项、表格单元格、图片 alt 文本、引用块。
- frontmatter 中 `title`、`sidebarTitle`、`seoTitle`、`description` 的**值**。
- JSX 组件内的可见文字，例如 `<Summary>…</Summary>`、`<CompatBadge variant="full">Full</CompatBadge>` 中的 `Full`、`<CardTitle>…</CardTitle>` 中的文字。
- 术语表的 `Categories:` / `Related:` / `Learn more` 等英文标签（见下表）。
- `txt` 代码块里的「给 coding agent 的指令」保持英文原文，不翻译。

## 三、术语表

表内术语**必须**按下表翻译。未列出的术语：首次出现时写成「中文（English）」，其后只用中文。

| 英文                                        | 中文                                                                        |
| ------------------------------------------- | --------------------------------------------------------------------------- |
| trace                                       | 追踪（trace）：首句可写「追踪（trace）」，其后用「追踪」                    |
| tracing                                     | 追踪                                                                        |
| observation                                 | 观测（observation）：其后用「观测」                                         |
| span / generation / event                   | span / generation / event（观测类型名，不译）                               |
| session                                     | 会话                                                                        |
| score                                       | 评分（score）：其后用「评分」                                               |
| score config                                | 评分配置                                                                    |
| evaluator                                   | 评估器                                                                      |
| evaluation                                  | 评估                                                                        |
| LLM-as-a-Judge                              | LLM-as-a-Judge（不译）                                                      |
| dataset                                     | 数据集                                                                      |
| dataset item                                | 数据集条目                                                                  |
| dataset run / dataset experiment            | 数据集实验                                                                  |
| experiment                                  | 实验                                                                        |
| prompt                                      | 提示词                                                                      |
| prompt management                           | 提示词管理                                                                  |
| prompt version                              | 提示词版本                                                                  |
| prompt label                                | 提示词标签                                                                  |
| playground                                  | Playground（不译）                                                          |
| project                                     | 项目                                                                        |
| organization                                | 组织                                                                        |
| API key                                     | API 密钥                                                                    |
| self-hosted                                 | 自托管                                                                      |
| deployment                                  | 部署                                                                        |
| ingestion                                   | 数据摄取（ingestion）：其后用「数据摄取」                                   |
| instrumentation                             | 埋点（instrumentation）：其后用「埋点」                                     |
| SDK                                         | SDK（不译）                                                                 |
| dashboard                                   | 仪表盘                                                                      |
| metrics                                     | 指标                                                                        |
| Metrics API / Observations API / Scores API | Metrics API / Observations API / Scores API（不译）                         |
| model                                       | 模型                                                                        |
| model definition                            | 模型定义                                                                    |
| cost                                        | 成本                                                                        |
| token                                       | token（不译）                                                               |
| latency                                     | 延迟                                                                        |
| annotation queue                            | 标注队列                                                                    |
| rule                                        | 规则                                                                        |
| backfill                                    | 回填                                                                        |
| guardrail                                   | 护栏                                                                        |
| agent                                       | agent（不译，作为观测类型或产品概念时）；指「智能体应用」时写「agent 应用」 |
| agent skill                                 | Agent Skill（产品名，不译）                                                 |
| MCP server                                  | MCP server（不译）                                                          |
| OpenTelemetry / OTEL                        | OpenTelemetry（不译）                                                       |
| Cloud                                       | Cloud（不译，指 Langfuse Cloud）                                            |
| self-hosting                                | 自托管                                                                      |
| upgrade path                                | 升级路径                                                                    |
| troubleshooting                             | 故障排查                                                                    |
| get started                                 | 快速开始                                                                    |
| overview                                    | 概述                                                                        |
| concepts                                    | 概念                                                                        |
| best practices                              | 最佳实践                                                                    |
| feature                                     | 功能                                                                        |
| reference                                   | 参考                                                                        |
| glossary                                    | 术语表                                                                      |
| Also known as                               | 别称                                                                        |
| Categories                                  | 分类                                                                        |
| Related                                     | 相关                                                                        |
| Learn more                                  | 了解更多                                                                    |
| Requirements                                | 要求                                                                        |
| Limitations                                 | 限制                                                                        |
| Full                                        | 完全支持                                                                    |
| Deprecated                                  | 已弃用                                                                      |
| Removed                                     | 已移除                                                                      |
| Unsupported                                 | 不支持                                                                      |

## 四、文风

- 简体中文，技术文档语气，第二人称「你」（不用「您」）。
- 句子短，动作用动词开头；避免「可以…的」这类翻译腔。
- 英文用逗号处中文改用顿号；中英文之间加空格（`使用 Langfuse SDK`）。
- 中文标点：全角 `，。；：？！（）「」`；不要用中间点 U+00B7 作分隔符。
- 不添加原文没有的解释、示例、注意事项。
- 标题层级不跳级；标题不加句号。

## 五、试点与全量

1. 先翻译 8 篇试点，确认文风与术语后再全量 132 篇。
2. 每篇译文由独立 subagent 完成，产出 `content-zh/docs/` 下与源文件相同的相对路径。
3. 完成后运行 `node scripts/verify-docs-zh.js`，结构校验必须零错误。
