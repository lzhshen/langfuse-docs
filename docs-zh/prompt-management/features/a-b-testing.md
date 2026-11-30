---
title: A/B 测试
sidebarTitle: A/B 测试
description: 使用 Langfuse 的开源提示词管理，通过 A/B 测试系统地检验并改进你的 LLM 提示词。
---

# LLM 提示词的 A/B 测试

[Langfuse 提示词管理](https://langfuse.com/docs/prompts/get-started)支持 A/B 测试：你为提示词的不同版本分别打上标签（例如 `prod-a` 和 `prod-b`），应用在这些版本之间随机切换，而 Langfuse 会按版本追踪响应延迟、成本、token 用量和评估指标等性能指标。

**何时使用 A/B 测试？**

A/B 测试让你看到不同提示词版本在真实场景中的表现，补充你在数据集上测试得到的结论。它最适合以下情况：

- 你的应用有可靠的衡量成功的方式，会处理多种多样的用户输入，并且能承受一定的性能波动。这通常适用于出错影响不大的消费级应用。
- 你已经用测试数据充分测试过，希望在向全部用户推出之前，先在一小批用户身上验证改动（也叫金丝雀发布）。

## 实现

<Steps>

### 为提示词版本打标签

为提示词版本打标签（例如 `prod-a` 和 `prod-b`），以区分用于测试的不同变体。

### 获取提示词并运行 A/B 测试

**Python SDK**

```python
from langfuse import get_client
import random
from langfuse.openai import openai

# Requires environment variables for initialization
from langfuse import get_client
langfuse = get_client()

# Fetch prompt versions
prompt_a = langfuse.get_prompt("my-prompt-name", label="prod-a")
prompt_b = langfuse.get_prompt("my-prompt-name", label="prod-b")

# Randomly select version
selected_prompt = random.choice([prompt_a, prompt_b])

# Use in LLM call
response = openai.chat.completions.create(
    model="gpt-3.5-turbo",
    messages=[{"role": "user", "content": selected_prompt.compile(variable="value")}],
    # Link prompt to generation for analytics
    langfuse_prompt=selected_prompt
)
result_text = response.choices[0].message.content
```

**JS/TS SDK**

```js
import { LangfuseClient } from "@langfuse/client";
import { observeOpenAI } from "@langfuse/openai";

import OpenAI from "openai";

// Requires environment variables for initialization
const langfuse = new LangfuseClient();

// Create and wrap OpenAI client
const openai = observeOpenAI(new OpenAI());

// Fetch prompt versions
const promptA = await langfuse.prompt.get("my-prompt-name", {
  label: "prod-a",
});
const promptB = await langfuse.prompt.get("my-prompt-name", {
  label: "prod-b",
});

// Randomly select version
const selectedPrompt = Math.random() < 0.5 ? promptA : promptB;

// Use in LLM call
const completion = await openai.chat.completions.create({
  model: "gpt-3.5-turbo",
  messages: [
    {
      role: "user",
      content: selectedPrompt.compile({ variable: "value" }),
    },
  ],
  // Link prompt to generation for analytics
  langfusePrompt: selectedPrompt,
});
const resultText = completion.choices[0].message.content;
```

获取和使用提示词的更多示例，参见[提示词管理文档](https://langfuse.com/docs/prompts/get-started)。

### 分析结果

在 Langfuse UI 中按提示词版本对比指标：

_[视频：按指标对比提示词版本](https://static.langfuse.com/docs-videos/prompt-metrics.mp4)：Prompts > qa-answer-with-context-chat > “Metrics” 标签页：每个版本一行，包含中位延迟、输入与输出 token、成本、generation 数量，以及 accuracy、helpfulness 等评分列。切回 “Versions” 标签页即可返回。_

**可用于对比的关键指标：**

- 响应延迟与 token 用量
- 每次请求的成本
- 质量评估评分
- 你自定义的指标

</Steps>

## 相关资源

- 要在数据集上衡量整个应用的行为（而不只是提示词选择），请使用[实验](https://langfuse.com/docs/evaluation/core-concepts#experiments)。
