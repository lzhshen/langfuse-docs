---
title: MCP 追踪
description: 用 Langfuse 对 MCP 客户端与服务端进行端到端追踪。
sidebarTitle: MCP 追踪
---

# MCP 追踪

[Model Context Protocol（MCP）](https://modelcontextprotocol.io/)让 AI agent 与外部工具和数据源交互。追踪 MCP 应用时，客户端和服务端的操作默认会各自产生独立的追踪，这在划分服务边界时很有用。

不过，你可以把追踪元数据从客户端传播到服务端，从而把这两类追踪关联起来，得到整个请求流程的统一视图。

## 独立追踪与关联追踪

**独立追踪**：MCP 客户端和服务端生成各自独立的追踪。需要明确的服务边界，或者客户端和服务端由不同团队负责时，这种做法很有用。

**关联追踪**：借助 MCP 的 `_meta` 字段把追踪上下文从客户端传播到服务端。这样只产生一条连通的追踪，展示从客户端经服务端直到外部 API 的完整请求流程。

## 传播追踪上下文

MCP 通过 `_meta` 字段约定支持上下文传播。把 OpenTelemetry 上下文（W3C Trace Context 格式）注入工具调用，就能把客户端和服务端的追踪关联起来：

1. 在客户端侧提取当前的追踪上下文
2. 把它注入 MCP 工具调用的 `_meta` 字段
3. 在服务端侧提取并恢复该上下文
4. 服务端的所有操作都继承客户端的追踪上下文

![MCP Tracing 截图](https://langfuse.com/images/docs/mcp-server-trace.png)

[Langfuse 中的示例追踪链接](https://cloud.langfuse.com/project/cloramnkj0002jz088vzn1ja4/traces/a7706e389c0f8d7f2f71d8d187bdf22c?timestamp=2025-10-15T12%3A32%3A49.362Z&observation=a4a1419ad946722c)

## 实现

完整的实现见 [langfuse-examples 仓库](https://github.com/langfuse/langfuse-examples/tree/main/applications/mcp-tracing)，其中演示了结合 OpenAI、Exa API 和 Langfuse 的端到端 MCP 追踪。
