---
title: "03 提示词管理"
description: "把系统提示词放在代码里，意味着每次提示词改动都是一次代码改动：提 PR、评审、构建、部署。用 Langfuse 提示词管理，提示词就存放在 Langfuse 中：..."
---

# 03 提示词管理

> **工作坊源文件**
>
> 工作坊材料维护在公开的 [`langfuse/langfuse-workshop`](https://github.com/langfuse/langfuse-workshop) 仓库中。可运行的应用、检查点分支和本地环境准备，都可以在这个仓库里找到。
>
> [查看此 Markdown 文件](https://github.com/langfuse/langfuse-workshop/blob/main/docs/learner/03-prompt-management.md)

## 为什么要管理提示词

把系统提示词放在代码里，意味着每次提示词改动都是一次代码改动：提 PR、评审、构建、部署。用 Langfuse 提示词管理，提示词就存放在 Langfuse 里：有版本、有标签、可在界面中编辑，应用在请求时获取它。这意味着非工程同学也能迭代提示词，改动可以脱离发布周期上线，而且每个版本都会被保留，并关联到它产出的追踪。

配套材料：

- 文档：[Prompt management](../../docs/prompt-management/overview.md)

## 目标

在 Langfuse 中有一个带版本的提示词，集中管理，并由应用代码在运行时获取。

分两步完成：

1. **把系统提示词发布到 Langfuse**，让一份带版本的副本存放在那里。
2. **在请求时把它取回来**，并把每个 OpenAI generation 关联到产生它的版本。

## 起点

```bash
git checkout checkpoint/03-prompt-management
```

你现在有一个可运行的、已经接入追踪的应用。系统提示词以 `SYSTEM_PROMPT` 常量的形式放在 `src/server/support-agent.ts` 里，直接作为系统消息使用。

本章我们把这段提示词移到 Langfuse，让它在界面中有版本、可编辑，并在请求时取回来。本地常量保留在文件里，作为 Langfuse 不可达时的兜底。

确认 `.env` 中有：

```bash
LANGFUSE_PROMPT_NAME=dad-it-support-agent
LANGFUSE_PROMPT_LABEL=production
```

## 步骤 1：发布提示词（Langfuse 界面）

创建提示词最直接的方式是在界面里手动添加：这也是团队之后每次迭代都会用到的工作流。

1. 在 Langfuse 中打开 **Prompts → Create Prompt**。
2. **Name** 填 `dad-it-support-agent`（与 `.env` 里的 `LANGFUSE_PROMPT_NAME` 一致）。
3. **Type** 选 `text`。
4. **粘贴** `src/server/support-agent.ts` 中 `SYSTEM_PROMPT` 的内容。
5. 给这个版本打 **Label** `production`（与 `.env` 里的 `LANGFUSE_PROMPT_LABEL` 一致）。
6. **Save**。

![Langfuse 中已发布的 dad-it-support-agent 提示词：版本 1，带有 production 和 latest 标签。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/prompt-management/03-prompt-management-published-prompt.png)

> 💡 _备选方案：用脚本发布。_ `scripts/publish-prompt.ts` 会把 `SYSTEM_PROMPT` 常量推送到 Langfuse（`npm run prompt:publish`）。效果相同。

## 步骤 2：从 Langfuse 获取提示词

**加上 import**，在 `src/server/support-agent.ts` 中：

```ts
import { LangfuseClient } from "@langfuse/client";
```

**在模块作用域构造客户端：**

```ts
const langfuse = new LangfuseClient();
```

**添加 `getPrompt` 辅助函数**，从 Langfuse 获取提示词，任何失败都返回 `null`，让聊天可以回退到本地的 `SYSTEM_PROMPT`：

```ts
async function getPrompt() {
  try { return await langfuse.prompt.get(env.langfusePromptName); }
  catch { return null; }
}
```

**在 `runSupportConversation` 中使用它**：先获取，如果返回 null 就回退到本地常量：

```ts
const langfusePrompt = await getPrompt();
const systemPrompt = langfusePrompt?.prompt ?? SYSTEM_PROMPT;
```

**把 `systemPrompt` 作为系统消息发送。** 在下面几行的 transcript 中找到这一行：

```ts
{ role: "system", content: SYSTEM_PROMPT },
```

改成：

```ts
{ role: "system", content: systemPrompt },
```

不做这处修改，模型仍然收到本地常量：下一步的 **Prompt** 徽标依然会出现，但在 Langfuse 里修改提示词不会影响回答。

**把 `langfusePrompt` 传给现有的 `observeOpenAI` 调用**，让 generation 关联到已发布的提示词版本：仅在我们确实拿到版本时才传：

```ts
const openai = observeOpenAI(
  new OpenAI({ apiKey: env.openaiApiKey }),
  langfusePrompt ? { langfusePrompt } : undefined
);
```

有三点要注意：

- `observeOpenAI(new OpenAI(...))` 调用本身没有变：还是 02 里那个内联包裹。我们只是加了一个条件性的第二个参数来携带 `langfusePrompt`。
- 本地 `SYSTEM_PROMPT` 常量保留在文件里作为兜底。如果 Langfuse 配置有误或提示词还没发布，聊天照常可用：只是那一轮不会带上 **Prompt** 徽标。
- 把 `langfusePrompt` 传进 `observeOpenAI`，正是让该客户端下每个 generation 都带上 **Prompt** 徽标、指回具体的已发布版本的原因。

## 验证

```bash
npm run dev
```

提一个问题，然后在 Langfuse 中：

- 打开追踪，点击 OpenAI generation。它应当显示一个 **Prompt** 徽标，指向你发布的那个版本的 `dad-it-support-agent`。
- 在 `dad-it-support-agent` 的 Prompts 视图中滚动到 「Used in」，你的追踪会出现。

![一个被追踪的 OpenAI.chat generation，头部带有 prompt 徽标，指回 dad-it-support-agent 的 v1。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/prompt-management/03-prompt-management-prompt-badge.png)

## 总结

提示词管理闭合了追踪与提示词之间的回路。每个提示词版本都被保留，每个 generation 都知道自己是哪个版本产出的，你也能脱离代码部署来迭代提示词。

要按 Langfuse 最佳实践接入提示词管理，更直接的方式是用 [**Langfuse skill**](https://github.com/langfuse/skills)（`/langfuse`）。这个 skill 会把推荐模式应用到你的代码库，不需要你逐块手工搭。本文的存在是为了让你看清 skill 在幕后做了什么。

## 结束状态

这是 `04-monitoring` 的起点。
