---
title: Langfuse MCP server
sidebarTitle: MCP Server
description: Langfuse MCP server 让 AI agent 以读写权限访问 Langfuse 项目中的评估器、评分、数据集、实验、提示词、追踪与指标。
---

# Langfuse MCP server

Langfuse [MCP](https://modelcontextprotocol.io) server 让 AI agent 在 Langfuse 项目中配置并运行评估、管理提示词、读取追踪。它覆盖评估器与评估规则、评分、数据集与实验、标注队列、提示词、观测与指标，其中近一半的工具用于评估。

如果你有反馈或新工具的想法，请[在 GitHub 上分享](https://github.com/orgs/langfuse/discussions/10605)。

如果你的 agent 能安装 CLI 工具并运行 bash 命令，我们建议配合 [Langfuse Agent Skill](https://langfuse.com/docs/api-and-data-platform/features/agent-skill) 与 [Langfuse CLI](https://langfuse.com/docs/api-and-data-platform/features/cli) 使用。该 MCP server 还为支持 MCP skills 的客户端[内置了 Langfuse skills](#内置-skills)。

本文介绍的是 Langfuse MCP server，它需要项目的 API 密钥。[Langfuse docs MCP server](https://langfuse.com/docs/docs-mcp) 是另一个用于搜索文档的公开 server。

## MCP Reference

[MCP Reference](https://mcp.reference.langfuse.com) 是当前 Langfuse MCP server、配置片段、工具、输入 schema 与生成的请求示例的权威来源。

**读写工具默认都可用。** 如果你只想使用只读工具，请为 MCP 客户端配置白名单，限制对写操作的访问。完整工具列表见 [MCP Reference](https://mcp.reference.langfuse.com)。

## 设置

Langfuse MCP server 采用无状态架构，每个 API 密钥只作用于特定项目。使用以下配置连接 MCP server：

**Cloud EU**

- 端点：`https://cloud.langfuse.com/api/public/mcp`
- 传输方式：`streamableHttp`
- 认证：通过 authorization header 使用 Basic Auth

**Cloud US**

- 端点：`https://us.cloud.langfuse.com/api/public/mcp`
- 传输方式：`streamableHttp`
- 认证：通过 authorization header 使用 Basic Auth

**Cloud Japan**

- 端点：`https://jp.cloud.langfuse.com/api/public/mcp`
- 传输方式：`streamableHttp`
- 认证：通过 authorization header 使用 Basic Auth

**HIPAA US**

- 端点：`https://hipaa.cloud.langfuse.com/api/public/mcp`
- 传输方式：`streamableHttp`
- 认证：通过 authorization header 使用 Basic Auth

**自托管**

- 端点：`https://your-domain.com/api/public/mcp`
- 传输方式：`streamableHttp`
- 认证：通过 authorization header 使用 Basic Auth
- 对于反向代理部署，以及 [Halo](https://langfuse.com/self-hosting/configuration/halo#langfuse-mcp) 的 worker 通过内部 Docker 或 Kubernetes 主机名调用 MCP 时，确保保留公开的 `Host` header，或把 `LANGFUSE_MCP_ALLOWED_HOSTS` 设为以逗号分隔的列表，列出 MCP 端点额外接受的精确主机名或 origin。否则会得到 `403` 错误。

<Steps>

### 获取认证请求头

1. 进入项目设置，创建或复制一个**项目级 API 密钥**：
   - 公钥：`pk-lf-...`
   - 私钥：`sk-lf-...`
2. 把凭证编码为 base64 格式：
   ```bash filename="your-base64-token"
   echo -n "pk-lf-your-public-key:sk-lf-your-secret-key" | base64
   ```

### 客户端配置

**Claude Code**

1. 用一条命令注册 Langfuse MCP server，把 `{your-base64-token}` 替换为你的编码后凭证：

   ```bash filename="terminal" /{your-base64-token}/
   # Langfuse Cloud (EU)
   claude mcp add --transport http langfuse https://cloud.langfuse.com/api/public/mcp \
       --header "Authorization: Basic {your-base64-token}"

   # Langfuse Cloud (US)
   claude mcp add --transport http langfuse https://us.cloud.langfuse.com/api/public/mcp \
       --header "Authorization: Basic {your-base64-token}"

   # Langfuse Cloud (Japan)
   claude mcp add --transport http langfuse https://jp.cloud.langfuse.com/api/public/mcp \
       --header "Authorization: Basic {your-base64-token}"

   # Langfuse Cloud (HIPAA)
   claude mcp add --transport http langfuse https://hipaa.cloud.langfuse.com/api/public/mcp \
       --header "Authorization: Basic {your-base64-token}"

   # Self-Hosted (HTTPS required)
   claude mcp add --transport http langfuse https://your-domain.com/api/public/mcp \
       --header "Authorization: Basic {your-base64-token}"

   # Local Development
   claude mcp add --transport http langfuse http://localhost:3000/api/public/mcp \
       --header "Authorization: Basic {your-base64-token}"
   ```

2. 通过让 Claude Code `list all prompts in the project` 来验证连接。Claude Code 应使用 `listPrompts` 工具返回提示词列表。

**Codex**

1. 把 Langfuse MCP server 添加到 `~/.codex/config.toml`，将 `{your-base64-token}` 替换为你的编码后凭证：

**Cloud EU**

```toml filename="~/.codex/config.toml" /{your-base64-token}/
[mcp_servers.langfuse]
url = "https://cloud.langfuse.com/api/public/mcp"
http_headers = { "Authorization" = "Basic {your-base64-token}" }
```

**Cloud US**

```toml filename="~/.codex/config.toml" /{your-base64-token}/
[mcp_servers.langfuse]
url = "https://us.cloud.langfuse.com/api/public/mcp"
http_headers = { "Authorization" = "Basic {your-base64-token}" }
```

**Cloud Japan**

```toml filename="~/.codex/config.toml" /{your-base64-token}/
[mcp_servers.langfuse]
url = "https://jp.cloud.langfuse.com/api/public/mcp"
http_headers = { "Authorization" = "Basic {your-base64-token}" }
```

**HIPAA US**

```toml filename="~/.codex/config.toml" /{your-base64-token}/
[mcp_servers.langfuse]
url = "https://hipaa.cloud.langfuse.com/api/public/mcp"
http_headers = { "Authorization" = "Basic {your-base64-token}" }
```

**自托管**

```toml filename="~/.codex/config.toml" /{your-base64-token}/
[mcp_servers.langfuse]
url = "https://your-domain.com/api/public/mcp"
http_headers = { "Authorization" = "Basic {your-base64-token}" }
```

2. 重启 Codex 并运行 `codex mcp list`，确认 server 已注册。
3. 通过让 Codex `list all prompts in the project` 来验证连接。Codex 应使用 `listPrompts` 工具返回提示词列表。

**Cursor**

1. 打开 Cursor 设置（`Cmd/Ctrl + Shift + J`）
2. 进入 **Tools & Integrations** 标签页
3. 点击 **"Add Custom MCP"**
4. 添加你的 Langfuse MCP server 配置，把 `{your-base64-token}` 替换为你的编码后凭证：

**Cloud EU**

```json filename="mcp.json" /{your-base64-token}/
{
  "mcp": {
    "servers": {
      "langfuse": {
        "url": "https://cloud.langfuse.com/api/public/mcp",
        "headers": {
          "Authorization": "Basic {your-base64-token}"
        }
      }
    }
  }
}
```

**Cloud US**

```json filename="mcp.json" /{your-base64-token}/
{
  "mcp": {
    "servers": {
      "langfuse": {
        "url": "https://us.cloud.langfuse.com/api/public/mcp",
        "headers": {
          "Authorization": "Basic {your-base64-token}"
        }
      }
    }
  }
}
```

**Cloud Japan**

```json filename="mcp.json" /{your-base64-token}/
{
  "mcp": {
    "servers": {
      "langfuse": {
        "url": "https://jp.cloud.langfuse.com/api/public/mcp",
        "headers": {
          "Authorization": "Basic {your-base64-token}"
        }
      }
    }
  }
}
```

**HIPAA US**

```json filename="mcp.json" /{your-base64-token}/
{
  "mcp": {
    "servers": {
      "langfuse": {
        "url": "https://hipaa.cloud.langfuse.com/api/public/mcp",
        "headers": {
          "Authorization": "Basic {your-base64-token}"
        }
      }
    }
  }
}
```

**自托管**

```json filename="mcp.json" /{your-base64-token}/
{
  "mcp": {
    "servers": {
      "langfuse": {
        "url": "https://your-domain.com/api/public/mcp",
        "headers": {
          "Authorization": "Basic {your-base64-token}"
        }
      }
    }
  }
}
```

5. 保存文件并重启 Cursor
6. server 应出现在 MCP 设置中，绿色圆点表示它已激活

**Pi Agent**

[Pi](https://pi.dev) 不内置 MCP 支持。请使用社区维护的 [`pi-mcp-adapter`](https://github.com/nicobailon/pi-mcp-adapter) 扩展，它通过一个代理工具向 Pi 暴露 MCP server。

1. 安装扩展并重启 Pi：

   ```bash
   pi install npm:pi-mcp-adapter
   ```

2. 把 Langfuse MCP server 添加到 `~/.pi/agent/mcp.json`，将 `{your-base64-token}` 替换为你的编码后凭证：

**Cloud EU**

```json filename="~/.pi/agent/mcp.json" /{your-base64-token}/
{
  "mcpServers": {
    "langfuse": {
      "url": "https://cloud.langfuse.com/api/public/mcp",
      "headers": {
        "Authorization": "Basic {your-base64-token}"
      }
    }
  }
}
```

**Cloud US**

```json filename="~/.pi/agent/mcp.json" /{your-base64-token}/
{
  "mcpServers": {
    "langfuse": {
      "url": "https://us.cloud.langfuse.com/api/public/mcp",
      "headers": {
        "Authorization": "Basic {your-base64-token}"
      }
    }
  }
}
```

**Cloud Japan**

```json filename="~/.pi/agent/mcp.json" /{your-base64-token}/
{
  "mcpServers": {
    "langfuse": {
      "url": "https://jp.cloud.langfuse.com/api/public/mcp",
      "headers": {
        "Authorization": "Basic {your-base64-token}"
      }
    }
  }
}
```

**HIPAA US**

```json filename="~/.pi/agent/mcp.json" /{your-base64-token}/
{
  "mcpServers": {
    "langfuse": {
      "url": "https://hipaa.cloud.langfuse.com/api/public/mcp",
      "headers": {
        "Authorization": "Basic {your-base64-token}"
      }
    }
  }
}
```

**自托管**

```json filename="~/.pi/agent/mcp.json" /{your-base64-token}/
{
  "mcpServers": {
    "langfuse": {
      "url": "https://your-domain.com/api/public/mcp",
      "headers": {
        "Authorization": "Basic {your-base64-token}"
      }
    }
  }
}
```

3. 重启 Pi，并通过让 Pi `list all prompts in the project` 来验证连接。Pi 应经由 MCP 代理使用 `listPrompts` 工具返回提示词列表。

**其他 MCP 客户端**

- 传输方式：`streamableHttp`
- 认证：通过 authorization header 使用 Basic Auth
  - `Authorization: Basic {your-base64-token}`

</Steps>

## 内置 skills

MCP server 内置了官方 [Langfuse Agent Skill](https://langfuse.com/docs/api-and-data-platform/features/agent-skill)（`langfuse`）与迁移 skill（`migrate-to-langfuse`），通过 [MCP Skills 扩展](https://modelcontextprotocol.io/extensions/skills/overview)（`io.modelcontextprotocol/skills`）提供。支持 MCP skills 的客户端（例如 Claude Code 2.1.331 或更高版本）在连接后会自动发现并加载它们，自托管部署会提供与其 Langfuse 版本匹配的 skills。如果你的客户端不支持 MCP skills，请改为[从 GitHub 安装 skill](https://langfuse.com/docs/api-and-data-platform/features/agent-skill#install)。

## 过滤逻辑根观测

观测工具区分逻辑根（logical root）与物理父子关系：

- `listObservations` 接受可选的布尔过滤器 `isRootObservation`。设为 `true` 时，匹配没有物理父级的观测，或匹配 SDK 明确标记为应用根的观测。
- 物理父级过滤仍然独立。应用根观测即使有物理父级，也能匹配 `isRootObservation: true`。
- `isRootObservation` 包含在 `listObservations` 返回的默认观测字段中。
- `getObservationFilterValues` 支持把 `isRootObservation` 作为过滤值列，因此你可以发现逻辑根取值，并与其他观测过滤器组合使用。

完整的工具 schema 与请求示例见 [MCP Reference](https://mcp.reference.langfuse.com)。

## 反馈

我们很想了解你使用 Langfuse MCP server 的体验。请在 [GitHub Discussion](https://github.com/orgs/langfuse/discussions/10605) 中分享你的反馈、想法和使用场景。

`submitFeedback` 工具也可通过 [`POST /api/public/feedback`](https://api.reference.langfuse.com/#tag/feedback/POST/api/public/feedback) 使用。

## 相关文档

- [MCP Reference](https://mcp.reference.langfuse.com) - MCP server、配置片段、工具、schema 与请求的参考
- [Agentic Prompt Management](https://langfuse.com/docs/prompt-management/features/agentic-access) - 使用 agent 获取、创建、迁移和更新提示词
- [Prompt Management Overview](https://langfuse.com/docs/prompt-management/overview) - 了解 Langfuse 提示词管理
- [Public API](https://langfuse.com/docs/api-and-data-platform/features/public-api) - 用于程序化访问的 REST API
- [Langfuse Agent Skill](https://langfuse.com/docs/api-and-data-platform/features/agent-skill) - 在你的编码 agent 中使用 Langfuse 功能
- [Langfuse for Agents](https://langfuse.com/agents) - 面向编码 agent 的 skill、CLI 与 MCP server 概述
