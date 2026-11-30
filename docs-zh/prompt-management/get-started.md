---
title: 快速开始
sidebarTitle: 快速开始
seoTitle: 快速开始使用提示词管理
description: 快速上手 Langfuse 提示词管理。
---

# 快速开始使用提示词管理

本指南带你用 Langfuse 创建并使用一个提示词。如果你想先理解什么是提示词管理、它为什么重要，请先阅读[提示词管理概述](https://langfuse.com/docs/prompt-management/overview)。关于提示词在 Langfuse 中的结构以及后台的运行方式，参见[核心概念](https://langfuse.com/docs/prompt-and-skill-management/concepts)。

**_想改为管理 agent skill？_** _请阅读[技能管理快速开始指南](https://langfuse.com/docs/skill-management/get-started)。_

**从 Langfuse 开始** [注册](https://langfuse.com/cloud)

## 通过 agent 安装

安装 [Langfuse Agent Skill](https://github.com/langfuse/skills)，让你的编码 agent 访问 Langfuse 的全部功能。

**向你的编码 agent 提问**

把你的编码 agent 指向 [GitHub 仓库](https://github.com/langfuse/skills)，让它安装该 skill，并指示它迁移你的提示词。

```txt filename="Agent instruction"
Install the Langfuse Agent Skill from github.com/langfuse/skills
and use it to migrate the prompts in this codebase to Langfuse.
```

**Langfuse MCP**

_**要求** MCP 客户端支持 [MCP skills](https://modelcontextprotocol.io/extensions/skills/overview)（例如 Claude Code 2.1.331 或更高版本），并具备项目级 API 密钥对。_

连接 [Langfuse MCP server](https://langfuse.com/docs/api-and-data-platform/features/mcp-server#bundled-skills)，即可自动加载内置的 skill：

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

其他 MCP 客户端参见 [MCP server 设置](https://langfuse.com/docs/api-and-data-platform/features/mcp-server#set-up)。

然后向你的 agent 发出指令：

```txt filename="Agent instruction"
Migrate the prompts in this codebase to Langfuse.
```

**Cursor 插件**

Langfuse 提供一个 [Cursor 插件](https://cursor.com/docs/plugins)，其中已包含该 skill。

[在 Cursor 中安装插件](https://cursor.com/marketplace/langfuse)

然后向你的 agent 发出指令：

```txt filename="Agent instruction"
Migrate the prompts in this codebase to Langfuse.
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
<Summary>你也可以手动克隆该 skill</Summary>

1. 把仓库克隆到一个稳定的位置

```bash
git clone https://github.com/langfuse/skills.git /path/to/langfuse-skills
```

2. 确认你的 agent 的 skills 目录存在

```bash
mkdir -p /path/to/<agent-skill-root>/skills
```

3. 为该 skill 文件夹创建符号链接

```bash
ln -s /path/to/langfuse-skills/skills/langfuse /path/to/<agent-skill-root>/skills/langfuse
```

</Details>

然后向你的 agent 发出指令：

```txt filename="Agent instruction"
Migrate the prompts in this codebase to Langfuse.
```

## 手动安装

本指南帮你手动上手 Langfuse 提示词管理。

<Steps>
### 获取 API 密钥

1.  [创建 Langfuse 账号](https://langfuse.com/cloud)，或[自托管 Langfuse](https://langfuse.com/self-hosting)。
2.  在项目设置中创建新的 API 凭证。

### 创建提示词

**Langfuse UI**

在 Langfuse UI 中创建新提示词，或更新已有提示词。你需要选择[提示词类型](https://langfuse.com/docs/prompt-and-skill-management/concepts#text-vs-chat-prompts)，创建后无法再更改。

_[视频：创建提示词](https://static.langfuse.com/docs-videos/prompt-create.mp4)：Prompts > “New prompt”。输入名称 order-status-reply，以及包含变量 {{customer_name}} 与 {{order_id}} 的文本提示词；Langfuse 会在编辑器下方列出检测到的变量。保持勾选 “Set the production label” 并点击 “Create prompt”：版本 1 会带着 production 与 latest 标签打开。_

**Python SDK**

```bash
pip install langfuse
```

把你的 Langfuse 凭证配置为环境变量，这样 SDK 才知道要在哪个项目中创建提示词。

```bash filename=".env"
LANGFUSE_SECRET_KEY="sk-lf-..."
LANGFUSE_PUBLIC_KEY="pk-lf-..."
LANGFUSE_BASE_URL="https://cloud.langfuse.com" # 🇪🇺 EU region
# Other Langfuse data regions include 🇺🇸 US: https://us.cloud.langfuse.com, 🇯🇵 Japan: https://jp.cloud.langfuse.com and ⚕️ HIPAA: https://hipaa.cloud.langfuse.com
```

使用 Python SDK 创建新提示词，或更新已有提示词。

```python
# Create a text prompt
langfuse.create_prompt(
    name="movie-critic",
    type="text",
    prompt="As a {{criticlevel}} movie critic, do you like {{movie}}?",
    labels=["production"]  # optionally, directly promote to production
)

# Create a chat prompt
langfuse.create_prompt(
    name="movie-critic-chat",
    type="chat",
    prompt=[
      { "role": "system", "content": "You are an {{criticlevel}} movie critic" },
      { "role": "user", "content": "Do you like {{movie}}?" },
    ],
    labels=["production"]  # optionally, directly promote to production
)
```

如果你已有同名 `name` 的提示词，这次创建会作为新版本添加。

**JS/TS SDK**

```bash
npm i @langfuse/client
```

把你的 Langfuse 凭证配置为环境变量，这样 SDK 才知道要在哪个项目中创建提示词。

```bash filename=".env"
LANGFUSE_SECRET_KEY="sk-lf-..."
LANGFUSE_PUBLIC_KEY="pk-lf-..."
LANGFUSE_BASE_URL="https://cloud.langfuse.com" # 🇪🇺 EU region
# Other Langfuse data regions include 🇺🇸 US: https://us.cloud.langfuse.com, 🇯🇵 Japan: https://jp.cloud.langfuse.com and ⚕️ HIPAA: https://hipaa.cloud.langfuse.com
```

```ts
import { LangfuseClient } from "@langfuse/client";

const langfuse = new LangfuseClient();
```

使用 JS/TS SDK 创建新提示词，或更新已有提示词。

```ts
// Create a text prompt
await langfuse.prompt.create({
  name: "movie-critic",
  type: "text",
  prompt: "As a {{criticlevel}} critic, do you like {{movie}}?",
  labels: ["production"] // optionally, directly promote to production
});

// Create a chat prompt
await langfuse.prompt.create({
  name: "movie-critic-chat",
  type: "chat",
  prompt: [
    { role: "system", content: "You are an {{criticlevel}} movie critic" },
    { role: "user", content: "Do you like {{movie}}?" },
  ],
  labels: ["production"] // optionally, directly promote to production
});
```

如果你已有同名 `name` 的提示词，这次创建会作为新版本添加。

**API**

使用 [Public API](https://api.reference.langfuse.com/#tag/prompts/post/api/public/v2/prompts) 创建新提示词，或更新已有提示词。

```bash
curl -X POST "https://cloud.langfuse.com/api/public/v2/prompts" \
  -u "your-public-key:your-secret-key" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "chat",
    "name": "movie-critic",
    "prompt": [
      { "role": "system", "content": "You are an {{criticlevel}} movie critic" },
      { "role": "user", "content": "Do you like {{movie}}?" }
    ]
  }'

```

- [API 参考](https://api.reference.langfuse.com/#tag/prompts/POST/api/public/v2/prompts)

**从现有代码迁移**

如果你的现有代码库中已有提示词，可以用编程方式把它们迁移到 Langfuse。

**使用 Langfuse Skill**

1. 安装 [Langfuse Agent Skill](https://langfuse.com/docs/api-and-data-platform/features/agent-skill#install)（或连接已内置该 skill 的 [Langfuse MCP server](https://langfuse.com/docs/api-and-data-platform/features/mcp-server#bundled-skills)）：

```bash
# Cursor plugin
/add-plugin langfuse

# skills CLI
npx skills add langfuse/skills --skill "langfuse"

# Manual: clone and symlink
git clone https://github.com/langfuse/skills.git /path/to/langfuse-skills
ln -s /path/to/langfuse-skills/skills/langfuse ~/.skills/langfuse
```

2. 让 agent 迁移你的提示词：

```
Migrate the hardcoded prompts in this codebase to Langfuse prompt management.
```

**使用 API**

你可以写一个脚本，读取现有提示词并借助 [Public API](https://api.reference.langfuse.com/#tag/prompts/post/api/public/v2/prompts) 把它们创建到 Langfuse 中。这适合批量迁移或 CI/CD 集成。

- [API 参考](https://api.reference.langfuse.com/#tag/prompts/POST/api/public/v2/prompts)

需要注意的点

- Langfuse 对[变量、提示词引用和消息占位符](https://langfuse.com/docs/prompt-and-skill-management/concepts#dynamic-rendering-of-prompts)使用特定语法。如果你想使用 Langfuse 的动态渲染能力，请务必把提示词改成正确的格式。

### 在代码中使用提示词

在运行时，你可以从 Langfuse 获取提示词。我们建议用 `production` 标签获取有意为生产环境选定的那个版本。关于版本与标签的控制，参见[此处](https://langfuse.com/docs/prompt-management/features/prompt-version-control)。

**Python SDK**

```python
from langfuse import get_client

# Initialize Langfuse client
langfuse = get_client()
```

下面分别给出文本类型提示词和对话类型提示词的代码示例。关于提示词类型的更多说明，参见[此处](https://langfuse.com/docs/prompt-and-skill-management/concepts#text-vs-chat-prompts)。

**文本提示词**

```python
# By default, the production version is fetched.
prompt = langfuse.get_prompt("movie-critic")

# Insert variables into prompt template
compiled_prompt = prompt.compile(criticlevel="expert", movie="Dune 2")
# -> "As an expert movie critic, do you like Dune 2?"
```

**对话提示词**

```python
# By default, the production version of a chat prompt is fetched.
chat_prompt = langfuse.get_prompt("movie-critic-chat", type="chat") # type arg infers the prompt type (default is 'text')

# Insert variables into chat prompt template
compiled_chat_prompt = chat_prompt.compile(criticlevel="expert", movie="Dune 2")
# -> [{"role": "system", "content": "You are an expert movie critic"}, {"role": "user", "content": "Do you like Dune 2?"}]
```

**JS/TS SDK**

```ts
import { LangfuseClient } from "@langfuse/client";

// Initialize the Langfuse client
const langfuse = new LangfuseClient();
```

下面分别给出文本类型提示词和对话类型提示词的代码示例。关于提示词类型的更多说明，参见[此处](https://langfuse.com/docs/prompt-and-skill-management/concepts#text-vs-chat-prompts)。

**文本提示词**

```ts
// By default, the production version of a text prompt is fetched.
const prompt = await langfuse.prompt.get("movie-critic");

// Insert variables into prompt template
const compiledPrompt = prompt.compile({
  criticlevel: "expert",
  movie: "Dune 2",
});
// -> "As an expert movie critic, do you like Dune 2?"
```

**对话提示词**

```ts
// By default, the production version of a chat prompt is fetched.
const chatPrompt = await langfuse.prompt.get("movie-critic-chat", {
  type: "chat",
}); // type option infers the prompt type (default is 'text')

// Insert variables into chat prompt template
const compiledChatPrompt = chatPrompt.compile({
  criticlevel: "expert",
  movie: "Dune 2",
});
// -> [{"role": "system", "content": "You are an expert movie critic"}, {"role": "user", "content": "Do you like Dune 2?"}]
```

**API**

使用 [Public API](https://api.reference.langfuse.com/#tag/prompts/get/api/public/v2/prompts/{promptName}) 在运行时获取提示词。默认返回带 `production` 标签的提示词。

```bash
curl "https://cloud.langfuse.com/api/public/v2/prompts/movie-critic?label=production" \
  -u "your-public-key:your-secret-key"
```

如需按版本号而不是标签获取：

```bash
curl "https://cloud.langfuse.com/api/public/v2/prompts/movie-critic?version=1" \
  -u "your-public-key:your-secret-key"
```

- [API 参考](https://api.reference.langfuse.com/#tag/prompts/get/api/public/v2/prompts/{promptName})

**OpenAI SDK (Python)**

```bash
pip install langfuse openai
```

```python
import openai
from langfuse import get_client

# Initialize Langfuse client
langfuse = get_client()
```

下面分别给出文本类型提示词和对话类型提示词的代码示例。关于提示词类型的更多说明，参见[此处](https://langfuse.com/docs/prompt-and-skill-management/concepts#text-vs-chat-prompts)。

**文本提示词**

```python
# By default, the production version of a text prompt is fetched.
prompt = langfuse.get_prompt("movie-critic")

# Compile the prompt with variables
compiled_prompt = prompt.compile(criticlevel="expert", movie="Dune 2")

# Use with OpenAI - prompt is a string
completion = openai.chat.completions.create(
  model="gpt-4o",
  messages=[{"role": "user", "content": compiled_prompt}]
)
```

**对话提示词**

```python
# By default, the production version of a chat prompt is fetched.
chat_prompt = langfuse.get_prompt("movie-critic-chat", type="chat")

# Compile the prompt with variables - returns a list of message dicts
compiled_chat_prompt = chat_prompt.compile(criticlevel="expert", movie="Dune 2")

# Use with OpenAI - prompt is a list of messages
completion = openai.chat.completions.create(
  model="gpt-4o",
  messages=compiled_chat_prompt
)
```

**示例 notebook**

- [示例 Cookbook](https://langfuse.com/guides/cookbook/prompt_management_openai_functions)

**OpenAI SDK (JS/TS)**

```bash
npm install @langfuse/openai openai
```

```typescript
import { observeOpenAI } from "@langfuse/openai";
import { LangfuseClient } from "@langfuse/client";
import OpenAI from "openai";

// Initialize Langfuse client
const langfuse = new LangfuseClient();

// Wrap OpenAI client
const openai = observeOpenAI(new OpenAI());
```

下面分别给出文本类型提示词和对话类型提示词的代码示例。关于提示词类型的更多说明，参见[此处](https://langfuse.com/docs/prompt-and-skill-management/concepts#text-vs-chat-prompts)。

**文本提示词**

```typescript
// By default, the production version of a text prompt is fetched.
const prompt = await langfuse.prompt.get("movie-critic", {
  type: "text",
});

// Compile the prompt with variables
const compiledPrompt = prompt.compile({
  criticlevel: "expert",
  movie: "Dune 2",
});

// Use with OpenAI - prompt is a string
const completion = await openai.chat.completions.create({
  model: "gpt-4o",
  messages: [{ role: "user", content: compiledPrompt }],
});
```

**对话提示词**

```typescript
// By default, the production version of a chat prompt is fetched.
const chatPrompt = await langfuse.prompt.get("movie-critic-chat", {
  type: "chat",
});

// Compile the prompt with variables - returns an array of messages
const compiledChatPrompt = chatPrompt.compile({
  criticlevel: "expert",
  movie: "Dune 2",
});

// Use with OpenAI - prompt is an array of messages
const completion = await openai.chat.completions.create({
  model: "gpt-4o",
  messages: compiledChatPrompt,
});
```

**Langchain (Python)**

```python
from langfuse import Langfuse
from langchain_core.prompts import ChatPromptTemplate

# Initialize Langfuse client
langfuse = Langfuse()
```

下面分别给出文本类型提示词和对话类型提示词的代码示例。关于提示词类型的更多说明，参见[此处](https://langfuse.com/docs/prompt-and-skill-management/concepts#text-vs-chat-prompts)。

这些示例包含[变量](https://langfuse.com/docs/prompt-management/features/variables)。由于 Langfuse 与 Langchain 处理提示词模板输入变量的方式不同（`{}` 而不是 `{{}}`），我们提供 `prompt.get_langchain_prompt()` 方法，把 Langfuse 提示词转换成可用于 Langchain PromptTemplate 的字符串。你可以向 `prompt.get_langchain_prompt(**kwargs)` 传入可选的关键字参数，以便预编译部分变量，其余变量交给 Langchain 的 PromptTemplate 处理。

**文本提示词**

```python
# By default, the production version of a text prompt is fetched.
langfuse_prompt = langfuse.get_prompt("movie-critic")

# Example using ChatPromptTemplate
langchain_prompt = ChatPromptTemplate.from_template(langfuse_prompt.get_langchain_prompt())

# Example using ChatPromptTemplate with pre-compiled variables.
langchain_prompt = ChatPromptTemplate.from_template(langfuse_prompt.get_langchain_prompt(strictness='tough'))
```

**对话提示词**

```python
# By default, the production version of a chat prompt is fetched.
langfuse_prompt = langfuse.get_prompt("movie-critic-chat", type="chat")

# Create a Langchain ChatPromptTemplate from the Langfuse prompt chat messages
langchain_prompt = ChatPromptTemplate.from_messages(langfuse_prompt.get_langchain_prompt())
```

**示例 notebook**

- [示例 Cookbook](https://langfuse.com/guides/cookbook/prompt_management_langchain)

**Langchain (JS)**

```ts
import { LangfuseClient } from "@langfuse/client";
import { ChatPromptTemplate } from "@langchain/core/prompts";

const langfuse = new LangfuseClient();
```

下面分别给出文本类型提示词和对话类型提示词的代码示例。关于提示词类型的更多说明，参见[此处](https://langfuse.com/docs/prompt-and-skill-management/concepts#text-vs-chat-prompts)。

这些示例包含[变量](https://langfuse.com/docs/prompt-management/features/variables)。由于 Langfuse 与 Langchain 处理提示词模板输入变量的方式不同（`{}` 而不是 `{{}}`），我们提供 `prompt.get_langchain_prompt()` 方法，把 Langfuse 提示词转换成可用于 Langchain PromptTemplate 的字符串。你可以向 `prompt.get_langchain_prompt(**kwargs)` 传入可选的关键字参数，以便预编译部分变量，其余变量交给 Langchain 的 PromptTemplate 处理。

**文本提示词**

```ts
// Get current `production` version
const langfusePrompt = await langfuse.prompt.get("movie-critic");

// Example using ChatPromptTemplate
const promptTemplate = PromptTemplate.fromTemplate(
  langfusePrompt.getLangchainPrompt()
);
```

**对话提示词**

```ts
// Get current `production` version of a chat prompt
const langfusePrompt = await langfuse.prompt.get(
  "movie-critic-chat",
  { type: "chat" }
);

// Example using ChatPromptTemplate
const promptTemplate = ChatPromptTemplate.fromMessages(
  langfusePrompt.getLangchainPrompt().map((msg) => [msg.role, msg.content])
);
```

**示例 notebook**

- [示例 Cookbook。](https://langfuse.com/guides/cookbook/js_prompt_management_langchain)

**Vercel AI SDK**

在 Vercel AI SDK 中使用 Langfuse 提示词管理。

```bash
npm install @langfuse/client ai
```

```typescript
import { generateText } from "ai";
import { openai } from "@ai-sdk/openai";
import { LangfuseClient } from "@langfuse/client";

// Initialize Langfuse client
const langfuse = new LangfuseClient();
```

下面分别给出文本类型提示词和对话类型提示词的代码示例。关于提示词类型的更多说明，参见[此处](https://langfuse.com/docs/prompt-and-skill-management/concepts#text-vs-chat-prompts)。

**文本提示词**

```typescript
// By default, the production version of a text prompt is fetched.
const prompt = await langfuse.prompt.get("movie-critic", {
  type: "text",
});

// Compile the prompt with variables
const compiledPrompt = prompt.compile({
  criticlevel: "expert",
  movie: "Dune 2",
});

// Use with Vercel AI SDK
const result = await generateText({
  model: openai("gpt-4o"),
  prompt: compiledPrompt,
  experimental_telemetry: {
    isEnabled: true,
  },
});
```

**对话提示词**

```typescript
// By default, the production version of a chat prompt is fetched.
const chatPrompt = await langfuse.prompt.get("movie-critic-chat", {
  type: "chat",
});

// Compile the prompt with variables - returns an array of messages
const compiledChatPrompt = chatPrompt.compile({
  criticlevel: "expert",
  movie: "Dune 2",
});

// Use with Vercel AI SDK
const result = await generateText({
  model: openai("gpt-4o"),
  messages: compiledChatPrompt,
  experimental_telemetry: {
    isEnabled: true,
  },
});
```

看不到最新版本？这可能是缓存行为导致的。详情参见[提示词缓存](https://langfuse.com/docs/prompt-and-skill-management/concepts#prompt-caching)。

提示词管理不在你应用的关键路径上。SDK 会[在客户端缓存提示词](https://langfuse.com/docs/prompt-management/features/caching)，因此首次获取之后，提示词直接从内存提供，不会带来额外延迟。即使 Langfuse 宕机，你的应用仍会继续使用缓存的提示词。

如果你需要 100% 可用性，即使新实例启动时缓存为空也不受影响，参见[可用性保障](https://langfuse.com/docs/prompt-management/features/guaranteed-availability)。

</Steps>

## 没看到你预期的结果？

- [我看不到提示词的最新版本，为什么？](https://langfuse.com/faq/all/old-prompt-version-caching)

[再问一个问题](https://langfuse.com/docs/ask-ai)

## 后续步骤

现在你已经用上了第一个提示词，下面几件事可以帮助你充分利用 Langfuse 提示词管理：

- [把提示词关联到追踪](https://langfuse.com/docs/prompt-management/features/link-to-traces)，按提示词版本分析表现
- [通过实验改进提示词](https://langfuse.com/docs/evaluation/experiments/experiments-via-ui)，在数据集上测试提示词版本
- [使用版本控制与标签](https://langfuse.com/docs/prompt-management/features/prompt-version-control#protected-prompt-labels)，管理跨环境的部署

想找特定主题？在 _Features_ 下查看相应指南。
