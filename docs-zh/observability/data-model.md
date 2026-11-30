---
title: 概念
seoTitle: 可观测性数据模型
description: Langfuse（开源）帮助你追踪与分析 LLM 应用。了解追踪与观测在 Langfuse 中的结构。
---

# 核心概念

本页深入介绍 Langfuse 如何结构化和捕获你的数据这一底层概念。理解这些概念，能让你更轻松地调试与使用追踪。

准备好开始了吗？查看[快速开始指南](https://langfuse.com/docs/observability/get-started)来摄取你的第一条追踪。

## 观测、追踪与会话

Langfuse 将应用的数据组织为三个核心概念：观测、追踪与会话。

### 观测与追踪

`Observations` 是你应用中的一个个独立步骤：LLM 调用、工具调用、检索步骤等。它们可以嵌套，以反映应用的结构，并且 Langfuse 支持多种 LLM 专用的[观测类型](https://langfuse.com/docs/observability/features/observation-types)，例如 _generations_ 和 _events_。（Langfuse 把 span 称作观测；`span` 本身也是一种特定的观测类型。）

`trace` 代表单次请求或操作，例如一次聊天机器人交互，从用户提问到最终回复。它是共享同一 `trace_id` 的全部观测的逻辑分组。

追踪级属性，例如 `user_id`、`session_id`、`tags` 和 `metadata`，存在于该追踪内的每一个观测上；SDK 会自动传播它们。从概念上说，Langfuse 只存储一张观测表，每行保存观测级数据，外加一份追踪级属性的副本。这让查询与聚合保持快速：

日常在观测表中工作时（筛选组合、保存的视图、根观测的默认行为），参见[使用观测表](https://langfuse.com/faq/all/explore-observations-in-v4)。

### 会话

追踪还可以选择性地分组为[会话](https://langfuse.com/docs/observability/features/sessions)。
会话用于把属于同一次用户交互的追踪归为一组。
一个常见例子是聊天界面中的一个话题串。

会话可选择性地聚合追踪

```mermaid
classDiagram
    Session "1" o-- "n" Trace
```

Langfuse UI 中的示例会话

![会话视图](https://langfuse.com/images/docs/session.png)

对于有多轮对话或工作流的应用，建议使用会话。请参考[会话](https://langfuse.com/docs/observability/features/sessions)文档，为你的追踪添加会话。

## 添加属性

当你把数据结构化为追踪与观测之后，就可以用额外的属性来丰富它们。这些属性充当标签，帮助你针对具体场景筛选、切分和分析追踪。

你可以添加以下几类属性：

| 属性                                                                                            | 描述                                                                      |
| ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| [Environments](https://langfuse.com/docs/observability/features/environments)                   | 区分来自不同部署环境的数据，例如 `production`、`staging` 或 `development` |
| [Tags](https://langfuse.com/docs/observability/features/tags)                                   | 灵活的标签，按功能、API 端点或工作流对追踪分类                            |
| [User](https://langfuse.com/docs/observability/features/users)                                  | 追踪每条追踪由哪个终端用户触发                                            |
| [Metadata](https://langfuse.com/docs/observability/features/metadata)                           | 存放自定义信息的灵活键值存储                                              |
| [Releases & Versions](https://langfuse.com/docs/observability/features/releases-and-versioning) | 追踪应用版本与组件变更                                                    |

## Langfuse 如何捕获数据

现在你已了解数据模型，接下来看看 Langfuse 实际如何捕获与处理你的追踪。

### 基于 OpenTelemetry

Langfuse 构建在 [OpenTelemetry](https://opentelemetry.io/) 之上，这是一个从应用中采集遥测数据的开放标准。

这意味着你不会被锁定为只能使用 Langfuse 专用的 SDK。你还可以同时把追踪发送到多个目的地，例如用 Langfuse 做 LLM 可观测性、用 Datadog 做基础设施监控。

关于将 OpenTelemetry 与 Langfuse 集成的详细文档，参见 [OpenTelemetry 集成指南](https://langfuse.com/integrations/native/opentelemetry)。

#### 埋点

埋点是指在你应用中添加代码、记录其行为的过程。一旦开启记录，Langfuse（通过 OpenTelemetry）就能自动捕获这些事件，并把它们组织成追踪与观测。

[快速开始指南](https://langfuse.com/docs/observability/get-started)会带你走完为应用中某个函数添加埋点的流程。

### 后台处理

为避免拖慢你的应用，Langfuse 不会在追踪创建的那一刻同步发送它们。
相反，Langfuse 在本地批量缓存追踪，并在后台发送，让你的应用保持快速与响应灵敏。

```mermaid
sequenceDiagram
    autonumber
    participant User as End user
    participant App as Application
    participant SDK as Langfuse SDK
    participant Exporter as Background exporter
    participant Langfuse as Langfuse backend

    loop Incoming requests over time
        User->>App: send request
        App->>SDK: createTrace() / log events
        SDK->>Exporter: enqueue(trace/events)
        Note over App,SDK: Tracing is non-blocking<br/>App continues handling request
        App-->>User: response
    end

    loop In the background
        Note over Exporter: Runs on a timer / batch size
        Exporter->>Langfuse: send(batched traces)
        Langfuse-->>Exporter: ack
    end
```

#### 长时间运行的应用

上述方式对长时间运行的应用（如 Web 服务器或 API）效果很好，因为后台导出器持续运行，有充足时间自行发送批次。

#### 短生命周期应用

对于启动、执行、然后很快关闭的应用（短生命周期应用），存在应用终止时队列中仍有未发送追踪的风险。

为避免数据丢失，短生命周期应用**必须在退出前显式调用 [`flush()`](https://langfuse.com/docs/observability/features/queuing-batching#manual-flushing)**。这会强制导出器立即发送所有已缓存的追踪，因此进程终止时不会丢失任何数据。

```mermaid
sequenceDiagram
    autonumber
    participant User as End user
    participant App as Application
    participant SDK as Langfuse SDK
    participant Exporter as Background exporter
    participant Langfuse as Langfuse backend

    User->>App: start script / job
    App->>SDK: createTrace()
    SDK->>Exporter: enqueue(trace)
    Note over Exporter: Trace buffered in memory

    alt No flush() used
        Note over Exporter: Exporter waits for next<br/>background send
        App-->>User: job finished
        App-->>App: process exits
        Note over App,Exporter: Process terminates before<br/>buffer is sent → traces lost
    else flush() used
        App->>SDK: flush() before exit
        SDK->>Exporter: flush()
        Exporter->>Langfuse: send(all buffered traces)
        Langfuse-->>Exporter: ack
        Note over Exporter: Buffer is now empty
        App-->>User: job finished
        App-->>App: process exits
    end
```
