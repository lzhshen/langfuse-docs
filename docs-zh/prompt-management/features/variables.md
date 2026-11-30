---
title: 变量
sidebarTitle: 变量
description: 使用在运行时解析的变量，把动态文本插入提示词。
---

# 提示词中的变量

变量是提示词中动态字符串的占位符。借助它们，你可以创建灵活的提示词模板，在运行时定制，而无需改动提示词定义本身。

所有提示词都通过 `{{variable}}` 语法支持变量。当你从 Langfuse 获取提示词并编译它时，你为这些变量提供取值，这些取值会被插入提示词模板。

## 快速开始

<Steps>

## 创建带变量的提示词

**Langfuse UI**

在 Langfuse UI 中创建提示词时，只需在提示词文本的任意位置使用双花括号 `{{variable_name}}` 来定义变量。

![Langfuse Playground 变量面板，为 context 和 customer-question 占位符填写了示例值](https://langfuse.com/images/docs/playground-variables.png)

变量在**文本提示词**和**对话提示词**中都可用。你可以在任何消息内容中使用它们。

**Python SDK**

```python
from langfuse import get_client

langfuse = get_client()

# Text prompt with variables
langfuse.create_prompt(
    name="movie-critic",
    type="text",
    prompt="As a {{criticLevel}} movie critic, do you like {{movie}}?",
    labels=["production"],
)

# Chat prompt with variables
langfuse.create_prompt(
    name="movie-critic-chat",
    type="chat",
    prompt=[
        {
            "role": "system",
            "content": "You are a {{criticLevel}} movie critic."
        },
        {
            "role": "user",
            "content": "What do you think about {{movie}}?"
        }
    ],
    labels=["production"],
)
```

**JS/TS SDK**

```typescript
import { LangfuseClient } from "@langfuse/client";

const langfuse = new LangfuseClient();

// Text prompt with variables
await langfuse.prompt.create({
  name: "movie-critic",
  type: "text",
  prompt: "As a {{criticLevel}} movie critic, do you like {{movie}}?",
  labels: ["production"],
});

// Chat prompt with variables
await langfuse.prompt.create({
  name: "movie-critic-chat",
  type: "chat",
  prompt: [
    {
      role: "system",
      content: "You are a {{criticLevel}} movie critic.",
    },
    {
      role: "user",
      content: "What do you think about {{movie}}?",
    },
  ],
  labels: ["production"],
});
```

## 在运行时编译变量

在应用中，用 `.compile()` 方法把变量替换为实际取值。变量以关键字参数（Python）或对象（JavaScript/TypeScript）的形式传入。

**Python SDK**

```python
from langfuse import get_client

langfuse = get_client()

# Get the prompt
prompt = langfuse.get_prompt("movie-critic")

# Compile with variable values
compiled_prompt = prompt.compile(
    criticLevel="expert",
    movie="Dune 2"
)

# -> compiled_prompt = "As an expert movie critic, do you like Dune 2?"

# Use with your LLM
response = openai.chat.completions.create(
    model="gpt-4",
    messages=[{"role": "user", "content": compiled_prompt}]
)
```

**JS/TS SDK**

```typescript
import { LangfuseClient } from "@langfuse/client";

const langfuse = new LangfuseClient();

// Get the prompt
const prompt = await langfuse.prompt.get("movie-critic", {
  type: "text",
});

// Compile with variable values
const compiledPrompt = prompt.compile({
  criticLevel: "expert",
  movie: "Dune 2",
});

// -> compiledPrompt = "As an expert movie critic, do you like Dune 2?"

// Use with your LLM
const response = await openai.chat.completions.create({
  model: "gpt-4",
  messages: [{ role: "user", content: compiledPrompt }],
});
```

**LangChain (Python)**

```python
from langfuse import get_client
from langchain_core.prompts import PromptTemplate, ChatPromptTemplate

langfuse = get_client()

# For text prompts
langfuse_prompt = langfuse.get_prompt("movie-critic")
langchain_prompt = PromptTemplate.from_template(langfuse_prompt.get_langchain_prompt())

# Compile with variables
compiled = langchain_prompt.format(criticLevel="expert", movie="Dune 2")
# -> "As an expert movie critic, do you like Dune 2?"

# For chat prompts
langfuse_chat_prompt = langfuse.get_prompt("movie-critic-chat")
langchain_chat_prompt = ChatPromptTemplate.from_messages(
    langfuse_chat_prompt.get_langchain_prompt()
)

# Compile with variables
compiled_messages = langchain_chat_prompt.format_messages(
    criticLevel="expert",
    movie="Dune 2"
)
```

**LangChain (JS/TS)**

```typescript
import { LangfuseClient } from "@langfuse/client";
import { PromptTemplate, ChatPromptTemplate } from "@langchain/core/prompts";

const langfuse = new LangfuseClient();

// For text prompts
const langfusePrompt = await langfuse.prompt.get("movie-critic", {
  type: "text",
});
const langchainPrompt = PromptTemplate.fromTemplate(
  langfusePrompt.getLangchainPrompt()
);

// Compile with variables
const compiled = await langchainPrompt.format({
  criticLevel: "expert",
  movie: "Dune 2",
});
// -> "As an expert movie critic, do you like Dune 2?"

// For chat prompts
const langfuseChatPrompt = await langfuse.prompt.get("movie-critic-chat", {
  type: "chat",
});
const langchainChatPrompt = ChatPromptTemplate.fromMessages(
  langfuseChatPrompt.getLangchainPrompt()
);

// Compile with variables
const compiledMessages = await langchainChatPrompt.formatMessages({
  criticLevel: "expert",
  movie: "Dune 2",
});
```

</Steps>

不是你要的功能？可以参考这些相似功能：

- [提示词引用](https://langfuse.com/docs/prompt-management/features/composability)，用于复用子提示词
- [消息占位符](https://langfuse.com/docs/prompt-management/features/message-placeholders)，用于插入完整消息组成的数组，而不是字符串

或相关的 FAQ 页面：

- [我可以在运行时动态选择子提示词吗？](https://langfuse.com/faq/all/conditional-prompt-embedding)
- [我可以用 Langfuse 提示词管理来管理 Agent Skill 吗？](https://langfuse.com/faq/all/managing-skills-with-prompt-management)
- [我如何用 Langfuse 管理我的提示词？](https://langfuse.com/faq/all/prompt-management-langfuse)
- [如何列出带特定标签的提示词？](https://langfuse.com/faq/all/list-prompts-by-label)
- [获取提示词时如何配置重试与超时？](https://langfuse.com/faq/all/error-handling-and-timeouts)
- [如何衡量提示词表现？](https://langfuse.com/faq/all/how-to-measure-prompt-performance)
- [我看不到提示词的最新版本，为什么？](https://langfuse.com/faq/all/old-prompt-version-caching)
- [将提示词管理与 Langfuse 中的追踪关联起来](https://langfuse.com/faq/all/link-prompt-management-with-tracing)
- [在 Langfuse 提示词中使用外部模板库（Jinja、Liquid 等）](https://langfuse.com/faq/all/using-external-templating-libraries)
- [当我获取提示词时所用的标签不存在，会发生什么？](https://langfuse.com/faq/all/prompt-label-not-found)
- [什么是提示词工程？](https://langfuse.com/faq/all/what-is-prompt-engineering)
- [哪些角色可以编辑提示词并更改提示词标签？](https://langfuse.com/faq/all/who-can-edit-prompts-and-labels)

[再问一个问题](https://langfuse.com/docs/ask-ai)
