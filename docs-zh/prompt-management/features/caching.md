---
title: 缓存
sidebarTitle: 缓存
description: Langfuse 提示词在各 SDK 中做客户端缓存，因此首次使用之后没有延迟影响。
---

# 客户端 SDK 中的提示词缓存

Langfuse 提示词在各 SDK 中做客户端缓存，因此**首次使用之后没有延迟影响**，也没有可用性风险。你还可以在启动时预取提示词来填充缓存，或提供回退提示词。

**缓存命中**

当 SDK 缓存中存有新鲜的提示词时，它会**立即**返回，不发起任何网络请求。

```mermaid
sequenceDiagram
    participant App as Application
    participant SDK as Langfuse SDK
    participant Cache as SDK Cache

    App->>SDK: getPrompt("my-prompt")
    SDK->>Cache: Check cache
    Cache-->>SDK: ✅ Fresh prompt found
    SDK-->>App: Return cached prompt
```

**后台重新校验**

当缓存 TTL 已过期时，过期提示词会**立即**返回，同时在**后台重新校验**。

```mermaid
sequenceDiagram
    participant App as Application
    participant SDK as Langfuse SDK
    participant Cache as SDK Cache
    participant API as Langfuse API
    participant Redis as Redis Cache

    App->>SDK: getPrompt("my-prompt")
    SDK->>Cache: Check cache
    Cache-->>SDK: ⚠️ Stale prompt found
    SDK-->>App: Return stale prompt (instant)

    par Background refresh
        SDK->>API: GET /api/public/prompts/:name
        API->>Redis: Check Redis cache
        Redis-->>API: ✅ Prompt found
        API-->>SDK: Return prompt
        SDK->>Cache: Update cache
    end
```

这保证了**高可用**：用户永远不必等待网络请求，同时缓存保持新鲜。

**缓存未命中**

当不存在任何缓存的提示词时（例如应用首次启动），SDK 会从 API 获取提示词。API 会把提示词缓存在 Redis 缓存中，以保证低延迟。

```mermaid
sequenceDiagram
    participant App as Application
    participant SDK as Langfuse SDK
    participant Cache as SDK Cache
    participant API as Langfuse API
    participant Redis as Redis Cache
    participant DB as PostgreSQL

    App->>SDK: getPrompt("my-prompt")
    SDK->>Cache: Check cache
    Cache-->>SDK: ❌ No prompt found
    SDK->>API: GET /api/public/prompts/:name
    API->>Redis: Check Redis cache

    alt Redis Cache Hit
        Redis-->>API: ✅ Prompt found
        API-->>SDK: Return prompt
    else Redis Cache Miss
        API->>DB: Query prompt
        DB-->>API: Return prompt data
        API->>Redis: Store in cache
        API-->>SDK: Return prompt
    end

    SDK->>Cache: Store in cache
    SDK-->>App: Return prompt
```

多层回退保证了**韧性**：即使 Redis 不可用，数据库也能作为后备。

**可选：预取**

在应用启动时预取提示词，可以确保缓存中已有内容，不必等到运行时请求。

这一步是可选的，而且通常并不必要。服务启动后首次使用时所经历的少量延迟通常可以接受。具体如何设置见下方示例。

```mermaid
sequenceDiagram
    participant App as Application
    participant SDK as Langfuse SDK
    participant Cache as SDK Cache
    participant API as Langfuse API
    participant Redis as Redis Cache

    App->>SDK: Prefetch prompts
    SDK->>API: GET /api/public/prompts/:name
    API->>Redis: Check/populate cache
    Redis-->>API: Cached prompt
    API-->>SDK: Return prompt
    SDK->>Cache: Populate cache
    Note over Cache: Cache now warm for runtime
```

**可选：回退**

当本地缓存为空、且 Langfuse API 不可用时，可以使用回退提示词来保证 100% 可用性。

这很少有必要，因为提示词 API 的可用性很高，我们也会密切监控它的性能（[状态页](https://status.langfuse.com)）。在短暂的服务中断期间，SDK 层的提示词缓存通常能保证应用不受影响。

```mermaid
sequenceDiagram
    participant App as Application
    participant SDK as Langfuse SDK
    participant Cache as SDK Cache
    participant API as Langfuse API

    App->>SDK: getPrompt("my-prompt", fallback="fallback prompt")
    SDK->>Cache: Check cache
    Cache-->>SDK: ❌ No prompt found
    SDK->>API: GET /api/public/prompts/:name
    API-->>SDK: ❌ Network error / API unavailable

    Note over SDK: Use fallback prompt
    SDK-->>App: Return fallback prompt
    Note over App: Application continues with fallback
```

## 可选：自定义缓存时长（TTL）

如果你希望减少 Langfuse Client 的网络开销，可以调整缓存时长。默认的缓存 TTL（Time To Live，存活时间）是 60 秒。TTL 过期后，各 SDK 会在后台重新获取提示词并更新缓存。重新获取是异步进行的，不会阻塞应用。

**Python SDK**

```python
# Get current `production` prompt version and cache for 5 minutes
prompt = langfuse.get_prompt("movie-critic", cache_ttl_seconds=300)
```

**JS/TS SDK**

```ts
import { LangfuseClient } from "@langfuse/client";

const langfuse = new LangfuseClient();

// Get current `production` version and cache prompt for 5 minutes
const prompt = await langfuse.prompt.get("movie-critic", {
  cacheTtlSeconds: 300,
});
```

## 可选：禁用缓存

把 `cacheTtlSeconds` 设为 `0` 即可禁用缓存。这样每次调用都会从 Langfuse API 获取提示词。这适用于非生产环境的用例，你希望提示词始终与 Langfuse 中的最新版本保持一致。

**Python SDK**

```python
prompt = langfuse.get_prompt("movie-critic", cache_ttl_seconds=0)

# Common in non-production environments, no cache + latest version
prompt = langfuse.get_prompt("movie-critic", cache_ttl_seconds=0, label="latest")
```

**JS/TS SDK**

```ts
const prompt = await langfuse.prompt.get("movie-critic", {
  cacheTtlSeconds: 0,
});

// Common in non-production environments, no cache + latest version
const prompt = await langfuse.prompt.get("movie-critic", {
  cacheTtlSeconds: 0,
  label: "latest",
});
```

## 可选：保证提示词的可用性

虽然通常没有必要，但你可以在应用启动时预取提示词并提供回退提示词，从而确保提示词 100% 可用。更多信息请参阅这份[指南](https://langfuse.com/docs/prompt-management/features/guaranteed-availability)。

## 初始获取的性能测量

我们在完全禁用缓存的情况下测量了下面这段代码的执行时间。你也可以自己运行[这个 notebook](https://langfuse.com/resources/engineering/prompt-management-performance-benchmark)来验证结果。

```python
prompt = langfuse.get_prompt("perf-test", cache_ttl_seconds=0)
prompt.compile(input="test")
```

以下是使用 Langfuse Cloud 顺序执行 1000 次的结果（包含网络延迟）：

  ![性能图表](https://langfuse.com/images/docs/prompt-performance-chart.png)

```
count    1000.000000
mean        0.039335 sec
std         0.014172 sec
min         0.032702 sec
25%         0.035387 sec
50%         0.037030 sec
75%         0.041111 sec
99%         0.068914 sec
max         0.409609 sec
```
