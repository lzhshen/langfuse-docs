---
title: "02 追踪"
description: "追踪记录你的 agent 走出的每一步：每次模型调用、每次工具调用，以及进去的输入和返回的输出，按发生顺序排列。它让..."
---

# 02 追踪

> **工作坊源文件**
>
> 工作坊材料维护在公开的 [`langfuse/langfuse-workshop`](https://github.com/langfuse/langfuse-workshop) 仓库中。可运行的应用、检查点分支和本地环境配置都在该仓库里。
>
> [查看此 Markdown 文件](https://github.com/langfuse/langfuse-workshop/blob/main/docs/learner/02-tracing.md)

## 为什么做追踪

追踪记录你的 agent 走出的每一步：每次模型调用、每次工具调用，以及进去的输入和返回的输出，按发生顺序排列。它把 agent 从黑盒变成事后可以打开检查的东西，所以当答案不对时，你能指出到底哪一步出了问题。

配套材料：

- 文档：[AI 可观测性与应用追踪](../../docs/observability/overview.md)。SDK 选项、OpenTelemetry 配置与 span 属性。
- 文档：[好的追踪长什么样？](../../docs/observability/best-practices.md)
- 学院：[追踪](https://langfuse.com/academy/tracing)。为什么追踪位于 AI 工程循环的起点。

## 目标

爸爸问「蓝牙怎么打开？」时，agent 不会只调用一次 OpenAI。在幕后，它先问 OpenAI 该怎么做，调用 `get_support_context` 获取爸爸的 iPhone 配置，再问一次 OpenAI，调用 `search_help_library` 查蓝牙步骤，最后再问一次 OpenAI 生成带编号的答案。今天这些过程全都看不见。

本章的目标是让其中每一步都在 Langfuse 中可见：一轮对话变成一条嵌套的追踪，agent 运行、OpenAI generation 和两次工具调用都按顺序记录下来。

![Spec 的逐步处理过程](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/tracing/process_illustration.png)

我们分三步构建这条追踪，与 agent 的结构一一对应：

1. **第一条追踪**：记录 OpenAI generation 本身。
2. **嵌套追踪**：把每轮的 generation 归到一个 agent 运行之下。
3. **记录工具调用**：让每次工具调用成为独立的观测。

## 起点

```bash
git checkout checkpoint/02-tracing
```

这是追踪这一步的空白起点：代码与 `checkpoint/01-base-app` 相同，还没有接入 Langfuse。Langfuse 相关包已经在 `package.json` 里。如果还没安装，运行 `npm install`。确认 `.env` 中有你的 `OPENAI_API_KEY` 和 Langfuse 密钥。

## 步骤 1：第一条追踪

我们想要 OpenAI 调用本身的可观测性，看清输入和输出是什么，以及花了多少成本、token 和时间。两处改动就够了。

### `src/server/index.ts`

在文件顶部附近启动 Langfuse span processor：

```ts
import { NodeSDK } from "@opentelemetry/sdk-node";
import { LangfuseSpanProcessor } from "@langfuse/otel";

new NodeSDK({ spanProcessors: [new LangfuseSpanProcessor()] }).start();
```

该 processor 从 Node 进程环境中读取 `LANGFUSE_PUBLIC_KEY`、`LANGFUSE_SECRET_KEY` 和 `LANGFUSE_BASE_URL`。在本工作坊中，服务器会在 Langfuse SDK 启动前加载仓库的 `.env`，所以要改 `.env`，不要依赖 shell 里导出的变量。

旁注：如果停止或重启 `npm run dev` 时最后一条追踪有时出现得比较晚，回到 `index.ts`，给 `shutdown()` 一点刷新时间。

**在文件顶部附近**，把启动 SDK 的一行式写法改成命名变量：

```ts
const langfuseSpanProcessor = new LangfuseSpanProcessor();
const sdk = new NodeSDK({ spanProcessors: [langfuseSpanProcessor] });
sdk.start();
```

**在文件底部附近**，找到已有的 `shutdown` 函数（它已经在 `SIGINT` / `SIGTERM` 时关闭服务器），加上刷新与 SDK 关闭：

```ts
async function shutdown() {
  server.close();
  await langfuseSpanProcessor.forceFlush();
  await sdk.shutdown();
}
```

理解追踪模型并不需要这一段，但它能避免本地开发时「我最后一条追踪去哪了？」的困惑。

### `src/server/support-agent.ts`

添加 import：

```ts
import { observeOpenAI } from "@langfuse/openai";
```

然后在**创建 OpenAI 客户端的地方包一层**。在 `runSupportConversation` 中找到这一行：

```ts
const openai = new OpenAI({ apiKey: env.openaiApiKey });
```

改成：

```ts
const openai = observeOpenAI(new OpenAI({ apiKey: env.openaiApiKey }));
```

这就是全部改动。不需要工厂函数，也不需要单独的原始客户端：`observeOpenAI` 直接在调用处内联包装 OpenAI 客户端，下面的 `openai.chat.completions.create(...)` 每次调用都会产生一条追踪。

**验证：** 运行 `npm run dev`，问一个问题，刷新 Langfuse：你应该看到每次 OpenAI 调用对应一条 generation，包含提示词、响应、token 和延迟。此时每条 generation 仍是独立的顶层追踪，下一步我们来修正。

![第 1 步之后的 Langfuse Traces 视图：每轮对话显示为独立的 openai-chat-completion generation。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/tracing/02-tracing-step-1.png)

## 步骤 2：嵌套追踪

为了让 generation 有上下文，我们把它们按每轮归到一个 agent 运行之下。`src/server/support-agent.ts` 中三处改动：不改任何函数体。

**1. 添加 import：**

```ts
import { observe } from "@langfuse/tracing";
```

**2. 把现有函数降级。** 找到：

```ts
export async function runSupportConversation(request: ChatRequest): Promise<ChatResponse> {
```

去掉 `export`，并把函数从 `runSupportConversation` 改名为 `runSupportConversationInner`：

```ts
async function runSupportConversationInner(request: ChatRequest): Promise<ChatResponse> {
```

函数体保持完全不变。

**3. 在文件底部添加包装后的导出：**

```ts
export const runSupportConversation = observe(runSupportConversationInner, {
  name: "dad-it-support-chat-turn",
  asType: "agent"
});
```

`index.ts` 仍然按同样方式导入 `runSupportConversation`。`observe(...)` 会自动把函数参数捕获为追踪输入，把返回值捕获为追踪输出。

**验证：** 现在一轮对话应该显示为一条 `dad-it-support-chat-turn` 观测，OpenAI generation 嵌套在下面。

![第 2 步之后的追踪树：一个 dad-it-support-chat-turn agent 根节点，OpenAI generation 作为子节点。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/tracing/02-tracing-step-2.png)

## 步骤 3：记录工具调用

OpenAI generation 已经在其 `tool_calls` 输出中提到了工具调用，但真正的工具执行还没有观测：看不到进去的输入和出来的结果。同样的 `observe(...)` 模式可以套用到每个工具上。

### `src/server/tools.ts`

添加 import，并在 `executeTool` 上方加两个被观测的辅助函数，然后**用下面的版本替换现有的 `executeTool`**，让 switch 调用包装后的辅助函数，而不是就地执行。`TOOL_DEFINITIONS` 保持不变。

```ts
import { observe } from "@langfuse/tracing";

const getSupportContextTool = observe(
  async () => {
    const context = getSupportContext();

    return {
      ok: true,
      context: {
        id: context.id,
        label: context.label,
        devices: context.devices,
        deviceSummary: context.deviceSummary,
        responseStyle: context.responseStyle,
        scopeHighlights: context.scopeHighlights,
        notableApps: context.notableApps
      }
    };
  },
  { name: "get_support_context", asType: "tool" }
);

const searchHelpLibraryTool = observe(
  async (input: { question: string }) => {
    const guides = searchGuides(input.question);

    return {
      ok: true,
      results: guides.map((guide) => ({
        id: guide.id,
        title: guide.title,
        summary: guide.summary,
        steps: guide.steps,
        caution: guide.caution ?? null
      }))
    };
  },
  { name: "search_help_library", asType: "tool" }
);

export async function executeTool(name: string, input: Record<string, unknown>): Promise<ToolResult> {
  switch (name) {
    case "get_support_context":
      return getSupportContextTool();

    case "search_help_library":
      return searchHelpLibraryTool({ question: String(input.question ?? "") });

    default:
      return { ok: false, error: `Unsupported tool: ${name}` };
  }
}
```

如果 `npm run dev` 因 `Multiple exports with the same name "executeTool"` 停止，说明原来的 `executeTool` 还在文件更下面的位置。删掉它，只保留上面的版本。

![第 3 步之后的追踪。dad-it-support-chat-turn 下含 OpenAI generation、get_support_context 和 search_help_library。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/tracing/02-tracing-step-3.png)

## 如何验证已经完成

- 一轮用户对话在 Langfuse 中产生一条追踪。
- 根观测：`dad-it-support-chat-turn`（类型 `agent`）。
- 来自 `observeOpenAI(...)` 的子 generation，含提示词、响应、token、延迟。
- 子工具观测：`get_support_context`、`search_help_library`。
- 根输入是聊天请求；根输出是聊天响应。

## 总结

同样的模式，不同的观测类型，同一个概念：`observe(fn, { asType })` 包装一个函数，产生一个你给定名称和类型的 span。`observeOpenAI(client)` 就是这个包装面向 OpenAI SDK 的专用版本。

更直接的做法是用 [**Langfuse skill**](https://github.com/langfuse/skills)（`/langfuse`）按 Langfuse 最佳实践添加丰富的追踪。它会把推荐模式应用到你的代码库，不需要你手写每一处包装。本教程存在的意义，是让你理解这个 skill 在底层做了什么。

`observeOpenAI` 本身包装的是官方 OpenAI SDK：底层与 Langfuse [面向 OpenAI JS 的自动埋点](https://langfuse.com/integrations/model-providers/openai-js)相同。如果你用的是其他 SDK（Anthropic、Vercel AI SDK、自己的 HTTP 客户端），Langfuse [集成目录](https://langfuse.com/integrations)里有对应的包装或自动埋点指南。

## 附录与附加内容：用户与会话 ID

上面的教程让追踪具备干净的父 → generation → 工具结构。多数团队接下来想要的是**按用户和按会话切分追踪**，这样可以调出「这个用户与该 agent 的所有对话」或「昨天早上的整段多轮会话」。
为简化起见，我们在实时追踪教程中跳过这一步，但追踪之后的检查点已包含它，后续章节因此无需再写代码就能使用会话/用户视图。参见 Langfuse 文档中的[会话](../../docs/observability/features/sessions.md)和[用户](../../docs/observability/features/users.md)。

简而言之：

```ts
import { propagateAttributes } from "@langfuse/tracing";

return propagateAttributes(
  {
    userId: request.userId ?? `workshop-${context.id}`,
    sessionId: request.sessionId,
    tags: ["langfuse-workshop", "dad-it-support"]
  },
  async () => {
    // ...the same tool-calling loop...
  }
);
```

`propagateAttributes(...)` 块内的任何内容，包括 `observeOpenAI` 发出的所有子 span，都会自动附带 `userId`、`sessionId` 和标签。只要这些属性存在，Langfuse 的 **Users** 视图、**Sessions** 视图和标签筛选就会立即生效。

## 结束状态

这个完成追踪的应用是 `03-prompt-management` 和 `04-monitoring` 的起点。
