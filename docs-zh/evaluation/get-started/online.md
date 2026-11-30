---
title: 评估生产流量
sidebarTitle: 评估生产流量
description: 在 Langfuse 中给线上生产追踪打分。设置一个评估器和一条规则，对传入的观测运行 LLM-as-a-Judge 或代码检查。
---

# 评估生产流量

本指南带你给 Langfuse 中线上生产追踪打分。如果你还不清楚要评估什么，先从[选择评估什么](https://langfuse.com/academy/evaluate/choosing-what-to-evaluate)开始。关于评估器、评分与规则如何配合，见[核心概念](https://langfuse.com/docs/evaluation/core-concepts)。

**从 Langfuse 开始** [注册](https://langfuse.com/cloud)

## Agent 安装

安装 [Langfuse Agent Skill](https://github.com/langfuse/skills)，让你的编码 agent 访问 Langfuse 的全部功能。

**让你的编码 agent 来做**

让编码 agent 指向 [GitHub 仓库](https://github.com/langfuse/skills)安装这个 skill，并指示它开始做在线评估。

```txt filename="Agent instruction"
Install the Langfuse Agent Skill from github.com/langfuse/skills
and use it to set up online evaluation for this application
with Langfuse.
```

**Langfuse MCP**

_**要求** 一个支持 [MCP skills](https://modelcontextprotocol.io/extensions/skills/overview) 的 MCP 客户端（例如 Claude Code 2.1.331 或更高版本），以及一对项目范围的 API 密钥。_

连接 [Langfuse MCP server](https://langfuse.com/docs/api-and-data-platform/features/mcp-server#bundled-skills) 以自动加载内置的 skill：

```bash
export LANGFUSE_PUBLIC_KEY="pk-lf-..."
export LANGFUSE_SECRET_KEY="sk-lf-..."
# EU region
export LANGFUSE_HOST="https://cloud.langfuse.com"
# US region: https://us.cloud.langfuse.com
# Japan region: https://jp.cloud.langfuse.com
# HIPAA region: https://hipaa.cloud.langfuse.com
# Self-hosted: your deployment URL

claude mcp add --transport http langfuse "$LANGFUSE_HOST/api/public/mcp" \
  --header "Authorization: Basic $(printf '%s:%s' "$LANGFUSE_PUBLIC_KEY" "$LANGFUSE_SECRET_KEY" | base64 | tr -d '\n')"
```

其他 MCP 客户端见 [MCP server 设置](https://langfuse.com/docs/api-and-data-platform/features/mcp-server#set-up)。

然后向你的 agent 提问：

```txt filename="Agent instruction"
Set up online evaluation for this application with Langfuse.
```

**Cursor 插件**

Langfuse 有一个 [Cursor Plugin](https://cursor.com/docs/plugins)，其中已自动包含这个 skill。

[在 Cursor 中安装插件](https://cursor.com/marketplace/langfuse)

然后向你的 agent 提问：

```txt filename="Agent instruction"
Set up online evaluation for this application with Langfuse.
```

**手动安装**

通过 npm 安装（[skills CLI](https://www.npmjs.com/package/skills)）：

```bash
npx skills add langfuse/skills --skill "langfuse"
```

如果你想直接指定某个 agent：

```bash
npx skills add langfuse/skills --skill "langfuse" --agent "<agent-id>"
```

<Details>
<Summary>你也可以手动克隆这个 skill</Summary>

1. 把仓库克隆到一个稳定的位置

```bash
git clone https://github.com/langfuse/skills.git /path/to/langfuse-skills
```

2. 确认你的 agent 的 skills 目录已存在

```bash
mkdir -p /path/to/<agent-skill-root>/skills
```

3. 为 skill 文件夹建立符号链接

```bash
ln -s /path/to/langfuse-skills/skills/langfuse /path/to/<agent-skill-root>/skills/langfuse
```

</Details>

然后向你的 agent 提问：

```txt filename="Agent instruction"
Set up online evaluation for this application with Langfuse.
```

## 手动设置

这条路径在 Langfuse UI 中设置在线评估。你先创建一个评估器（如何打分），在真实观测上测试它，然后挂上一条[规则](https://langfuse.com/docs/evaluation/core-concepts#evaluators-and-rules)（哪些传入观测要打分）。

_[视频：端到端设置在线评估](https://static.langfuse.com/docs-videos/2026-08-22-new-eval-experience.mp4)：Evaluators > “New evaluator” > LLM-as-a-judge 模板 “Detect Out-of-Scope Request”。把样本筛选到支持机器人的 generation，在一个样本上运行 judge（评分为 false 并给出理由），点击 “Create evaluator”，在 “Evaluator saved” 对话框中，把配置好的筛选条件复用为针对传入观测的规则。_

<Steps>

### 创建评估器

打开 [Evaluators 页面](https://cloud.langfuse.com/project/~/evals)，点击 **New evaluator**。选一个模板，或从零创建评估器。

![Evaluators 页面，带有 New evaluator 按钮和模板起点](https://langfuse.com/images/docs/evaluation/create-evaluator.png)

- **[LLM-as-a-Judge](https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge) 用 LLM 打分。** 适合需要语言理解的质量维度，比如相关性、语气，或某个请求是否超出范围。你需要先配置一个 [LLM 连接](https://langfuse.com/docs/administration/llm-connection)。
- **[决策模型评估器](https://langfuse.com/docs/evaluation/evaluation-methods/decision-models) 提出带类型的问题。** 适合你想在每个观测上都拿到的标签、评分档位或是/否标记。你需要先配置一个提供决策模型的 [LLM 连接](https://langfuse.com/docs/administration/llm-connection)。
- **[代码评估器](https://langfuse.com/docs/evaluation/evaluation-methods/code-evaluators) 是一个 Python 或 TypeScript 的 `evaluate` 函数。** 适合确定性检查，比如 JSON 合法性、必填字段或关键词规则。

### 在样本观测上测试

在右侧筛选出有代表性的生产观测，选择其中一个，运行评估器，反复迭代直到结果符合你的预期。

![用样本观测测试 LLM-as-a-Judge 评估器](https://langfuse.com/images/docs/evaluation/test-llm-evaluator.png)

### 给传入追踪挂上规则

保存评估器后，用你在测试时使用的筛选条件创建一条[规则](https://langfuse.com/docs/evaluation/core-concepts#evaluators-and-rules)，或把评估器挂到已有规则上。

规则定义**哪些**传入观测会被打分：筛选条件、采样率和一个或多个评估器。查看过去七天匹配的数据量。对 LLM-as-a-Judge，还要查看预估成本，必要时降低采样率。

### 在生产追踪上查看评分

新匹配到的观测在到达时就会收到评分。打开一个已打分的观测，查看评分值和 judge 给出的理由，然后用[评分分析](https://langfuse.com/docs/evaluation/scores/score-analytics)或[自定义仪表盘](https://langfuse.com/docs/metrics/features/custom-dashboards)持续观察这个指标。

你也可以用[批量评估](https://langfuse.com/docs/evaluation/core-concepts#batch-evaluation)在选定的历史观测上运行同一个评估器。

_[为什么我的观测级评估器没有执行？](https://langfuse.com/faq/all/observation-eval-not-executing)_

</Steps>

## 给线上流量打分的其他方式

自动评估器是持续给生产打分最快的方式。下面这些方法同样能给线上数据附加[评分](https://langfuse.com/docs/evaluation/scores/overview)：

| 如果你想……                            | 使用                                                                                                                                                                         |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 人工审阅一部分追踪样本                | [通过 UI 评分](https://langfuse.com/docs/evaluation/evaluation-methods/scores-via-ui)、[标注队列](https://langfuse.com/docs/evaluation/evaluation-methods/annotation-queues) |
| 收集用户给出的点赞/点踩或其他反馈信号 | [用户反馈](https://langfuse.com/docs/observability/features/user-feedback)                                                                                                   |
| 从你自己的流水线或 agent 推送评分     | [通过 API/SDK 评分](https://langfuse.com/docs/evaluation/evaluation-methods/scores-via-sdk)                                                                                  |

## 下一步

- [阅读 Langfuse Academy 的评估模块](https://langfuse.com/academy/evaluate)，决定要衡量什么，以及如何写出可信赖的评估器
- [设置告警](https://langfuse.com/docs/observability/features/alerts)，在评分低于阈值时收到通知
- [在自定义仪表盘中分析质量](https://langfuse.com/docs/metrics/features/custom-dashboards)
