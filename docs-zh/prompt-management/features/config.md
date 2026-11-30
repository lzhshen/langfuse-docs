---
title: 配置
sidebarTitle: 配置
description: Langfuse 中的提示词 config 是附加在每个提示词上的可选 JSON 对象，用于存储结构化数据，例如模型参数（模型名、temperature）、函数/工具参数或 JSON schema。
---

# 提示词配置

Langfuse 中的提示词 `config` 是附加在每个提示词上的**可选任意 JSON 对象**，执行 LLM 调用的代码可以使用它。常见用例包括：

- [存储模型参数](#使用-config)（`model`、`temperature`、`max_tokens`）
- [存储结构化输出 schema](#结构化输出)（`response_format`）
- [存储函数/工具定义](#函数调用)（`tools`、`tool_choice`）

由于 config 是**与提示词一起版本化**的，你可以在一个地方管理所有参数。这样切换模型、更新 schema 或调整行为时都无需改动应用代码。

  ![提示词 config](https://langfuse.com/images/docs/prompt-management-config.png)

## 设置 config

设置 config 既可以通过 Langfuse 提示词 UI 完成，也可以通过 SDK 完成。

**UI**

为提示词添加或编辑 config：

1. 在 Langfuse UI 中进入 **Prompt Management**
2. 选择或创建一个提示词
3. 在提示词编辑器中找到 **Config** 字段（JSON 编辑器）
4. 以合法的 JSON 对象输入你的 config
5. 保存提示词 —— config 现在会随这个提示词版本一起版本化

_[视频：为提示词版本添加模型 config](https://static.langfuse.com/docs-videos/2025-12-16-prompt-config.mp4)：Prompts > support-reply。点击“New version”，在“Config”编辑器里把 JSON 设为模型 gpt-4.1、temperature 0，然后点击“Save new prompt version”。在新版本上打开“Config”标签页即可看到保存的 config。_

**Python SDK**

创建或更新提示词时传入 `config` 参数：

```python
from langfuse import get_client

langfuse = get_client()

# example config with a model and temperature
config = {
    "model": "gpt-4o",
    "temperature": 0
}

langfuse.create_prompt(
  name="invoice-extractor",
  type="chat",
  prompt=[
    {
      "role": "system",
      "content": "Extract structured data from invoices."
      }
  ],
  config=config
)

```

**JS/TS SDK**

创建或更新提示词时传入 `config` 参数：

```typescript
import { LangfuseClient } from "@langfuse/client";

const langfuse = new LangfuseClient();

// example config with a model and temperature
const config = {
  model: "gpt-4o",
  temperature: 0
}

await langfuse.prompt.create({
  name: "invoice-extractor",
  type: "chat",
  prompt: [
    { role: "system", content: "Extract structured data from invoices." }
  ],
  config: config
});
```

你可以在 [Playground](https://langfuse.com/docs/prompt-management/features/playground) 中带着 config 直接测试提示词。

## 使用 config

下面的示例从提示词 config 中取出 AI 模型与 temperature。

获取提示词后，通过 `config` 属性访问 config，并把其中的值传给 LLM 调用。

**Python SDK**

本示例使用 [Langfuse OpenAI 集成](https://langfuse.com/docs/integrations/openai/python/get-started) 进行追踪，但这是可选的。
你可以用任意方式调用 LLM（例如直接使用 OpenAI SDK、其他提供商等）。

```python
from langfuse import get_client

# Initialize Langfuse OpenAI client for this example.
from langfuse.openai import OpenAI
client = OpenAI()

langfuse = get_client()

# Fetch prompt
prompt = langfuse.get_prompt("invoice-extractor")

# Access config values
cfg = prompt.config
model = cfg.get("model")
temperature = cfg.get("temperature")

# Use in your LLM call
client.chat.completions.create(
  model=model,
  temperature=temperature,
  messages=prompt.prompt
)
```

**JS/TS SDK**

本示例使用 [Langfuse OpenAI 集成](https://langfuse.com/docs/integrations/openai/js/get-started) 进行追踪，但这是可选的。
你可以用任意方式调用 LLM（例如直接使用 OpenAI SDK、其他提供商等），并仍然使用 config。

```typescript
import { LangfuseClient } from "@langfuse/client";

// Initialize OpenAI client for this example.
import OpenAI from "openai";
import { observeOpenAI } from "@langfuse/openai";
const client = observeOpenAI(new OpenAI());

const langfuse = new LangfuseClient();

// Fetch prompt
const prompt = await langfuse.prompt.get("invoice-extractor");

// Access config values
const cfg = prompt.config;
const model = cfg.model;
const temperature = cfg.temperature;

// Use in your LLM call
client.chat.completions.create({
  model,
  temperature,
  messages: prompt.prompt
});
```

## 示例用例

### 结构化输出

当你需要 LLM 以特定的 JSON 格式返回数据时，把 schema 存到提示词 config 中。这样 schema 会与提示词一起版本化，你无需改动代码就能更新它。

**最佳实践：** 使用 `response_format`，搭配 `type: "json_schema"` 和 `strict: true` 来强制 schema。这样模型的输出会与你的预期结构完全一致。如果你使用 Pydantic 模型，可以用 `type_to_response_format_param` 转换它们 —— 参见 [OpenAI 结构化输出指南](https://langfuse.com/docs/integrations/openai/python/structured-outputs)。

```python
from langfuse import get_client
from langfuse.openai import OpenAI

langfuse = get_client()
client = OpenAI()

# Fetch prompt with config containing response_format
prompt = langfuse.get_prompt("invoice-extractor")
system_message = prompt.compile()

# Extract parameters from config
cfg = prompt.config

# Example config:
# {
#   "response_format": {
#     "type": "json_schema",
#     "json_schema": {
#       "name": "invoice_schema",
#       "schema": {
#         "type": "object",
#         "properties": {
#           "invoice_number": { "type": "string" },
#           "total": { "type": "number" }
#         },
#         "required": ["invoice_number", "total"],
#         "additionalProperties": false
#       },
#       "strict": true
#     }
#   }
# }

response_format = cfg.get("response_format")

res = client.chat.completions.create(
  model="gpt-4o",
  messages=[
    {"role": "system", "content": system_message},
    {"role": "user", "content": "Extract invoice number and total from: ..."},
  ],
  response_format=response_format,
  langfuse_prompt=prompt,  # Links this generation to the prompt version in Langfuse
)

# Response is guaranteed to match your schema
content = res.choices[0].message.content
```

### 函数调用

对于 agent 和依赖工具的应用，把函数定义存到提示词 config 中。这样你就能把可用的工具与提示词一起版本化并更新。

**最佳实践：** 在 config 中存 `tools`（带 JSON Schema 参数的函数定义）和 `tool_choice`。这样函数签名会保持版本化，你无需部署代码改动就能新增、修改或删除工具。

```python
from langfuse import get_client
from langfuse.openai import OpenAI

langfuse = get_client()
client = OpenAI()

# Fetch prompt with config containing tools
prompt = langfuse.get_prompt("weather-agent")
system_message = prompt.compile()

# Extract parameters from config
cfg = prompt.config

# Example config:
# {
#   "tools": [
#     {
#       "type": "function",
#       "function": {
#         "name": "get_current_weather",
#         "description": "Get the current weather in a given location",
#         "parameters": {
#           "type": "object",
#           "properties": {
#             "location": { "type": "string", "description": "City and country" },
#             "unit": { "type": "string", "enum": ["celsius", "fahrenheit"] }
#           },
#           "required": ["location"],
#           "additionalProperties": false
#         }
#       }
#     }
#   ],
#   "tool_choice": { "type": "auto" }
# }

tools = cfg.get("tools", [])
tool_choice = cfg.get("tool_choice")

res = client.chat.completions.create(
  model="gpt-4o",
  messages=[
    {"role": "system", "content": system_message},
    {"role": "user", "content": "What's the weather in Berlin?"},
  ],
  tools=tools,
  tool_choice=tool_choice,
  langfuse_prompt=prompt,  # Links this generation to the prompt version in Langfuse
)
```

完整的端到端示例参见 [OpenAI Functions cookbook](https://langfuse.com/guides/cookbook/prompt_management_openai_functions) 和 [结构化输出文档](https://langfuse.com/integrations/model-providers/openai-py#structured-output)。
