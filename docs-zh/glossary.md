---
title: 术语表
description: Langfuse 文档中关键术语与概念的完整术语表。
---

# 术语表

本术语表给出 Langfuse 文档中关键术语与概念的定义。使用下方的筛选器按分类浏览，或搜索特定术语。

## A

### Agent

别称：观测类型

一种表示 AI agent 工作流的观测类型，涵盖多步推理过程、工具编排与自主决策。用于追踪 agent 的行为与交互。

分类：可观测性

相关：观测、工具、Agent 图谱、Span

[了解更多](https://langfuse.com/docs/observability/features/observation-types)

### Agent 图谱

Langfuse 中复杂 AI agent 工作流的可视化表示。Agent 图谱展示追踪内观测的流转，帮助你理解并调试多步推理过程与 agent 交互。

分类：可观测性

相关：追踪、观测、Agent、Span

[了解更多](https://langfuse.com/docs/observability/features/agent-graphs)

### Agent 访问

让 AI agent 以编程方式处理 Langfuse 数据与工作流的方式，可通过 Langfuse Agent Skill、CLI 或 MCP server 使用，覆盖可观测性、评估与提示词管理。

分类：平台

相关：MCP Server、Public API、SDK、Langfuse CLI

[了解更多](https://langfuse.com/docs/observability/features/agentic-access)

### AI 工程循环

一种持续改进 AI 系统的生命周期，把生产环境的可见性与开发工作流连在一起。它从追踪和监控真实行为出发，进而构建数据集、运行实验、评估改动，然后开始下一轮循环。

分类：可观测性、评估

相关：追踪、LLM-as-a-Judge、数据集、评估器

[了解更多](https://langfuse.com/academy/ai-engineering-loop)

### 告警

基于阈值的指标通知，指标例如成本、延迟或评估器评分。阈值被触发时，Langfuse 会通知 Slack 频道、触发 GitHub Action，或通过自动化调用 webhook。

分类：可观测性、平台

相关：评估器、评分、在线评估

[了解更多](https://langfuse.com/docs/observability/features/alerts)

### 标注队列

一种人工评估方法，让领域专家检查追踪、观测或会话，并为其添加评分与评论。适合构建标准答案、系统化标注与团队协作。

分类：评估

相关：评分、追踪、会话、在线评估

[了解更多](https://langfuse.com/docs/evaluation/evaluation-methods/annotation-queues)

### API 密钥

用于向 Langfuse API 与各 SDK 认证的凭据。API 密钥由公钥与私钥组成。项目 API 密钥在项目设置中管理，可限制为 Developer、Viewer、Application 或 Scores ingestion 等权限。项目 API 密钥与组织 API 密钥都可以设置过期日期。

分类：平台、API

相关：项目、组织 API 密钥、Public API、SDK

[了解更多](https://langfuse.com/docs/administration/rbac#api-keys)

## B

### 回填

把评估器挂到规则上时，让它对近期历史观测运行，这样在线评估从一开始就包含规则启用前到达数据的评分。

分类：评估

相关：在线评估、规则、评估器、批量评估

[了解更多](https://langfuse.com/docs/evaluation/core-concepts#backfill-evaluator-scores)

### 基线

别称：基线运行

已审核、并作为对比基准的实验运行，候选运行会与它比较。实验对比视图显示相对于基线的评分变化，并允许你筛选条目以找出退化。

分类：评估

相关：数据集实验、数据集、评分

[了解更多](https://langfuse.com/docs/evaluation/experiments/compare-experiments)

### 批量评估

对选定的一批历史观测在摄取完成后评分。适合用现有生产数据测试新增或更新过的评估器。

分类：评估

相关：在线评估、回填、评估器、观测

[了解更多](https://langfuse.com/docs/evaluation/core-concepts#batch-evaluation)

### 计费单位

Langfuse Cloud 计价的计量单位。单位数是每个计费周期内摄取的追踪、观测与评分之和。

分类：平台

相关：追踪、观测、评分

[了解更多](https://langfuse.com/docs/administration/billable-units)

### Blob 存储导出

别称：Blob 存储集成

按计划把观测与评分导出到 Amazon S3、Google Cloud Storage 或 Azure Blob Storage。字段组控制每个导出文件包含哪些列，例如评分元数据或评分来源。

分类：API、平台

相关：观测、评分、Public API

[了解更多](https://langfuse.com/docs/api-and-data-platform/features/export-to-blob-storage)

## C

### 链（Chain）

别称：观测类型

一种表示不同应用步骤之间衔接的观测类型，例如把上下文从检索器传给 LLM 调用。

分类：可观测性

相关：观测、Span、检索器、Generation

[了解更多](https://langfuse.com/docs/observability/features/observation-types)

### 对话提示词

别称：消息提示词

由带有特定角色（system、user、assistant）的消息数组组成的提示词类型。适合管理完整的对话结构与聊天历史。

分类：提示词

相关：文本提示词、提示词管理、提示词变量

[了解更多](https://langfuse.com/docs/prompt-and-skill-management/concepts#text-vs-chat-prompts)

### 代码评估器

一种在 Langfuse 中运行 Python 或 TypeScript 代码的评估器，以确定性的方式为观测和实验评分，不调用 LLM。

分类：评估

相关：评估器、LLM-as-a-Judge、评分、规则

[了解更多](https://langfuse.com/docs/evaluation/evaluation-methods/code-evaluators)

### 自定义仪表盘

灵活的自助分析仪表盘，让你可视化并监控 LLM 应用的指标。仪表盘支持多种图表类型、筛选与多级聚合。

分类：可观测性

相关：评分、Token、Pulse

[了解更多](https://langfuse.com/docs/metrics/features/custom-dashboards)

## D

### 数据集

一组用于测试和基准评测 LLM 应用的测试用例（数据集条目）。数据集包含输入，也可选包含用于系统化测试的期望输出。

分类：评估

相关：数据集条目、数据集实验、离线评估

[了解更多](https://langfuse.com/docs/evaluation/experiments/datasets)

### 数据集实验

别称：数据集运行、实验运行

也称为数据集运行。让数据集跑过你的 LLM 应用的过程，产出可被评估的结果。它把数据集条目关联到对应的追踪。

分类：评估

相关：数据集、数据集条目、任务、评分

[了解更多](https://langfuse.com/docs/evaluation/experiments/data-model#datasetrun-experiment-run)

### 数据集条目

数据集中的一个独立测试用例。每个条目包含一个输入（要测试的场景），也可选包含期望输出。

分类：评估

相关：数据集、数据集实验、任务

[了解更多](https://langfuse.com/docs/evaluation/experiments/data-model#datasetitem-object)

### 决策模型评估器

别称：Jev as a Judge、决策模型

一种使用决策模型的评估器，决策模型例如 TypeSafe Jev、OpenAI 决策模型或其他兼容 System One 的模型，它针对每个观测回答带类型的问题，而不是生成自由文本。每个 Choice、Score 或 Yes / no 问题都会写入一个评分。

分类：评估

相关：评估器、LLM-as-a-Judge、代码评估器、LLM 连接

[了解更多](https://langfuse.com/docs/evaluation/evaluation-methods/decision-models)

## E

### 嵌入

别称：观测类型

一种表示调用 LLM 生成嵌入的观测类型。可包含模型信息、token 用量与成本。

分类：可观测性

相关：观测、Generation、检索器、Token

[了解更多](https://langfuse.com/docs/observability/features/observation-types)

### 环境

一种按不同部署环境（例如生产、预发、开发）组织追踪、观测与评分的方式。它让你在同一个项目中保持数据彼此隔离。

分类：可观测性

相关：项目、追踪、标签

[了解更多](https://langfuse.com/docs/observability/features/environments)

### 评估方法

为追踪、观测、会话或数据集运行评分的函数。方法包括用于主观评估的 LLM-as-a-Judge、用于人工审核的标注队列、用于抽查的 UI 评分，以及用于编程式评估的 API/SDK 评分。

分类：评估

相关：评分、LLM-as-a-Judge、标注队列、数据集实验

[了解更多](https://langfuse.com/docs/evaluation/core-concepts#evaluation-methods)

### 评估器

别称：打分器、评分器、评委

一种表示评估函数的观测类型，这些函数评估 LLM 输出的相关性、正确性或有用性。也指为实验结果评分的函数。

分类：可观测性

相关：评分、LLM-as-a-Judge、观测、评估方法

[了解更多](https://langfuse.com/docs/observability/features/observation-types)

### Event

别称：观测类型

一种基础观测类型，用于记录追踪中的离散事件。Event 是追踪的基本构件。

分类：可观测性

相关：观测、Span、追踪

[了解更多](https://langfuse.com/docs/observability/features/observation-types)

## F

### 筛选搜索栏

单行查询栏，你可以在观测表和追踪表中输入 field:value 表达式来筛选和搜索，而不必在侧边栏里拼装筛选条件。支持运算符、通配符、取反，以及一个能根据自然语言描述生成筛选条件的 Ask AI 按钮。

分类：可观测性

相关：追踪、观测、标签、环境

[了解更多](https://langfuse.com/docs/observability/features/filter-search-bar)

### FIPS 模式

面向自托管政府部署的设置（`LANGFUSE_REQUIRE_FIPS=true`），让 Langfuse 的加密运算运行在通过 FIPS 140-3 验证的模块上，环境不满足要求时拒绝启动。

分类：平台

相关：组织

[了解更多](https://langfuse.com/self-hosting/configuration/fips-mode)

### 刷新（Flush）

把缓冲的追踪数据发送到 Langfuse 服务器的过程。对短生命周期应用很重要，可确保进程结束时数据不会丢失。

分类：SDK

相关：SDK、追踪、埋点

[了解更多](https://langfuse.com/docs/observability/sdk/instrumentation#client-lifecycle--flushing)

## G

### Generation

别称：观测类型

一种记录 AI 模型输出的观测类型，记录内容包括提示词、补全、token 用量与成本。它是 LLM 调用最常用的观测类型。

分类：可观测性

相关：观测、Token、Span

[了解更多](https://langfuse.com/docs/observability/features/observation-types)

### 护栏

别称：观测类型

一种表示防护组件的观测类型，用于抵御恶意内容、越狱攻击或其他安全风险。

分类：可观测性

相关：观测、追踪、Agent

[了解更多](https://langfuse.com/docs/observability/features/observation-types)

## H

### Halo

Langfuse 的助手，用自然语言探索项目数据与 Langfuse 工作流。它通过 Langfuse MCP server 查询追踪、观测、会话与指标，检索文档，并提出需要你确认的导航操作。

分类：平台

相关：MCP Server、追踪、观测、会话

[了解更多](https://langfuse.com/docs/api-and-data-platform/features/halo)

## I

### 实例切换器

自托管 Enterprise Edition 功能，在侧边栏用户菜单中列出你的 Langfuse 部署（例如开发、预发、生产），让你无需另行保存 URL 就能在它们之间切换。对应 Langfuse Cloud 上的区域切换器。

分类：平台

相关：组织、项目

[了解更多](https://langfuse.com/self-hosting/administration/ui-customization#instance-switcher)

### 埋点

添加代码以记录应用行为的过程。Langfuse 提供上下文管理器、observe 包装器与手动观测方法，用于为你的应用埋点。

分类：SDK、可观测性

相关：SDK、追踪、观测、刷新

[了解更多](https://langfuse.com/docs/observability/sdk/instrumentation)

## L

### Langfuse CLI

封装 Langfuse Public API 的命令行工具，让你在终端或 AI 编码 agent 中管理提示词、评估器、数据集及其他资源。支持固定或自动探测服务器的 API 版本，因此能对接运行旧版本的自托管部署。

分类：API、平台

相关：Public API、MCP Server、Agent 访问、SDK

[了解更多](https://langfuse.com/docs/api-and-data-platform/features/cli)

### LLM 连接

一种 API 密钥配置，让 Langfuse 能在 Playground、实验以及 LLM-as-a-Judge 与决策模型评估器中调用 LLM。连接可以按项目配置，也可以在组织级配置一次并共享给全部项目；同名时项目连接优先。

分类：平台

相关：Playground、LLM-as-a-Judge、决策模型评估器

[了解更多](https://langfuse.com/docs/administration/llm-connection)

### LLM-as-a-Judge

一种评估方法，用 LLM 按自定义标准为你的应用输出评分。它借助思维链推理提供可扩展、可重复的评估。

分类：评估

相关：评分、评估器、在线评估、离线评估

[了解更多](https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge)

### 日志视图

把全部观测拼接展示。适合快速浏览。

分类：可观测性

相关：Agent 图谱

[了解更多](https://langfuse.com/docs/observability/overview)

## M

### MCP Server

Model Context Protocol 服务器，让 AI 工具能够与 Langfuse 数据交互。用于高级集成与 AI 辅助工作流。

分类：平台

相关：Public API、SDK、Langfuse CLI

[了解更多](https://langfuse.com/docs/api-and-data-platform/features/mcp-server)

### Metrics API

用于从 Langfuse 数据中获取自定义分析的 API 端点。可指定维度、指标、筛选与时间粒度，为 LLM 应用构建自定义报表和仪表盘。

分类：API

相关：自定义仪表盘、Public API、Token

[了解更多](https://langfuse.com/docs/metrics/features/metrics-api)

### 模型定义

存储 LLM 模型价格信息的配置。模型定义指定每个输入和输出 token 的成本，让 Langfuse 能根据 token 用量自动计算 generation 的价格。

分类：可观测性

相关：Token、Generation、自定义仪表盘

[了解更多](https://langfuse.com/docs/observability/features/token-and-cost-tracking)

## O

### 观测

追踪中的一个独立步骤。观测可以有多种类型（span、generation、event、工具等），并可嵌套以表示分层工作流。Langfuse 把 OpenTelemetry 的 span 称为观测。

分类：可观测性

相关：追踪、Span、Generation、Event

[了解更多](https://langfuse.com/docs/observability/data-model)

### 离线评估

部署前用固定数据集测试你的应用。用于在开发过程中验证改动并发现退化。

分类：评估

相关：数据集、在线评估、评分、数据集实验

[了解更多](https://langfuse.com/docs/evaluation/core-concepts#the-evaluation-loop)

### 在线评估

为线上生产追踪评分，以发现真实流量中的问题。帮助识别边界情况并监控生产环境中的应用质量。

分类：评估

相关：追踪、评分、离线评估、LLM-as-a-Judge

[了解更多](https://langfuse.com/docs/evaluation/get-started/online)

### OpenTelemetry

别称：OTel

从应用收集遥测数据的开放标准。Langfuse 构建在 OpenTelemetry 之上，从而实现互操作性并降低厂商锁定。

分类：可观测性、SDK

相关：追踪、Span、埋点

[了解更多](https://langfuse.com/integrations/native/opentelemetry)

### 组织

Langfuse 中包含项目的顶层实体。组织负责管理计费、团队成员与 SSO 配置。

分类：平台

相关：项目、RBAC

[了解更多](https://langfuse.com/docs/administration/rbac)

### 组织 API 密钥

别称：组织作用域 API 密钥

作用域为整个组织而非单个项目的 API 密钥。与 Organization Management API 和 SCIM 配合，用于管理项目、成员与组织级 LLM 连接。

分类：平台、API

相关：API 密钥、组织、RBAC、LLM 连接

[了解更多](https://langfuse.com/docs/administration/scim-and-org-api)

## P

### Playground

LLM Playground，你可以直接在 Langfuse 中测试、迭代并对比不同的提示词与模型，无需写代码。

分类：提示词

相关：对话提示词、文本提示词、LLM 连接

[了解更多](https://langfuse.com/docs/prompt-management/features/playground)

### 项目

组织内用于归类全部 Langfuse 数据的容器。项目支持细粒度的基于角色的访问控制，并为不同应用分隔数据。

分类：平台

相关：组织、RBAC、API 密钥、环境

[了解更多](https://langfuse.com/docs/administration/rbac)

### 提示词标签

可分配给提示词版本的标签。用于把提示词版本标记为 production 或 staging，以便通过 SDK 或 API 获取。

分类：提示词

相关：提示词管理、受保护的提示词标签

[了解更多](https://langfuse.com/docs/prompt-management/features/prompt-version-control)

### 提示词管理

为 LLM 应用存储、版本化并获取提示词的系统化方法。它把提示词的更新与代码部署解耦。

分类：提示词

相关：对话提示词、文本提示词、提示词变量、Playground

[了解更多](https://langfuse.com/docs/prompt-management/overview)

### 提示词变量

提示词中的占位符，在运行时动态填充。让你创建内容可定制的可复用提示词模板。

分类：提示词

相关：提示词管理、对话提示词、文本提示词

[了解更多](https://langfuse.com/docs/prompt-management/features/variables)

### 受保护的提示词标签

把向新提示词版本添加某些提示词标签（例如 production）的权限限制为管理员和所有者。这能防止生产提示词被误改或未经授权地改动。

分类：提示词

相关：提示词管理、环境

[了解更多](https://langfuse.com/docs/prompt-management/features/prompt-version-control)

### Public API

提供对全部 Langfuse 数据与功能访问的 REST API。用于自定义集成、工作流与编程式访问。

分类：API

相关：SDK、API 密钥、MCP Server、Langfuse CLI

[了解更多](https://langfuse.com/docs/api-and-data-platform/features/public-api)

### Pulse

观测表上方的紧凑异常图条带，呈现一段时间内的数量、成本与延迟尖峰。点击或拖动某个尖峰，即可把表格缩小到该时间窗口。

分类：可观测性

相关：观测、自定义仪表盘

[了解更多](https://langfuse.com/docs/observability/features/pulse)

## R

### RBAC

别称：基于角色的访问控制

在 Langfuse 中管理权限的基于角色的访问控制。角色包括 Owner、Admin、Member、Viewer 与 None，各自有特定作用域。

分类：平台

相关：组织、项目

[了解更多](https://langfuse.com/docs/administration/rbac)

### 远程实验

基于 webhook 的触发器，让你从 Langfuse UI 运行 SDK 实验。配置 webhook URL 与默认配置后，即可触发实验：实验会获取数据集、运行你的应用，并把评分摄取回 Langfuse。

分类：评估

相关：数据集、数据集实验、评分

[了解更多](https://langfuse.com/docs/evaluation/experiments/experiments-via-sdk#optional-trigger-sdk-experiment-from-ui)

### 检索器

别称：观测类型

一种表示数据检索步骤的观测类型，例如 RAG 应用中对向量库或数据库的调用。

分类：可观测性

相关：观测、链、嵌入

[了解更多](https://langfuse.com/docs/observability/features/observation-types)

### 规则

一种配置，用筛选条件和采样率选取传入的观测，然后触发一个或多个评估器为其评分。

分类：评估

相关：评估器、观测、在线评估、评分

[了解更多](https://langfuse.com/docs/evaluation/core-concepts#evaluators-and-rules)

## S

### 评分

标注或自动评估的产物。评分可以是数值、类别、布尔值或文本，被赋给追踪、观测、会话或数据集运行。

分类：评估

相关：评分配置、评估器、LLM-as-a-Judge、标注队列

[了解更多](https://langfuse.com/docs/evaluation/scores/data-model#scores)

### 评分配置

定义评分如何计算与解读的配置。包含数据类型、取值约束与类别，用于标准化评分。

分类：评估

相关：评分、LLM-as-a-Judge

[了解更多](https://langfuse.com/docs/evaluation/scores/data-model#score-config)

### SDK

别称：软件开发工具包

软件开发工具包。Langfuse 提供 Python 与 JavaScript/TypeScript 的原生 SDK，处理追踪、提示词管理与 API 访问。

分类：SDK

相关：埋点、刷新、Public API

[了解更多](https://langfuse.com/docs/observability/sdk/overview)

### 会话

把属于同一次用户交互的相关追踪归为一组的方式。常用于多轮对话或聊天话题串。

分类：可观测性

相关：追踪、用户追踪

[了解更多](https://langfuse.com/docs/observability/features/sessions)

### Span

别称：观测类型

一种表示追踪中某个工作单元持续时间的观测类型。它是大多数操作的默认观测类型。Span 并不是观测的同义词：OpenTelemetry 的 span 会变成任意类型的 Langfuse 观测。

分类：可观测性

相关：观测、追踪、Generation、OpenTelemetry

[了解更多](https://langfuse.com/docs/observability/features/observation-types)

## T

### 标签

灵活的标签，用于对追踪和观测分类与筛选。适合按功能、API 端点、工作流或其他标准组织数据。

分类：可观测性

相关：追踪、环境

[了解更多](https://langfuse.com/docs/observability/features/tags)

### 任务

在实验中处理数据集条目的函数定义。任务代表你想测试的应用代码。

分类：评估

相关：数据集、数据集条目、数据集实验

[了解更多](https://langfuse.com/docs/evaluation/experiments/data-model#task)

### 文本提示词

别称：字符串提示词

由单个字符串组成的提示词类型。适合简单场景，或只需要一条 system 消息时使用。

分类：提示词

相关：对话提示词、提示词管理、提示词变量

[了解更多](https://langfuse.com/docs/prompt-and-skill-management/concepts#text-vs-chat-prompts)

### Token

LLM 处理文本的基本单位。根据模型的分词器不同，token 可以是单词、单词的一部分或字符。token 数量决定 API 成本与上下文窗口上限。Langfuse 会记录输入和输出 token，用于成本监控与优化。

分类：可观测性

相关：Generation、自定义仪表盘

[了解更多](https://langfuse.com/docs/observability/features/token-and-cost-tracking)

### 工具

别称：观测类型

一种表示应用中工具调用的观测类型，例如调用天气 API 或执行数据库查询。

分类：可观测性

相关：观测、Agent、Span、Agent 图谱

[了解更多](https://langfuse.com/docs/observability/features/observation-types)

### 追踪（Trace）

LLM 应用中的一次请求或操作。追踪包含整体输入、输出与元数据，以及记录每一步的嵌套观测。

分类：可观测性

相关：观测、会话、Span、Generation

[了解更多](https://langfuse.com/docs/observability/data-model)

### 追踪（Tracing）

为 LLM 应用中每次请求捕获结构化日志的过程。包括提示词、响应、token 用量、延迟以及任何中间步骤。

分类：可观测性

相关：追踪、埋点、SDK

[了解更多](https://langfuse.com/docs/observability/overview)

## U

### 用户追踪

通过 userId 把追踪与用户关联的能力。支持按用户分析、成本跟踪与筛选。

分类：可观测性

相关：追踪、会话

[了解更多](https://langfuse.com/docs/observability/features/users)
