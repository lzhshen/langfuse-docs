---
title: 好的追踪是什么样的？
sidebarTitle: 最佳实践
description: 构建 Langfuse 追踪的最佳实践：范围、嵌套、命名、输入输出与属性，让调试、评估与成本跟踪都能顺利运作。
---

# 好的追踪是什么样的？

你看到追踪出现在 Langfuse 里，但怎么判断自己做得好不好？下面这几件事可以检查和优化。

追踪结构不只是外观问题，许多 Langfuse 功能都建立在它之上：

- [LLM-as-a-Judge 评估器](https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge)按名称和类型定位观测，并读取它们的输入与输出。
- [仪表盘](https://langfuse.com/docs/metrics/features/custom-dashboards)按追踪名和观测名筛选、聚合指标。
- [数据集实验](https://langfuse.com/docs/evaluation/experiments)跨多次运行比较追踪的输入与输出。
- 追踪表上的已保存视图会引用名称与属性。

结构良好的追踪能让今天的调试更快；稳定的名称加上有意义的输入输出，则能让你的评估器、仪表盘和实验在应用演进时继续工作。

## 一条追踪的范围是什么？

Langfuse 的[数据模型](https://langfuse.com/docs/observability/data-model)有三个分组层级：观测（一个个独立步骤）通过 `trace_id` 归入追踪，追踪又可以通过 `session_id` 归入会话。

一条追踪代表你应用中的一个自包含工作单元。典型的追踪示例：

- 一轮聊天机器人对话（用户发送消息，应用检索上下文，调用 LLM，返回回复）
- 一次 agent 运行（agent 接收任务，推理，调用工具，产出结果）
- 一次流水线执行（文档进来，被切块、嵌入并存储）

如果这些事依次发生多件，例如多轮对话，或多次 agent 运行最终汇总成一份报告，这时就该用[会话](https://langfuse.com/docs/observability/features/sessions)。每一步是各自的追踪，会话把它们串起来。对聊天机器人来说，这意味着每轮一条追踪、每次对话一个会话 —— 你事先并不知道对话何时结束，而按轮拆分能让追踪保持小巧，便于在会话视图中浏览。

一条追踪在 Langfuse UI 中显示为追踪树和 [agent 图](https://langfuse.com/docs/observability/features/agent-graphs)：

![追踪树](https://langfuse.com/images/docs/faq/good-trace-tree.png)

![agent 图](https://langfuse.com/images/docs/faq/good-trace-agent-graph.png)

## 查看追踪树

点击一条追踪，你会看到追踪树。有几件事可以检查：

### 该出现的步骤都出现了吗？

你应该能在树中看到 LLM 调用、工具调用和其他重要步骤。它们应当带有正确的[观测类型](https://langfuse.com/docs/observability/features/observation-types)。

例如

- 一次 LLM 调用应显示为 `generation`。这一点很重要，因为 `generation` 可以携带[成本、token 用量和模型信息](#在-generation-上跟踪模型token-与成本)。
- 一次工具调用应显示为 `tool`。这样在创建 [LLM-as-a-Judge](https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge) 评估器时，你就能按工具调用观测筛选。

框架集成通常会自动设置这些类型。如果你在手动埋点，可以通过 `as_type` 参数（Python）或 `asType`（JS/TS）设置。完整列表见[观测类型文档](https://langfuse.com/docs/observability/features/observation-types)。

### 嵌套正确吗？

工具调用应当嵌套在编排该步骤的 `agent` 或 `span` [观测](https://langfuse.com/docs/observability/data-model#observations-traces-and-sessions)之下，与请求该工具调用的 `generation` 同级，这样树能显示每个动作属于哪一步，而不是把工具调用悬在追踪根部。

框架集成通常会自动处理正确。如果你在手动埋点，参见[嵌套观测](https://langfuse.com/docs/observability/sdk/instrumentation#nesting-observations)。

**小心把 LLM 调用聚合起来。** agent 循环里的每次模型调用都应当显示为一个 `generation`，并与它请求的 `tool` 调用交错。避免把整个循环包进一个只记录最终输出的父 generation。这会导致无法：

- 看到 agent 在每个工具结果之后做了什么决定
- 看到每个决定背后的[思考过程](#是否捕获了思考过程)
- 看到哪个工具调用撑爆了你 agent 的上下文窗口（对优化成本很有用）

**一个 generation 包住整个循环。** 你只能看到聚合后的成本与最终输出。

![被折叠成一个 generation 的 agent 循环](https://langfuse.com/images/docs/faq/good-trace-agent-collapsed-generation.png)

**每次模型调用各自一个 generation。** 你能看到每一步之后的思考、token 和成本。

![交错着 generation 的 agent 循环](https://langfuse.com/images/docs/faq/good-trace-agent-interleaved-generations.png)

### 是否捕获了思考过程？

推理模型在回答或调用工具之前会生成**思考**（也称**推理内容**）。你应当始终在树中的每个 `generation` 上捕获思考内容。思考数据对排查 agent 为何做出某些决定至关重要，比如调用某个特定工具、端点等。

### 有没有你不需要的噪声？

树中的观测并非都对理解应用做了什么有用。HTTP [观测](https://langfuse.com/docs/observability/data-model#observations-traces-and-sessions)、数据库查询和框架内部实现常常只增加杂乱信息，给不出有意义的洞察。如果你看到这类观测污染了追踪树，可以把它们[过滤掉](https://langfuse.com/faq/all/unwanted-http-database-spans)。

![追踪树中的噪声观测](https://langfuse.com/images/docs/faq/good-trace-noisy-spans.png)

## 选择好的名称

观测名与追踪名在很多地方被用到：

- 设置 [LLM-as-a-Judge 评估器](https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge)时，你按名称定位特定观测。
- 在[仪表盘](https://langfuse.com/docs/metrics/features/custom-dashboards)中，你可以按观测名筛选并聚合指标。
- 在追踪表里，名称帮助你快速识别每一步在做什么。

因为名称会在这些地方被引用，请把它当作 API 对待：名称一旦改变，针对旧名称的评估器、仪表盘查询和已保存筛选就会静默地不再匹配。要有意识地选名，并预期让它保持稳定。

**使用主动语言。** 按观测执行的动作命名，动词在前：`classify-intent`、`retrieve-context`、`generate-response`、`summarize-results`。这让追踪树读起来像对应用行为的描述，也更容易按特定步骤筛选。

**不要把动态值放进名称。** 用 `process-order`，而不是 `process-order-8945` 或 `generate-response-retry-2`。名称应当标识操作，而不是它的某一次执行 —— 否则每条追踪都会产生新名称，你再也无法分组、筛选或定位它们。把与单次运行相关的值放进[元数据](https://langfuse.com/docs/observability/features/metadata)。（这就是 OpenTelemetry 对 span 名称建议的低基数规则。）

尽量不要按所用的 AI 模型命名观测（`gpt-4o`、`claude-sonnet`）。一旦你更换模型，所有引用该名称的筛选、评估器和仪表盘都会失效。模型本来就是 `generation` 观测上的单独属性，用那个就好。

## 选择有意义的输入与输出

一般来说，建议每个操作都有输入和/或输出。如果某个观测两者都没有，问问自己它是否真的有用，或者能不能删掉。

**根观测**最值得用心：追踪级的输入与输出由它导出。它们会显示在追踪表中，被评估器读取，并在[数据集实验](https://langfuse.com/docs/evaluation/experiments)中跨运行比较。把它们设成审阅者一眼就能看懂的内容 —— 对聊天机器人而言，输入是用户消息，输出是助手回复 —— 而不是函数参数的原始 JSON blob。如果调试需要原始载荷，放进[元数据](https://langfuse.com/docs/observability/features/metadata)。

对你**查看最多的观测**，要多花些心思配置。你很可能在追踪页和会话页上创建预筛选视图。你在这里筛选出的观测，就是被看得最多的那些。对它们问一句：**要快速评估一条追踪或会话，我需要一眼看到什么？**

![带输入输出的追踪表](https://langfuse.com/images/docs/faq/good-trace-tracing-table-io.png)

`GENERATION` 观测常见的输入/输出：

- 聊天机器人：用户消息（输入）与助手回复（输出）。
- RAG 流水线：用户查询与生成的答案。
- 分类任务：被分类的文本与预测标签。

大多数输入/输出都能渲染成可读的、带角色标注的对话，而不是原始 JSON blob。如果你的显示为原始 JSON，检查一下格式：它应当是标准 OpenAI 格式的消息列表（每条含 `role` 和 `content`），并且只有当工具调用位于 assistant 消息的 `tool_calls` 数组中、且每次调用的 `arguments` 是 JSON 编码字符串（例如 `"{\"location\": \"Paris\"}"`）时，才会渲染成卡片。

如果你的输入和输出字段意外为空，参见[我的追踪的输入输出为什么是空的？](https://langfuse.com/faq/all/empty-trace-input-and-output)

## 有用的属性

观测有许多属性，可能对你的场景有用。它们能让你在筛选、评分和制作仪表盘时更进一步。

### 添加元数据提供上下文

[元数据](https://langfuse.com/docs/observability/features/metadata)是每个观测上灵活的键值存储。任何有用、但不属于名称或输入输出的上下文，都适合放在这里。实践中好用的元数据示例：

- **评估上下文**：[LLM-as-a-Judge 评估器](https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge)需要、但不属于实际输入输出的标准答案、期望行为或其他上下文。评估器可以在变量映射中引用元数据字段。
- **请求上下文**：内部请求 ID、处理请求的 API 路由或应用版本，或当时生效的实验变体、功能开关。这让你能把追踪与其他系统关联起来，并按灰度发布筛选。
- **检索上下文**：对 RAG 步骤而言，数据源、检索到的分块数量、所查询的索引 —— 调试检索为何返回糟糕结果时很有用。
- **原始载荷**：会让输入输出字段变得杂乱、但偶尔调试时又需要的完整请求/响应对象。
- **标注上下文**：人工复核时，元数据为标注者提供额外信息，以便做出更好的判断。

你可以在 Langfuse UI 中按元数据键筛选，这在需要找具有特定特征的追踪时很有帮助。

### 在 generation 上跟踪模型、token 与成本

如果你想了解 LLM 用量的成本，并按模型、用户、功能拆分，就需要在 `generation` 观测上有三样东西：

- **模型名称**：Langfuse 用它去[模型价格表](https://langfuse.com/docs/model-usage-and-cost)查价格。如果模型名称对不上，Langfuse 就无法自动计算成本。
- **用量明细**：输入 token、输出 token，以及可选的缓存 token。仪表盘中的 token 用量视图就靠它。
- **成本明细**（可选）：如果你想覆盖 Langfuse 的自动计价 —— 例如你与供应商有自定义价格协议 —— 可以显式传入成本。

大多数[集成](https://langfuse.com/integrations)都会自动捕获这些。如果你在手动埋点，参见 [token 与成本跟踪文档](https://langfuse.com/docs/observability/features/token-and-cost-tracking)。

你可以在 Langfuse UI 的 `GENERATION` 观测上看到这些属性。

![Langfuse 中的 generation 属性](https://langfuse.com/images/docs/faq/good-trace-generation-attributes.png)

### 为筛选与报表选择属性

对于工作流、客户 ID、实验变体这类具名属性，优先使用[元数据](https://langfuse.com/docs/observability/features/metadata#choosing-between-tags-and-metadata)。对于少量相互独立的标签，使用[标签](https://langfuse.com/docs/observability/features/tags#choosing-between-tags-and-metadata)。

设计仪表盘拆分时，考虑不同值的数量、分类是否重叠，以及你的 Langfuse 版本支持哪些分组维度。

标签**不可变，且必须在创建观测时设置**，所以用它们做你事先就知道的标注。

如果你需要基于事后才确定的信息给追踪打标，例如 [LLM-as-a-Judge](https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge) 的评估结果，请改用[评分](https://langfuse.com/docs/evaluation/overview)。

### 把提示词关联到追踪

如果你[在 Langfuse 中管理提示词](https://langfuse.com/docs/prompt-management)，可以把[它们关联到你的 generation](https://langfuse.com/docs/prompt-management/features/link-to-traces)。这样你能看到某条追踪用了哪个提示词版本，并跟踪指标如何随提示词版本变化。迭代提示词、想比较效果时很好用。

### 设置环境

设置[环境](https://langfuse.com/docs/observability/features/environments)属性（`production`、`staging`、`development`），让你的测试追踪不会污染生产环境的仪表盘和评估。

### 用用户 ID 跟踪用户

设置[用户 ID](https://langfuse.com/docs/observability/features/users)会把追踪与具体用户关联起来，从而解锁 Langfuse 中的按用户视图。想回答这类问题时很有用：

- 哪些用户让我们花钱最多？
- 输出质量在不同用户之间如何变化？
- 某个特定用户的使用模式是怎样的？

### 用会话 ID 分组相关追踪

如果你的应用有多条逻辑上属于一组的追踪，把它们归入一个[会话](https://langfuse.com/docs/observability/features/sessions)。这会给出会话回放视图，你能按顺序看到完整的交互。

适合这种做法的场景：

- 你在构建聊天机器人（每条用户消息产生一条新追踪，但整段对话是一个会话）
- 你有多个 agent，各自为最终输出做贡献（例如五个 agent 协作产出一份报告）
- 你的工作流跨越多次请求，中间夹着人在环步骤

如果你的应用是单请求、单响应，调用之间没有连续性，多半不需要会话。

![Langfuse 中的会话视图](https://langfuse.com/images/docs/faq/good-trace-sessions-view.png)

#### 如何用会话 ID 埋点追踪

要在会话视图中得到可读的对话：

- **把轮次归组：** 在对话的每条追踪上设置相同的会话 ID（Python 中是 `session_id`，JS/TS 中是 `sessionId`）。参见[会话设置示例](https://langfuse.com/docs/observability/features/sessions#set-up-sessions)。
- **重复对话历史：** 把每个 generation 的输入和输出记录为带角色标注的消息（`system`、`user`、`assistant`、`tool`）。在每个后续 generation 的输入中，先包含早先的消息，再加上新的用户消息。跨 generation 重复这段历史，正是会话视图连接各轮的方式。保持它与模型看到的内容一致；无关的诊断信息放进元数据。只有系统消息无法连接轮次。
- **把工具调用与结果对应起来：** 给每次工具调用一个唯一 ID，并在其结果中带上同一个 ID。

## 多模态追踪

把用户提供的图片放进 generation 输入的 `user` 消息中，把模型生成的图片放进 generation 输出中。使用受支持的内容部分或 Langfuse 媒体引用；参见[多模态与附件](https://langfuse.com/docs/observability/features/multi-modality)。
