---
title: LLM-as-a-Judge
sidebarTitle: LLM-as-a-Judge
description: "了解 LLM-as-a-Judge 评估的工作原理——使用大语言模型，通过评分准则引导的评估，大规模地自动为 LLM 应用的输出评分、评估并监控。"
---

# LLM-as-a-Judge

LLM-as-a-Judge 是一种评估方法：用一个 LLM 评估另一个 LLM 应用所产出的输出质量。你不必只依赖人工评审者或简单的启发式指标，而是用提示词让一个能力较强的模型（也就是「裁判」）按照既定标准为应用输出评分并给出推理。

这种做法已成为评估 LLM 应用最流行的方式之一，因为它把人类判断的细腻与自动评估的可扩展性结合在一起。

若要用评估器和规则为线上生产追踪评分，请从[评估生产流量](https://langfuse.com/docs/evaluation/get-started/online)开始。

_[视频：设置 LLM-as-a-judge 评估器](https://static.langfuse.com/docs-videos/2026-08-21-evaluator-llmaaj-setup.mp4)：评估器 >“New evaluator”> 模板 “Classify Input Topic”（LLM-as-a-judge）。把示例观测筛选到客服机器人，在“Map variables to data”下把 {{input}} 变量映射到 payload.message，在一个样本上运行裁判以查看其评分与推理，然后点击“Create evaluator”，并在“Evaluator saved”对话框中确认规则。_

## LLM-as-a-Judge 的工作原理

核心思路很直接：把一个 LLM 与输入、应用的输出以及评分准则放在一起，然后让它评估该输出。裁判模型会产出一个 [`score`](https://langfuse.com/docs/evaluation/scores/overview)，并附上说明其判断的推理。

一个典型的 LLM-as-a-Judge 提示词包含：

1. **评估标准** —— 一份评分准则，定义什么算「好」（例如「答案与事实不符得 1 分，完全准确且来源可靠得 5 分」）
2. **输入上下文** —— 原始的用户查询或提示词
3. **待评估的输出** —— 应用的响应
4. **可选的参考** —— 用于对比的 ground truth 或预期输出

裁判模型随后返回结构化评分与推理，这些内容可以长期跟踪、聚合和分析。在 Langfuse 中，评分可以是数值型、分类型或布尔型。对有用性这类连续判断使用数值评分，范围为 `0` 到 `1`。当你需要明确的标签（例如 `correct`、`partially_correct` 或 `incorrect`）时，使用分类评分。对结果为 `true` 或 `false` 的二选一判断使用布尔评分，例如用户是否在与助手意见相左、请求是否超出范围、回答是否违反策略。更多生产监控示例见 [LLM-as-a-Judge 用于生产监控](https://langfuse.com/blog/2026-04-01-llm-as-a-judge-production-monitoring)。

## 为什么要使用 LLM-as-a-Judge？

- **可扩展：** 相比人工标注者，能更快地评判数千条输出。
- **类人：** 相比简单指标，更能捕捉细微差别（例如有用性、毒性、相关性），尤其在由评分准则引导时。
- **可重复：** 使用固定的评分准则，你可以重跑相同的提示词，得到一致的评分。

裁判就是你写的一条提示词，所以在依赖它之前，先确认它打分的方式与你的评审者一致：[用标注样本校准它](https://langfuse.com/guides/llm-as-a-judge-calibration-skill)，或者在[评分分析](https://langfuse.com/docs/evaluation/scores/score-analytics#human-vs-ai-annotation-agreement)中，把它的评分与同一数据上的人工标注评分做对比。

## 如何使用 LLM-as-a-Judge？

LLM-as-a-Judge 评估器可以运行在**观测**（单个操作）或**实验**（受控的测试数据集）上。对于线上生产数据，推荐以观测级评估器为目标；追踪级评估器已弃用（见下文）。你的选择取决于你是在开发阶段测试还是在生产环境监控，以及你需要多细的粒度。

### 决策树

<Card className="border-2 border-primary">
  <CardContent className="p-4 text-center font-semibold">
    需要评估哪些数据？
  </CardContent>
</Card>

↓

  <Card className="border-2 border-primary w-full">
    <CardHeader className="p-4">
      <CardTitle className="text-base text-center">线上生产数据</CardTitle>
      <CardDescription className="text-center text-xs">监控实时流量</CardDescription>
    </CardHeader>
  </Card>

↓

    <Card className="border-2 border-primary">
      <CardContent className="p-3">
        观测
        单个操作：LLM 调用、检索、工具调用
      </CardContent>
    </Card>

  <Card className="border-2 border-primary w-full">
    <CardHeader className="p-4">
      <CardTitle className="text-base text-center">离线实验数据</CardTitle>
      <CardDescription className="text-center text-xs">在受控环境中测试</CardDescription>
    </CardHeader>
  </Card>

↓

  <Card className="border-2 border-primary w-full">
    <CardContent className="p-3">
      实验
      带数据集的受控测试用例
    </CardContent>
  </Card>

**生产模式**：团队通常在开发阶段使用**实验**验证改动，然后在生产环境部署**观测级**评估器，实现可扩展且精确的监控。

### 理解每种评估目标

**线上生产数据**

评估线上生产流量，实时监控 LLM 应用的表现。

对追踪中的单个观测运行评估器——例如 LLM 调用、检索操作、embedding 生成或工具调用。

#### 观测级评估器可用的数据

观测级评估器从匹配到的观测中映射变量。你可以选择它的输入、输出、元数据或工具调用。预期输出和实验条目元数据仅在提示词实验中可用。

它们不会加载同一追踪中的同级或子观测。如果你的评估器需要某次应用或 agent 调用的整体请求与响应，请定位记录了该整体输入与输出的逻辑根观测。逻辑根是指没有物理父级的观测，或由 SDK 显式标记为应用根的观测。因此它也可以有物理父级。评估器仍然只能看到该根观测上的数据；除非你的应用把所需的摘要或上下文写入根观测，否则它不会自动包含子观测的数据。

在[规则](https://langfuse.com/docs/evaluation/core-concepts#evaluators-and-rules)中使用 **Is Root Observation** 筛选器来定位逻辑根。这与筛选物理父级为空的观测不同，后者只会选中没有物理父级的观测。

**为什么以观测为目标**

- **执行速度大幅提升**：评估在数秒内完成，而不是数分钟。消除评估延迟与积压。异步架构每分钟处理数千次评估。
- **操作级精度**：按观测类型筛选，只评估最终的 LLM 响应或检索步骤，而不是整个工作流。通过定位具体操作，降低评估量与成本。
- **组合式评估**：在同一个追踪中对不同操作运行不同评估器。LLM 输出的毒性、检索的相关性、generation 的准确性——同时进行。
- **组合筛选**：把观测筛选条件（type、name、metadata）与追踪筛选条件（userId、sessionId、tags、version）叠加。示例：「付费用户中标记为 ‘customer-support’ 的会话里的所有 LLM generation」。

**数据流**

当传入的观测匹配某条规则的筛选条件时，该规则会触发其关联的评估器。评分会附在具体的观测上，因此每个观测对每个评估器产出一个评分。同一追踪中的多个观测可以各自获得评分。

**示例用例**

- 只评估最终聊天机器人回复对用户的有用性
- 监控所有面向客户的 LLM generation 的毒性评分
- 通过定位文档检索观测，跟踪 RAG 系统的检索相关性

**离线实验数据**

在受控测试数据集上运行评估器，在可复现的环境中比较模型版本、提示词变体或系统配置。

**为什么以实验为目标**

- 你需要用于决策的可复现基准
- 比较多个提示词版本或模型配置
- 你有带预期输出（ground truth）的数据集

**数据流**

每次实验运行都会生成追踪，这些追踪由你选定的评估器自动评分。把每个数据集条目看作一个测试用例：输入 → 执行 → 输出 → 评估。

1. 创建带测试输入和（可选）预期输出的数据集。你也可以在本地定义测试数据。
2. 通过 UI 或 SDK 运行实验——这会针对每个数据集条目执行你的应用代码。更多信息见[通过 UI 运行实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-ui)或[通过 SDK 运行实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-sdk)。
3. 选定的评估器会自动为生成的输出评分
4. 对比不同实验运行的结果，做出数据驱动的决策

**示例用例**

- 用 50 个客服问题比较 GPT-4 与 Claude Opus，评估两者的准确性与有用性，然后部署表现更好的模型

## 分步设置

<Steps>

### 设置 LLM 连接

要使用 LLM-as-a-Judge 评估器，你需要设置一个 [LLM 连接](https://langfuse.com/docs/administration/llm-connection)。

### 创建 LLM-as-a-Judge 评估器

进入评估器页面并点击 **New evaluator**。在模板库中选择 **LLM-as-a-Judge** 以从空白提示词开始，或者选择一个 Langfuse 提供的模板。模板会预填一个新的评估器，你可以随意编辑而不改动原模板。

![评估器页面，带 New evaluator 按钮](https://langfuse.com/images/docs/evaluation/create-evaluator.png)

### 定义评估器

评估器定义了数据如何被评分：它的[裁判提示词](https://langfuse.com/academy/evaluate/writing-evaluators#writing-a-good-llm-as-a-judge)、模型、评分定义以及默认变量映射。[规则](https://langfuse.com/docs/evaluation/core-concepts#evaluators-and-rules)则挑出它要运行的传入观测。

1. 选择要使用的模型。使用[项目默认模型](#项目默认模型)，或者为该评估器设置专用模型。
2. 编写或编辑评估提示词，用 `{{variables}}` 表示裁判需要的数据，例如 `{{input}}`、`{{output}}` 或 `{{ground_truth}}`。
3. 选择[评分类型](https://langfuse.com/docs/evaluation/scores/overview#score-types)：Numeric 用于 `0` 到 `1` 的有用性这类数值，Categorical 用于标签，Boolean 用于 `true` / `false` 判断。对于分类评分，请定义允许的类别。当可能有多个类别同时适用时，你可以允许多项匹配。

### 映射变量

点击你想要使用的数据，逐个映射提示词变量。对于线上评估，你可以选择观测的输入、输出、元数据或工具调用。如果你计划在提示词实验中使用该评估器，还要映射 **Expected Output** 和 **Experiment Item Metadata**。

### 测试评估器

在右侧筛选有代表性的样本观测，选中一个并运行评估器。查看评分与推理，然后反复调整模型、提示词、评分定义或映射，直到结果符合需要。

![用样本观测测试 LLM-as-a-Judge 评估器](https://langfuse.com/images/docs/evaluation/test-llm-evaluator.png)

### 保存评估器

保存之后，你可以：

- 用选择测试样本时的筛选条件创建一条[规则](https://langfuse.com/docs/evaluation/core-concepts#evaluators-and-rules)，或者把评估器附加到已有规则上，让它对传入的观测运行。
- 不创建规则直接继续。你仍然可以用该评估器执行[批量评估](https://langfuse.com/docs/evaluation/core-concepts#batch-evaluation)或[提示词实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-ui)。

</Steps>

✨ 完成！你已经创建了一个评估器，用样本观测测试过它，并且可以通过规则在线运行它。

需要确定性的自定义逻辑？使用[代码
评估器](https://langfuse.com/docs/evaluation/evaluation-methods/code-evaluators)，或从[外部评估
流水线](https://langfuse.com/docs/evaluation/evaluation-methods/scores-via-sdk)摄取评分。需要
类型化的判定结果（标签、准则等级或是/否）？使用[决策模型
评估器](https://langfuse.com/docs/evaluation/evaluation-methods/decision-models)。

**追踪级评估器的弃用：** 追踪级评估器构建于旧的以追踪为中心的数据模型之上，作为 [Langfuse v4](https://langfuse.com/docs/v4) 的一部分已弃用。在 Langfuse Cloud 上，现有的追踪级评估器会继续运行，直到 2026 年 11 月 16 日（2026-11-16）的 v4 切换；此后它们将不再产出结果。在自托管的 Langfuse v4 上，一旦以 `events_only` 模式运行，它们就不再产出结果。多 span 评估将构建在新的以观测为先的数据模型之上。要迁移现有的追踪级评估器，请遵循[升级指南](https://langfuse.com/faq/all/llm-as-a-judge-migration)。

## 选择提示词消息角色

消息会按顺序发送给 LLM-as-a-Judge 模型。你不需要用到每一种角色；对于简单的评估器，一条 **User** 消息就足够了。

| 角色          | 何时使用                                                                                           | 示例                                                                    |
| ------------- | -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| **System**    | 设定固定的评估器指令、评分准则，以及对每个用例都适用的约束。system 消息必须是第一条消息。          | `You are a strict evaluator. Check whether the answer is grounded.`     |
| **User**      | 通过映射的变量提供评估任务和会变化的数据。                                                         | `Evaluate {{output}} against {{ground_truth}}.`                         |
| **Assistant** | 添加 LLM-as-a-Judge 评估器应如何响应的少样本示例，或者在多轮对话中表示后续用户消息之前的助手轮次。 | `The answer is not grounded because it contradicts the reference text.` |

## 多模态评估

LLM-as-a-Judge 评估器可以评估包含图像、音频、文档和其他媒体的观测。在评估器提示词中添加 `{{input}}` 或 `{{output}}` 这样的变量，然后把它映射到包含 [Langfuse 媒体](https://langfuse.com/docs/observability/features/multi-modality)的观测字段。Langfuse 会解析媒体引用，并把附件连同周围的文本一起发送给 LLM-as-a-Judge 模型。

例如，可以用多模态评估器来：

- 把图像描述与源图像做对比。
- 用原始音频评估语音 agent 的响应。
- 检查回答是否基于所附的 PDF。

所选的 LLM-as-a-Judge 模型和提供商必须支持该媒体类型。如果媒体无法发送给该模型，Langfuse 会返回评估器错误。自托管者可以用 [`LANGFUSE_EVALUATOR_MEDIA_*` 环境变量](https://langfuse.com/self-hosting/configuration#llm-as-a-judge-media)配置媒体传输与附件大小限制。

## 评估器的运行位置

LLM-as-a-Judge 评估器由 Langfuse 的 **worker** 执行：它从队列中取出每个匹配的观测，渲染评估提示词，通过项目的 [LLM 连接](https://langfuse.com/docs/administration/llm-connection)调用模型，并把得到的评分写回。你的应用内和浏览器内都不会运行任何东西。

对自托管部署来说，这意味着需要出网访问 LLM 连接中配置的 LLM 提供商或网关的是 worker 容器——不是 web 容器，也不是你埋点的应用——并且 [SSRF 允许列表变量](https://langfuse.com/docs/administration/llm-connection#blocked-ip-address)会作用于该调用。用 `LANGFUSE_LLM_AS_JUDGE_EXECUTION_WORKER_CONCURRENCY`（默认 `5`）调整 LLM-as-a-Judge 执行队列的并发；旧版评估队列使用 `LANGFUSE_EVAL_EXECUTION_WORKER_CONCURRENCY`。在 Langfuse Cloud 上，评估器运行在 Langfuse 的基础设施中。[代码评估器](https://langfuse.com/docs/evaluation/evaluation-methods/code-evaluators)使用独立的 worker 队列和沙箱。

## 项目默认模型

除非你为某个评估器选择了专用模型，否则评估器会使用项目默认模型。这样你可以在整个项目中使用同一套模型配置，而不必为每个评估器单独设置模型。

当你更新项目默认模型时，所有使用它的评估器都会自动以新模型运行。这让在整个项目范围内一致地更新评估模型变得更容易。

## 通过 API 以编程方式设置

除了 UI，你还可以通过公共 API 以编程方式设置和管理 LLM-as-a-Judge 评估。这对评估设置的版本控制、跨项目复制，或从部署流水线自动化上线很有用。

设置分为两类资源：

- **评估器**定义*如何*为数据评分：裁判提示词、它的 `{{variables}}`、默认变量映射、结构化输出定义（数值、布尔或分类）以及可选的模型配置。每个评估器都有一个稳定的 ID。更新其定义会创建新版本，启用的规则会自动使用最新版本。
- **评估规则**定义*哪些*线上观测会被评估：筛选条件、采样率，以及一个或多个评估器分配。分配可以使用评估器的默认映射，也可以为该规则覆盖它。观测数据可以使用 `tool_calls` 映射来源。

典型的流程是：创建评估器，读回它的稳定 ID、变量和输出定义，然后创建规则并把一个或多个评估器附加到该规则上。

这些端点的设计目标是让 coding agent 去探索和使用。以编程方式设置评估器的推荐做法，是把 agent 指向 API 参考，让它替你创建评估器并接好评估规则。

观测评估规则支持 `isRootObservation` 这一布尔型筛选条件，可使用 `=` 和 `<>` 运算符。要定位逻辑根，请在规则中包含该筛选条件：

```json
{
  "type": "boolean",
  "column": "isRootObservation",
  "operator": "=",
  "value": true
}
```

完整的请求与响应 schema 见稳定的 [评估器](https://api.reference.langfuse.com/#tag/evaluators)与[评估规则](https://api.reference.langfuse.com/#tag/evaluationrules) API 参考。

## 进阶主题

### 进阶评分设置

在 Advanced 中，使用评分描述和评分推理字段，向模型说明它应返回的结构化输出需要包含的更多细节。这有助于裁判返回预期的评分与解释。

### 从追踪级评估器迁移到观测级评估器

如果你已有运行在追踪上的评估器，并希望升级为运行在观测上以获得更好的性能与可靠性，请查看我们的[评估器迁移指南](https://langfuse.com/faq/all/llm-as-a-judge-migration)。

### 观测级评估器故障排查

如果你的观测级评估器没有执行，请参阅[为什么我的观测级评估器没有执行？](https://langfuse.com/faq/all/observation-eval-not-executing)了解常见原因与解决方案。

### “模型配置不适用于评估”

保存 LLM-as-a-Judge 评估器时，Langfuse 会使用评估器的结构化输出定义（你选择的评分类型）向所选模型发送一个简短的测试请求。如果该请求失败，保存会被阻止，并给出 `Model configuration not valid for evaluation.` 以及提供商返回的错误。典型原因：

- 模型或它前面的代理不支持结构化输出（JSON schema）。提到 `response_format` 的提供商错误通常指向这一点。选择一个支持结构化输出的模型，或者直接路由到提供商，而不经过会剥离该参数的代理。
- 模型名称在提供商处不存在，或者 [LLM 连接](https://langfuse.com/docs/administration/llm-connection)的 API 密钥或 base URL 有误。提供商的错误文本会指出具体问题。

修复连接或换一个模型，然后再次保存。修改现有评估器的模型时，也会运行同样的检查。

### 回填历史观测评分

使用[批量评估](https://langfuse.com/docs/evaluation/core-concepts#batch-evaluation)对选定的历史观测运行 LLM-as-a-Judge 评估器。

## 调试 LLM-as-a-Judge 执行

每次 LLM-as-a-Judge 评估器执行都会创建一个完整的追踪，让你能完整看到评估过程。这使你可以调试提示词问题、查看模型响应、监控 token 用量，并追踪评估历史。

你可以在追踪表中筛选环境 `langfuse-llm-as-a-judge`，从而显示 LLM-as-a-Judge 的执行追踪：

![追踪表筛选到 langfuse-llm-as-a-judge
  环境](https://langfuse.com/images/docs/evaluation/llm-as-a-judge-debug-traces.png)

<Details>
<Summary>LLM-as-a-Judge 执行状态</Summary>

- **Completed**：评估成功完成。
- **Error**：评估失败，且不会自动重试（点击执行追踪 ID 查看详情）。
- **Delayed**：评估遇到可重试的提供商错误（例如速率限制），正在等待计划的重试。参见[重试时机](#速率限制与重试)。
- **Pending**：评估已排队，等待运行。

</Details>

### 速率限制与重试

当裁判的 LLM 提供商返回可重试的错误时（例如 Azure OpenAI 的速率限制 HTTP `429`），Langfuse 会在 worker 队列上安排另一次尝试。默认情况下，它允许**在首次尝试之外最多四次排队重试**，分布在一个 **120 分钟的重试窗口**内。每次尝试最多向提供商发送一个请求。

名义上的重试目标大约在该窗口内的 **5、43、82 和 120 分钟**处。这些是经过时间，不是每次失败后要加上的延迟。除了第一个 5 分钟目标，其余目标均匀分布；该队列对这一安排不使用指数退避。每个计划延迟都有最多 **±20% 的抖动**，并以窗口剩余时间为上限。

速率限制 `429` 还会在该 LLM 连接上暂停该模型，影响所有使用它的评估，暂停时长按提供商的 `retry-after` 头（5 秒到 5 分钟之间；缺少该头时为 60 秒）。暂停期间的尝试会在不调用提供商的情况下失败，并计入重试上限。速率限制之后的重试不会早于暂停结束，即使其计划目标更早。

重试窗口从评估任务的创建时间加上其配置的初始评估延迟开始。队列等待时间会消耗该窗口，所以这些时间是近似值，安排的重试次数可能少于四次。排队的重试可以在窗口结束后执行。一次尝试失败后，如果重试次数或时间预算耗尽，Langfuse 会把执行状态设为 **Error**。凭据、计费或模型方面的永久错误不遵循这一安排，并且可能暂停评估器；带 `429` 的 `insufficient_quota` 错误就是这类终结性错误。

自托管者可以在 worker 上用 `LANGFUSE_LLM_AS_JUDGE_QUEUE_RETRY_MAX_ATTEMPTS` 修改重试次数，用 `LANGFUSE_LLM_AS_JUDGE_QUEUE_RETRY_MAX_AGE_SECONDS` 修改窗口。默认值与单位见[重试配置](https://langfuse.com/self-hosting/configuration#llm-as-a-judge-retries)。这些是部署级设置，不是 Langfuse Cloud 中按项目控制的选项。

Langfuse 不提供托管评估器的每分钟请求数上限或按时间段执行的计划。用[规则筛选与采样](https://langfuse.com/docs/evaluation/core-concepts#evaluators-and-rules)减少被评估的量。自托管的 worker 并发控制同时执行数；它不强制每分钟速率。

### 查找并重新运行失败的评估

1. 在 **Evaluators** 页面打开该评估器的操作菜单，选择 **View executions**。你也可以把 Traces 表筛选到环境 `langfuse-llm-as-a-judge`。调整时间范围以包含失败的尝试。
2. 查看出错的执行并打开其追踪，阅读提供商错误与渲染后的提示词。失败的尝试可能仍有计划的重试；在重新运行之前，先确认该评估是 **Delayed** 还是已进入终结性的 **Error**。
3. 从执行追踪的 `target_trace_id` 元数据（以及观测级评估的 `target_observation_id`）中确定原始应用数据。先解决提供商配额或配置问题。
4. 打开评估器，检查是否有被阻止的状态或横幅。修复提供商问题后，如果评估器曾被暂停，请**重新启用**它，以便它恢复为线上流量评分。参见 [LLM 连接故障排查](https://langfuse.com/faq/all/observation-eval-not-executing#llm-connection)。
5. 回到 Traces 表中的原始应用追踪，选中受影响的那些行，选择 **Actions → Evaluate**。选择该评估器，对这些观测运行一次新的[批量评估](https://langfuse.com/docs/evaluation/core-concepts#batch-evaluation)。要做范围更广的历史回填，请使用[同时在过去的观测上运行](https://langfuse.com/docs/evaluation/core-concepts#backfill-evaluator-scores)。

请重新运行原始应用数据，而不是裁判的执行追踪。批量评估会创建新的评估，也可以为已有评分的观测再次评分；请谨慎选择受影响的数据。

## 常见问题（FAQ）

### 什么是 LLM-as-a-Judge 评估？

LLM-as-a-Judge 是一种评估方法，用一个大型语言模型（「裁判」）评估另一个 LLM 应用输出的质量。裁判模型会拿到输入、应用的输出和一份评分准则，然后产出带推理的评分。它是最流行的 LLM 应用评估方式之一，因为它把类人的细腻与自动化的可扩展性结合在一起。

### LLM-as-a-Judge 与人工评估相比准确度如何？

研究表明，强大的 LLM 裁判（例如 GPT-5 级别的模型）在许多质量维度上与人类评估者达成 80-90% 的一致率，这与人与人之间的标注者一致率相当。设计良好的评分准则和清晰的评估标准会显著提升准确度。要获得最佳效果，请用一小批人工标注样本[校准你的 LLM-as-a-Judge 设置](https://langfuse.com/guides/llm-as-a-judge-calibration-skill)，并用[评分分析](https://langfuse.com/docs/evaluation/scores/score-analytics#human-vs-ai-annotation-agreement)衡量裁判评分与人工评分之间的一致程度。

### 哪些模型最适合作为 LLM 裁判？

能力最强的模型通常能给出最好的评估。指令遵循与推理能力强的模型（例如 GPT-4o、Claude Sonnet 或 Gemini Pro）被普遍使用。裁判模型应支持结构化输出，这样评分才能被可靠地解析。在 Langfuse 中，你通过 [LLM 连接](https://langfuse.com/docs/administration/llm-connection)配置裁判模型。

### LLM-as-a-Judge 的成本是多少？

成本取决于裁判模型和被评估输入的大小。一次典型评估每次判定花费 $0.01-0.10。你可以通过以下方式控制成本：(1) 用采样只评估一部分追踪，(2) 定位具体观测而不是整个追踪，(3) 对较简单的评估选择成本更低的裁判模型。

### 可以用 LLM-as-a-Judge 做 RAG 评估吗？

可以。LLM-as-a-Judge 对 RAG 流水线尤其有效。你可以评估忠实度（答案是否基于检索到的上下文？）、相关性（答案是否回应了问题？）和完整性（答案是否覆盖了所有相关信息？）。Langfuse 还与 [RAGAS](https://langfuse.com/resources/engineering/evaluation-of-rag-with-ragas) 集成，用于专门的 RAG 评估指标。

[再问一个问题](https://langfuse.com/docs/ask-ai)

## 相关资源

- [Langfuse Academy：评估](https://langfuse.com/academy/evaluate)讲述 LLM-as-a-judge 如何与人工审核、代码评估器配合使用。
- [编写好的评估器](https://langfuse.com/academy/evaluate/writing-evaluators)说明如何设计你可以信赖的裁判提示词。
- [选择评估什么](https://langfuse.com/academy/evaluate/choosing-what-to-evaluate)帮你判断哪些质量检查值得自动化。
- [校准你的 LLM-as-a-judge](https://langfuse.com/guides/llm-as-a-judge-calibration-skill)检查你的裁判是否与你自己标注用例的方式一致。
- [评分分析](https://langfuse.com/docs/evaluation/scores/score-analytics#human-vs-ai-annotation-agreement)衡量裁判评分与人工标注评分之间的一致程度，例如用 Cohen's Kappa 和混淆矩阵。

## GitHub 讨论
