---
title: 审计日志
description: Langfuse 中的全面审计日志会跟踪所有系统活动，详细捕获状态变更并记录操作者归属，还可以记录谁读取了追踪、观测、评分、会话和实验，满足企业安全与合规要求。
sidebarTitle: 审计日志
---

# 审计日志

**该功能在哪里可用？**

| 套餐        | 可用性 |
| ----------- | ------ |
| Hobby       | 不可用 |
| Core        | 不可用 |
| Pro         | 不可用 |
| Enterprise  | 可用   |
| Self Hosted | 企业版 |

Langfuse 的审计日志系统全面跟踪所有系统活动，详细记录谁执行了哪些操作、操作发生的时间，以及做了哪些变更。
该功能对企业安全、合规要求和事件调查至关重要。

## 什么是审计日志？

审计日志是对 Langfuse 组织和项目中所有重要活动的不可变记录。
它们记录：

- **谁**：执行操作的用户或 API 密钥
- **做了什么**：具体执行的操作（创建、更新、删除）
- **何时**：操作的精确时间戳
- **在哪里**：组织与项目上下文
- **详情**：修改前后的完整状态

这些日志为安全监控、合规报告和取证分析提供完整的审计线索。

审计日志也可以记录谁读取了你的数据。参见[读取访问](#读取访问)。

## 查看审计日志

审计日志查看器在 Enterprise Edition 中提供，它可以：

![审计日志界面](https://langfuse.com/images/changelog/2025-01-21-audit-logs.png)

### 访问控制

- 拥有 `auditLogs:read` 权限的用户可用
- 通常对项目的 OWNER 和 ADMIN 开放
- 由 Langfuse 的基于角色的访问控制系统管理

### 作用范围与导航

- **项目范围**：查看当前所选项目的审计日志
- **分页**：按从新到旧的顺序浏览审计日志

## 导出审计日志

你可以直接从 UI 导出审计日志，从而在外部分析数据，或为重要信息创建备份。

**使用方法：**

- 进入你的审计日志表格
- 点击右上角的导出按钮

## 事件类型与数据捕获

### 可审计的资源

Langfuse 会跟踪所有系统资源上的特定操作。
下表列出被记录的确切资源类型与操作。
开启[读取访问日志](#读取访问)后，访问事件会为追踪、观测、评分、会话和实验增加 `list` 与 `read`；为追踪和观测增加 `download`；为批量导出增加 `export`。

| 资源                     | 操作                                                        |
| ------------------------ | ----------------------------------------------------------- |
| **标注队列**             | create, delete, update                                      |
| **标注队列条目**         | complete, create, delete                                    |
| **API 密钥**             | create, delete, update                                      |
| **批量操作**             | create, delete                                              |
| **批量导出**             | create, download, export                                    |
| **Blob 存储集成**        | update                                                      |
| **评论**                 | create, delete                                              |
| **数据集**               | create, delete, update                                      |
| **数据集条目**           | create, delete, update                                      |
| **数据集实验**           | delete                                                      |
| **评估模板**             | create                                                      |
| **实验**                 | list, read                                                  |
| **任务**                 | create, delete, update                                      |
| **LLM API 密钥**         | create, delete                                              |
| **成员关系**             | create, delete                                              |
| **成员邀请**             | create, delete                                              |
| **模型**                 | create, delete, update                                      |
| **观测**                 | download, list, read                                        |
| **组织**                 | create, delete, update                                      |
| **组织成员关系**         | create, delete, update                                      |
| **PostHog 集成**         | delete, update                                              |
| **项目**                 | create, delete, transfer, update                            |
| **项目成员关系**         | create, delete, update                                      |
| **提示词**               | create, delete, promote, setLabel, update, updateTags       |
| **提示词受保护标签**     | create                                                      |
| **评分**                 | create, delete, list, read, update                          |
| **评分配置**             | create, update                                              |
| **会话**                 | bookmark, list, publish, read                               |
| **Stripe Checkout 会话** | create                                                      |
| **追踪**                 | bookmark, delete, download, list, publish, read, updateTags |

### 状态捕获

对于更新操作，Langfuse 会捕获：

- **变更前状态**：修改前资源的完整状态
- **变更后状态**：修改后资源的完整状态

状态以 JSON 存储，为你数据的任何修改提供完整上下文。

### 用户归属

#### 身份来源

审计日志区分不同类型的操作者：

- **用户操作**（`USER` 类型）：已认证用户通过 Web 界面执行的操作
- **API 密钥操作**（`API_KEY` 类型）：通过 API 密钥以编程方式执行的操作

#### 上下文信息

每条记录包含：

- **User ID**：用户发起的操作
- **API Key ID**：以编程方式发起的操作
- **Organization ID**：组织上下文
- **角色上下文**：操作执行时用户在组织与项目中的角色

## 读取访问

默认情况下，审计日志记录变更。开启读取访问日志后，当用户或 API 密钥通过[已覆盖的视图、API 路由和 MCP 工具](#记录了什么)读取追踪、观测、评分、会话或实验时，Langfuse 还会记录一条访问事件。你可以用这些事件回答「谁打开了这个追踪？」或「这个用户在搜索中看到了哪些追踪？」之类的问题。

访问事件会与变更事件一起出现在审计日志查看器中。

### 开启读取访问日志

读取访问日志默认关闭。

#### 组织设置

1. 进入 **Organization settings** → **Audit Logs**。
2. 开启 **Access Logging**。

此后，Langfuse 会记录该组织每个项目中的读取行为。开启之前的读取不会被记录。开启或关闭该设置本身会作为变更事件记录下来。

要修改该设置，你需要更新组织的权限（组织的 `OWNER` 或 `ADMIN` 角色）。该设置在 Langfuse Cloud Enterprise 套餐，以及持有 Enterprise 或 Government 许可证密钥的自托管实例上可用。

在 Langfuse Cloud HIPAA（`hipaa.cloud.langfuse.com`）上，读取访问日志对所有组织始终开启，且不显示该设置。

#### 自托管：实例设置

实例管理员可以在 web 容器上通过 `LANGFUSE_AUDIT_LOG_ACCESS_EVENTS` 为所有组织设置读取访问日志：

| 值            | 行为                                           |
| ------------- | ---------------------------------------------- |
| `org`（默认） | 每个组织通过 **Access Logging** 设置自行决定。 |
| `enforced`    | 每个组织都会记录读取。组织的设置被隐藏。       |
| `disabled`    | 从不记录读取。组织的设置被隐藏。               |

要求：

- web 和 worker 容器上需要 Enterprise 或 Government [许可证密钥](https://langfuse.com/self-hosting/license-key)（`LANGFUSE_EE_LICENSE_KEY`）。没有密钥时，即使设为 `enforced` 也不会记录任何内容。
- Langfuse `v4.82.0` 或更高版本。

如果 Langfuse 运行在负载均衡器或反向代理之后，还需把 `LANGFUSE_TRUSTED_PROXY_COUNT` 设为前置代理的数量。否则，来自 Langfuse UI 的访问事件不带客户端 IP 地址，来自公共 API 和 MCP 的事件则带有你代理的地址。

| 变量                               | 默认值 | 容器 | 说明                                                                                                            |
| ---------------------------------- | ------ | ---- | --------------------------------------------------------------------------------------------------------------- |
| `LANGFUSE_AUDIT_LOG_ACCESS_EVENTS` | `org`  | web  | `org`、`enforced` 或 `disabled`，见上文。                                                                       |
| `LANGFUSE_TRUSTED_PROXY_COUNT`     | `0`    | web  | Langfuse 前置代理中会向 `X-Forwarded-For` 追加内容的代理数量。客户端 IP 取从右数第 N 项。`0` 表示忽略该请求头。 |

### 记录方式

- **在返回数据之前记录。** Langfuse 在返回任何数据之前先写入访问事件。如果写入失败，读取会以错误结束，因此不会在无记录的情况下返回数据。批量导出若事件无法写入，会被标记为失败并且不执行。
- **每个请求一条事件。** 打开一个追踪会发送多个请求，因此一次追踪查看会产生多条事件。
- **列表记录展示内容。** 列表或搜索会记录其请求参数、返回的行数以及每个返回行的 id，每条事件最多记录 10,000 个 id。
- **被拒绝的读取。** Langfuse UI 中因缺少权限而被拒绝的读取，会以结果 `denied` 记录。公共 API 和 MCP 调用仅在成功时记录。
- **保留期。** 审计日志的保留期暂不可配置，项目的[数据保留](https://langfuse.com/docs/administration/data-retention)设置不适用于审计日志。如果你的合规计划要求把访问记录保留一定期限，请定期导出并自行存储。

### 记录了什么

| 入口        | 记录的读取                                                                                                                        |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Langfuse UI | 追踪和观测详情页，包括输入与输出；追踪、会话、评分和实验表格；会话、评分和实验详情页；追踪和观测下载；创建批量导出                |
| 公共 API    | `GET /api/public/v2/observations`、`GET /api/public/v3/scores`、`GET /api/public/experiments`、`GET /api/public/experiment-items` |
| MCP server  | `getObservation`、`getScore`、`listObservations`、`listScores`、`listExperiments`、`listExperimentItems`                          |

不记录：

- 聚合数据：计数、筛选选项、指标和仪表盘，包括 metrics API 和 MCP 工具 `queryMetrics`。
- 提示词、数据集、评论和媒体。
- 定时的 blob 存储导出。
- 其他公共 API 路由。
- 查看[公开追踪](https://langfuse.com/docs/observability/features/url)的匿名用户。

下载已完成的批量导出文件，会作为变更事件记录在常规审计日志中。

### 查看与导出访问事件

访问事件与变更事件一起出现在项目的审计日志查看器（**Project settings** → **Audit Logs**）中。你需要 `auditLogs:read` 权限，项目的 `OWNER` 和 `ADMIN` 角色拥有该权限。

- **Event** 列区分访问事件与变更事件。
- **Outcome** 列显示读取是成功还是被拒绝。
- 暂不支持按事件、操作者、资源或时间筛选。

从审计日志查看器导出的内容包含项目的所有事件，其中每条访问事件还包含其路由、请求参数、结果数量和返回行的 id。

客户端 IP 地址、用户代理和请求 id 会被记录，但暂不显示在查看器或导出结果中。在自托管实例上，可以[查询 ClickHouse](#自托管查询-clickhouse) 读取它们。

### 访问事件字段

| 字段                                  | 内容                                                                                                    |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `timestamp`                           | 读取发生的时间。                                                                                        |
| `org_id`, `project_id`                | 被读取的组织和项目。                                                                                    |
| `event_kind`                          | 读取为 `access`，变更为 `change`。                                                                      |
| `actor_type`, `user_id`, `api_key_id` | 读取数据的主体：`USER`、`API_KEY` 或 `SYSTEM`。                                                         |
| `actor_name`, `actor_email`           | 读取时用户的名字和邮箱。用户离开组织后仍会保留。                                                        |
| `user_org_role`, `user_project_role`  | 读取时用户的角色。                                                                                      |
| `surface`                             | `trpc`（Langfuse UI）、`public-api`、`mcp` 或 `internal-api`（追踪和观测下载）。                        |
| `route`                               | UI 过程、API 路由或 MCP 工具，例如 `GET /api/public/v2/observations`。                                  |
| `resource_type`, `action`             | 读取了什么以及如何读取，例如 `trace` 与 `read`、`observation` 与 `list`，或 `batchExport` 与 `export`。 |
| `resource_refs`                       | 返回行的带类型 id：`trace:<id>`、`observation:<id>`、`score:<id>` 和 `session:<id>`。                   |
| `params`                              | 请求的筛选、搜索和分页参数，以 JSON 表示，超过 2 KB 会被截断。被截断的值以 `...[truncated]` 结尾。      |
| `result_count`                        | 返回的行数。                                                                                            |
| `outcome`, `outcome_reason`           | `success`，或 `denied` 并附带 `UNAUTHORIZED` 或 `FORBIDDEN`。                                           |
| `ip`, `user_agent`                    | 客户端的 IP 地址和用户代理。                                                                            |
| `request_id`                          | 请求的 OpenTelemetry trace id（若被采样）。                                                             |

### 自托管：查询 ClickHouse

自托管实例可以直接查询 ClickHouse 数据库中的 `audit_logs` 表，例如使用 `clickhouse client`。

谁访问了某个追踪：

```sql
SELECT timestamp, actor_type, actor_email, api_key_id, ip, surface, route, action, outcome
FROM audit_logs
WHERE org_id = '<org-id>'
  AND project_id = '<project-id>'
  AND event_kind = 'access'
  AND has(resource_refs, 'trace:<trace-id>')
ORDER BY timestamp DESC;
```

某用户在某个时间段读取了什么：

```sql
SELECT timestamp, route, resource_type, action, result_count, params
FROM audit_logs
WHERE org_id = '<org-id>'
  AND event_kind = 'access'
  AND user_id = '<user-id>'
  AND timestamp >= '2026-11-01 00:00:00'
  AND timestamp < '2026-11-08 00:00:00'
ORDER BY timestamp;
```

## GitHub 讨论
