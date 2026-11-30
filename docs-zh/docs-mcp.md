---
title: Langfuse 文档 MCP server
description: "Langfuse 文档 MCP server 把 Langfuse 文档提供给 AI agent 与编码助手。本文介绍如何连接它，以及它提供哪些工具。"
---

# Langfuse 文档 MCP server

Langfuse 文档 MCP server 把 Langfuse 文档提供给 AI agent。

核心用例：用 Cursor（或其他 AI 编码 agent）把 Langfuse 追踪自动集成到你的代码库中，详细步骤与示例提示词见[快速开始](https://langfuse.com/docs/get-started)。

本文介绍的是 Langfuse 文档 MCP server，无需登录。[Langfuse MCP server](https://langfuse.com/docs/api-and-data-platform/features/mcp-server) 则是另一个 server，服务于你项目中的评估、提示词与追踪。

## 与 Agent Skill 搭配使用

如果 agent 在 MCP server 之外还安装了 [Langfuse Agent Skill](https://langfuse.com/docs/api-and-data-platform/features/agent-skill)，效果会更好。

它可以从 [GitHub](https://github.com/langfuse/skills) 安装，可以通过 [Langfuse MCP server](https://langfuse.com/docs/api-and-data-platform/features/mcp-server#bundled-skills) 获取打包版本，也可以按 [Agent Skill 安装说明](https://langfuse.com/docs/api-and-data-platform/features/agent-skill#install) 操作。

## 安装

**Claude Code**

通过 CLI 把 Langfuse 文档 MCP 添加到 Claude Code：

```bash
claude mcp add \
  --transport http \
  langfuse-docs \
  https://langfuse.com/api/mcp \
  --scope user
```

<details>
<summary>手动配置</summary>

或者，把以下内容添加到你的设置文件：

- **用户作用域**：`~/.claude/settings.json`
- **项目作用域**：`your-repo/.claude/settings.json`
- **本地作用域**：`your-repo/.claude/settings.local.json`

```json
{
  "mcpServers": {
    "langfuse-docs": {
      "transportType": "http",
      "url": "https://langfuse.com/api/mcp",
      "verifySsl": true
    }
  }
}
```

**单行 JSON 导入**

```bash
claude mcp add-json langfuse-docs \
  '{"type":"http","url":"https://langfuse.com/api/mcp"}'
```

添加完成后，启动 Claude Code 会话（`claude`），输入 `/mcp` 确认连接。

</details>

**Codex**

通过 CLI 把 Langfuse 文档 MCP 添加到 Codex：

```bash
codex mcp add langfuse-docs --url https://langfuse.com/api/mcp
```

<details>
<summary>手动配置</summary>

或者，把以下内容添加到 `~/.codex/config.toml`：

```toml
[mcp_servers.langfuse-docs]
url = "https://langfuse.com/api/mcp"
```

启动一个新的 Codex 会话，然后运行 `codex mcp list` 确认 server 已注册。

</details>

**Cursor**

通过一键安装把 Langfuse 文档 MCP 添加到 Cursor：

[在 Cursor 中安装 MCP Server](https://cursor.com/en/install-mcp?name=langfuse-docs&config=eyJ1cmwiOiJodHRwczovL2xhbmdmdXNlLmNvbS9hcGkvbWNwIn0%3D)

<details>
<summary>手动配置</summary>

把以下内容添加到你的 `mcp.json`：

```json
{
  "mcpServers": {
    "langfuse-docs": {
      "url": "https://langfuse.com/api/mcp"
    }
  }
}
```

</details>

**Windsurf**

按以下步骤把 Langfuse 文档 MCP 添加到 Windsurf：

1. 打开命令面板（⌘+Shift+P）
2. 打开「MCP Configuration Panel」
3. 选择 `Add custom server`
4. 添加以下配置：

   ```json
   {
     "mcpServers": {
       "langfuse-docs": {
         "command": "npx",
         "args": ["mcp-remote", "https://langfuse.com/api/mcp"]
       }
     }
   }
   ```

**Copilot（VSCode 中）**

通过一键安装把 Langfuse 文档 MCP 添加到 VSCode 中的 Copilot：

[在 VS Code 中安装 MCP Server](vscode:mcp/install?%7B%22name%22%3A%22langfuse-docs%22%2C%22url%22%3A%22https%3A%2F%2Flangfuse.com%2Fapi%2Fmcp%22%7D)

<details>
<summary>手动配置</summary>

按以下步骤把 Langfuse 文档 MCP 添加到 VSCode 中的 Copilot：

1. 打开命令面板（⌘+Shift+P）
2. 打开「MCP: Add Server...」
3. 选择 `HTTP`
4. 粘贴 `https://langfuse.com/api/mcp`
5. 选择名称（例如 `langfuse-docs`），并决定保存到用户设置还是工作区设置
6. 一切就绪！MCP server 现在可以在 Agent 模式下使用

</details>

**其他 MCP 客户端**

Langfuse 使用 `streamableHttp` 协议与 MCP server 通信，大多数客户端都支持该协议。

```json
{
  "mcpServers": {
    "langfuse-docs": {
      "url": "https://langfuse.com/api/mcp"
    }
  }
}
```

如果你的客户端不支持 `streamableHttp`（例如 Windsurf），可以用 `mcp-remote` 命令作为本地代理。

```json
{
  "mcpServers": {
    "langfuse-docs": {
      "command": "npx",
      "args": ["mcp-remote", "https://langfuse.com/api/mcp"]
    }
  }
}
```

## 关于

- 端点：`https://langfuse.com/api/mcp`
- 传输协议：`streamableHttp`
- 身份验证：无

[MCP Reference](https://mcp.reference.langfuse.com) 是查询当前文档 MCP 工具、输入 schema 与生成的请求示例的权威来源。

## 参考

- MCP server 的实现：[route.ts](https://github.com/langfuse/langfuse-docs/blob/main/app/api/mcp/route.ts)
- [MCP Reference](https://mcp.reference.langfuse.com)：MCP server、配置片段、工具、schema 与请求的参考
- [Langfuse Agent Skill](https://langfuse.com/docs/api-and-data-platform/features/agent-skill)：教编码 agent 如何使用文档 MCP server 的操作手册
- 由 MCP server 驱动的 [Agentic Onboarding](https://langfuse.com/docs/get-started)
- [Ask AI](https://langfuse.com/docs/ask-ai)：基于 Langfuse 文档的 RAG 对话，为你的问题提供答案
- [langfuse.com/llms.txt](https://langfuse.com/llms.txt)：包含页面标题与详细子文件链接的简明概述（[llms-docs.txt](https://langfuse.com/llms-docs.txt)、[llms-integrations.txt](https://langfuse.com/llms-integrations.txt)、[llms-self-hosting.txt](https://langfuse.com/llms-self-hosting.txt)）

## REST 端点

底层的文档搜索（`searchLangfuseDocs` 工具）也可以独立作为 REST API 使用，地址为 `https://langfuse.com/api/search-docs`。

```bash
curl "https://langfuse.com/api/search-docs?query=Langfuse+Docs+MCP+Server"
```

需要在 MCP 之外做轻量语义搜索时，直接使用这个端点。

## 提交反馈

当你没有连接到 Langfuse 项目时，用 `submitFeedback` 发送经用户批准的反馈。如果有可用的项目，优先使用需要身份验证的[提交反馈](https://langfuse.com/docs/api-and-data-platform/features/mcp-server#feedback)方式。

## WebMCP

langfuse.com 还把只读的文档工具（`searchLangfuseDocs`、`getLangfuseDocsPage`、`getLangfuseOverview`）注册到 [WebMCP](https://github.com/webmachinelearning/webmcp)。浏览器中的 agent 可以在站点的任意页面调用这些工具，无需连接到 MCP 端点。[`submitFeedback`](#提交反馈) 没有注册到 WebMCP。

WebMCP 是一项早期的 Web 标准。只有实现了它的浏览器与 agent 才能看到这些工具；参见[实现状态](https://github.com/webmachinelearning/webmcp/blob/main/implementation-status.md)。
