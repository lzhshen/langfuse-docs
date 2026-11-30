---
title: 概念
sidebarTitle: 概念
seoTitle: 提示词与 Skill 管理概念
description: Langfuse 提示词与 Skill 管理的核心概念，包括运行时行为、版本、标签、结构与配置。
---

# 概念

本页讨论提示词与 skill 管理的概念和最佳实践。如果你还没看过[概述](https://langfuse.com/docs/prompt-and-skill-management/overview)页面，先读一读，了解何时使用提示词与 skill。

准备好开始了？查看指南，创建第一个[提示词](https://langfuse.com/docs/prompt-management/get-started)或 [skill](https://langfuse.com/docs/skill-management/get-started)。

## 提示词与 skill 一览

提示词与 skill 都会向 AI 应用**提供指令**，但应用使用它们的方式不同。

|                  | 提示词                              | skill                                                                                                                  |
| ---------------- | ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **使用场景**     | 你希望始终传给 agent 的一组简短指令 | 针对某个任务或工作流的指令与配套资源，并非每次 agent 运行都需要                                                        |
| **结构**         | 单个文件                            | 一个 `SKILL.md` 文件，以及可选的配套文件和文件夹，遵循开放的 [Agent Skills 格式](https://agentskills.io/specification) |
| **加载到上下文** | 整个提示词立即加载                  | 先加载 skill 元数据，之后 agent 判断需要时，通过渐进式披露加载更多文件                                                 |

## 版本与标签

理解版本与标签如何配合，是生产环境中管理提示词与 skill 的关键。二者用途不同，但互为补充。

### 版本

版本提供每次变更的不可变历史。一次更新会创建一个新版本，例如 `1`、`2` 和 `3`。

版本始终作用于整个提示词或 skill 对象。这意味着 skill 中只要有一个文件发生变化，整个 skill（它的全部文件）都会得到一个新版本。

| 对象   | 版本 1                                                               | 变更                             | 版本 2                                                                          |
| ------ | -------------------------------------------------------------------- | -------------------------------- | ------------------------------------------------------------------------------- |
| 提示词 | `prompt.txt`                                                         | 修改 `prompt.txt`                | `prompt.txt`（+4，−2）                                                          |
| Skill  | `SKILL.md`、`references/reference-1.md`、`references/reference-2.md` | 修改 `references/reference-1.md` | `SKILL.md`、`references/reference-1.md`（+18，−7）、`references/reference-2.md` |

### 标签

标签是指向特定版本的指针。你的代码通常指向标签。常见标签包括：

- `production`：默认标签，供生产应用使用
- `latest`：始终指向最新版本
- `Custom labels`：为 staging、测试、租户或 A/B 测试创建标签

进一步了解[提示词](https://langfuse.com/docs/prompt-management/features/prompt-version-control)与 [skill](https://langfuse.com/docs/skill-management/version-control)的版本控制与标签。

```mermaid
graph LR
    subgraph "Prompt or Skill"
      subgraph "Version History"
          V1["Version 1"]
          V2["Version 2"]
          V3["Version 3"]
          V4["Version 4"]
          V1 -.-> V2
          V2 -.-> V3
          V3 -.-> V4
      end

      subgraph "Labels"
        PROD["🏷️ production<br/>(default)"]
        LATEST["🏷️ latest<br/>(auto-updated)"]
        STAGING["🏷️ staging<br/>(custom)"]
      end
    end

    PROD -->|targets| V2
    LATEST -->|targets| V4
    STAGING -->|targets| V4

    CLIENT["Client Request<br/>label='production'"] -->|resolves via| PROD

    class V1,V2,V3,V4 version
    class PROD,LATEST,STAGING label
    class CLIENT client
```

### 部署工作流

下面是部署提示词或 skill 变更的典型工作流：

1. **创建并测试**：创建一个新的提示词或 skill 版本（自动获得 latest 标签）
2. **验证**：在开发环境中或使用 Playground 测试新版本
3. **部署**：把 production 标签指向新版本
4. **监控**：生产应用会在下一次获取时自动采用新版本
5. **按需回滚**：只需把 production 标签重新指回之前的版本

由于你的代码引用的是标签，这一切都无需改动代码。

### 标签（tag）

诸如 `support` 或 `billing` 这样的标签（tag）会跨版本对提示词或 skill 分组。用它们筛选提示词列表和 skill 列表。对 skill，你还可以用标签通过 CLI 安装多个 skill。标签（label）用于选定每个提示词或 skill 的版本。

## 提示词的工作方式

### 提示词对象

Langfuse 把提示词看作两部分组合：给 LLM 的指令（可以是单个字符串，也可以是消息数组），以及可选的、影响行为的[额外配置](https://langfuse.com/docs/prompt-management/features/config)。

提示词对象所有字段与方法的详细信息，参见 [SDK 参考文档](https://langfuse-js-git-main-langfuse.vercel.app/interfaces/_langfuse_core.Prompt.Chat.html)。

#### 对话提示词与文本提示词

Langfuse 支持两种提示词类型。`type` 字段决定格式，创建后不能更改。

**文本提示词**是单个字符串，适合简单场景，或你只需要一条 system 消息时。

**对话提示词**是由带有特定角色（system、user、assistant）的消息组成的数组，适合你想管理完整对话结构、加入示例对话或处理聊天历史时。

```json filename="Text prompt example"
{
  "name": "movie-critic",
  "type": "text",
  "prompt": "As a movie critic, do you like Dune 2?",
  "version": 1
}
```

```json filename="Chat prompt example"
{
  "name": "movie-critic-chat",
  "type": "chat",
  "prompt": [
    {
      "role": "system",
      "content": "You are a movie critic."
    },
    {
      "role": "user",
      "content": "Do you like Dune 2?"
    }
  ],
  "version": 1
}
```

**何时使用对话提示词：** 大多数应用从文本提示词开始。当你构建更复杂的逻辑，需要管理多条消息、基于角色的结构或聊天历史时，改用对话提示词就更有意义。这样你就能在提示词管理系统中管理完整的对话结构。

#### 提示词的动态渲染

你可以给提示词添加变量，在运行时动态填充。可用的变量有几种类型，下面逐一说明。

提示词支持三种在运行时插入动态内容的方式：

| 类型                                                                                    | 使用场景                                   |
| --------------------------------------------------------------------------------------- | ------------------------------------------ |
| [变量](https://langfuse.com/docs/prompt-management/features/variables)                  | 把动态文本插入消息                         |
| [提示词引用](https://langfuse.com/docs/prompt-management/features/composability)        | 在其他提示词中复用提示词，避免重复通用指令 |
| [消息占位符](https://langfuse.com/docs/prompt-management/features/message-placeholders) | 插入消息数组（例如聊天历史）               |

### 提示词缓存

Langfuse 提示词管理使用缓存的提示词，主要有两个原因

1. 它不会给你的应用增加延迟。
2. 它消除了可用性风险。

这意味着你在更新提示词后的最初几条追踪可能仍在使用旧版本。如果即时更新对你的场景很关键，可以关闭缓存，或配置更短的 TTL（time-to-live）。

关于缓存的工作方式和配置方法，参见[缓存文档](https://langfuse.com/docs/prompt-management/features/caching)。

## Skill 的工作方式

### Skill 结构

每个 skill 都有一个根 `SKILL.md`，并且可以包含配套文件和文件夹。

### Frontmatter 与指令

`SKILL.md` 以 `---` 行之间的 YAML frontmatter 开头，后面是 Markdown 指令：

```markdown filename="refund-policy/SKILL.md"
---
name: refund-policy
description: Review refund requests and explain eligibility. Use when a customer asks for a refund.
---

# Handle a refund request

1. Find the customer's order and purchase date.
2. Read [the eligibility rules](references/eligibility.md).
3. Explain the outcome and the next step to the customer.
```

必需的 `name` 用于在你的 Langfuse 项目中标识这个 skill。必需的 `description` 告诉 agent 这个 skill 做什么、什么时候使用。Langfuse 会保留额外的 frontmatter；`allowed-tools` 这类字段如何解释，由你的 agent 框架决定。

### 渐进式加载

agent 可以分阶段加载 skill：

1. 读取 skill 名称与描述，找到相关的 skill。
2. 读取该 skill 的 `SKILL.md` 指令。
3. 按任务需要打开参考文件或运行脚本。

### 清单与文件

API 返回一个**清单**，包含 skill 的名称、描述、版本和文件列表。每个文件都有路径和内容哈希。路径标识 skill 内的某个文件；哈希标识它的内容。你可以只获取需要的文件，并复用已经缓存的内容。参见 [API 加载](https://langfuse.com/docs/skill-management/get-started#api-fetch)。

在一次运行中保持选定的版本固定，这样指令和配套文件都来自同一个修订版本。
