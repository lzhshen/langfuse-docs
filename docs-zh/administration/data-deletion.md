---
title: 数据删除
description: 从 Langfuse 删除数据
sidebarTitle: 数据删除
---

# 数据删除

某些场景下你可能想从 Langfuse 中移除选定的数据，例如开发流程中错误创建的追踪（trace）、涉及 PII 的用户数据，或整个项目。
如果你只想保留最近的数据，可以使用[数据保留](https://langfuse.com/docs/data-retention)功能。

你可以通过以下方式从 Langfuse 删除不需要的数据：

- 删除单条追踪；
- 批量删除追踪；
- 通过 API 删除某个会话的全部追踪；
- 删除符合查询过滤条件的全部追踪；
- 删除项目；
- 删除组织；或
- 删除用户账号。

下面我们逐一说明每个选项及其保证。

## 删除追踪

注意，所有追踪删除都会一并删除所有数据存储中的相关实体，例如评分和观测。

### 单条追踪

**Langfuse UI**

要删除单条追踪，打开它的详情页，点击 `Delete` 按钮。
确认你要删除该追踪。

![删除单条追踪](https://langfuse.com/images/docs/delete-single-trace.png)

**API**

```
DELETE /api/public/traces/{traceId}​
```

参见[参考](https://api.reference.langfuse.com/#tag/trace/DELETE/api/public/traces/%7BtraceId%7D)。

### 批量追踪

**Langfuse UI**

要批量删除追踪，在追踪列表中选中它们，然后点 `Delete`（位于 `Actions` 下拉菜单中）。

![批量删除追踪](https://langfuse.com/images/docs/delete-trace-batch.png)

**API**

```
DELETE /api/public/traces
```

参见[参考](https://api.reference.langfuse.com/#tag/trace/DELETE/api/public/traces)。

### 通过 API 删除某个会话的追踪

**该功能在哪里可用？**

| 套餐       | 可用性       |
| ---------- | ------------ |
| Hobby      | 可用         |
| Core       | 可用         |
| Pro        | 可用         |
| Enterprise | 可用         |
| 自托管     | Langfuse v4+ |

要删除某个会话的追踪，先获取它们的 ID，再传给现有的批量删除接口：

1. 从当前月份开始，带 `sessionId` 查询 [`GET /api/public/v2/observations`](https://api.reference.langfuse.com/#tag/observationsv2/GET/api/public/v2/observations)，以一个月为窗口逐步向前查询，直到在跟随完所有续传游标后，某个完整自然月不含任何匹配的观测为止。这一只读步骤在任何追踪被删除之前就确定了停止边界。
2. 用 `limit=100` 查询得到的完整时间范围，然后跟随 `meta.cursor`，直到不再返回游标。
3. 收集各页中不重复的 `traceId` 值。使用这些追踪 ID，而不是观测 ID。
4. 一旦累计到 1,000 个不重复的追踪 ID，就用 JSON 请求体 `{"traceIds": [...]}` 把它们发给 [`DELETE /api/public/traces`](https://api.reference.langfuse.com/#tag/trace/DELETE/api/public/traces)，然后继续读取。最后一页之后再删除剩余的所有 ID。

下面的 Python 示例使用 `requests`（`pip install requests`）。把 `LANGFUSE_BASE_URL` 设为你的 Langfuse 区域或自托管 URL，把 `LANGFUSE_PUBLIC_KEY` 和 `LANGFUSE_SECRET_KEY` 设为项目的 API 密钥。把会话 ID 替换成你的值。示例从当前时刻向前扫描，先处理当前不完整的月份，再检查完整的自然月。每个窗口包含起点、不包含终点，因此边界不会重叠。**假设：** 在 API 可访问的历史范围内，某个完整自然月不含任何匹配的观测，意味着没有更早的会话数据需要删除。示例在此停止，不再检查更早的月份；请把此流程用于落在 API 读取窗口内、且中间不存在一个月以上空档的近期会话。当前不完整的月份为空不会触发停止。

在 Langfuse Cloud 上，Hobby 套餐的 Observations API v2 读取窗口为 30 天，
Core 套餐为 90 天。此流程只能发现该窗口内返回的追踪。
Pro、Team、Enterprise 和自托管部署不受此 API 读取窗口限制。
已配置的项目级保留策略会进一步缩短可用的历史范围。

游标同时跟踪时间前沿和 ID，因此分页可以在删除异步执行的同时继续。分页期间保持原始的 `fromStartTime` 和 `toStartTime` 不变：如果把作为排他边界的 `toStartTime` 手动设为最后一条观测的时间戳，可能跳过同一时间戳的其他观测。

```python
import os
from datetime import datetime, timedelta, timezone

import requests

session_id = "your-session-id"
scan_end = datetime.now(timezone.utc)
base_url = os.environ["LANGFUSE_BASE_URL"].rstrip("/")


def previous_window(window_end):
    month_start = window_end.replace(
        day=1, hour=0, minute=0, second=0, microsecond=0,
    )
    if month_start == window_end:
        month_start = (month_start - timedelta(days=1)).replace(day=1)
        return month_start, window_end, True
    return month_start, window_end, False


def delete_batch(client, trace_ids):
    response = client.delete(
        f"{base_url}/api/public/traces",
        json={"traceIds": trace_ids},
        timeout=60,
    )
    response.raise_for_status()


def has_observations(client, window_start, window_end):
    params = {
        "sessionId": session_id,
        "fromStartTime": window_start.isoformat(),
        "toStartTime": window_end.isoformat(),
        "fields": "core",
        "limit": 1,
    }
    while True:
        response = client.get(
            f"{base_url}/api/public/v2/observations",
            params=params,
            timeout=60,
        )
        response.raise_for_status()
        page = response.json()
        if page["data"]:
            return True
        cursor = page["meta"].get("cursor")
        if not cursor:
            return False
        params["cursor"] = cursor


with requests.Session() as client:
    client.auth = (
        os.environ["LANGFUSE_PUBLIC_KEY"],
        os.environ["LANGFUSE_SECRET_KEY"],
    )

    # Find the first originally empty full month before deleting anything.
    window_end = scan_end
    while True:
        window_start, current_window_end, full_month = previous_window(window_end)
        has_matches = has_observations(client, window_start, current_window_end)
        if not has_matches and full_month:
            scan_start = current_window_end
            break
        window_end = window_start

    seen_trace_ids = set()
    pending_trace_ids = []
    submitted = 0
    params = {
        "sessionId": session_id,
        "fromStartTime": scan_start.isoformat(),
        "toStartTime": scan_end.isoformat(),
        "fields": "core",
        "limit": 100,
    }

    while True:
        response = client.get(
            f"{base_url}/api/public/v2/observations",
            params=params,
            timeout=60,
        )
        response.raise_for_status()
        page = response.json()
        for observation in page["data"]:
            trace_id = observation["traceId"]
            if not trace_id or trace_id in seen_trace_ids:
                continue
            seen_trace_ids.add(trace_id)
            pending_trace_ids.append(trace_id)
            if len(pending_trace_ids) == 1000:
                delete_batch(client, pending_trace_ids)
                submitted += len(pending_trace_ids)
                pending_trace_ids = []

        cursor = page["meta"].get("cursor")
        if not cursor:
            break
        params["cursor"] = cursor

    if pending_trace_ids:
        delete_batch(client, pending_trace_ids)
        submitted += len(pending_trace_ids)

print(f"Submitted {submitted} traces for deletion.")
```

删除会移除每条选中的追踪及其相关观测和评分，包括查询时间范围之外的观测。该操作是异步的，关于耗时和验证参见[删除限制](#限制)。

此流程不会阻止同一 `sessionId` 的后续数据。如果你需要删除某会话当前的全部追踪，请暂停该会话的数据摄取，并等待在途数据可查询后再收集 ID。读取之后到达的数据可能需要再执行一轮。

### 按查询删除

**Langfuse UI**

要删除符合查询过滤条件的全部追踪，在追踪列表中配置你需要的过滤条件。
选中当前页的全部条目，再在顶部栏切换为全部条目。
然后选择 `Delete`（在 `Actions` 下拉菜单中）。

![按查询删除追踪](https://langfuse.com/images/docs/delete-filtered-traces.png)

### 限制

追踪删除（例如为数据删除请求按 `userId` 删除某个用户的追踪）会移除追踪及其相关观测和评分。它
**不会**移除可能也存放在其他对象中的个人数据，例如数据集。要彻底清除某个用户的数据，请一并删除这些对象，
或者[删除整个项目](#删除项目)。

Langfuse 中的大多数删除是即时完成的，但追踪数据的删除不是。
从我们的数据仓库中移除这些记录是资源密集的操作，因此我们对任意时刻处理的删除数量做了限流。
通常，追踪数据会在删除调用后 15 分钟内从我们的系统中删除。
没有删除确认或通知；要验证数据是否已被删除，请再次查询。

如果你需要定期清理旧数据，考虑改用[数据保留](https://langfuse.com/docs/administration/data-retention)，它会自动删除超过配置天数的追踪、观测、评分和媒体资源。

## 删除项目

**Langfuse UI**

要删除项目，进入项目设置，滚动到 `Danger Zone`（位于 `General` 分区内）。
确认你要删除该项目。
此操作会立即吊销所有 API 密钥，并把项目排入删除队列。
项目删除是异步的，耗时随项目规模增长。

删除项目不可逆，所有数据都会被移除。执行此操作时请谨慎。
对于非常大的项目，删除可能需要数天。
如果删除比预期更慢，请联系[支持](https://langfuse.com/support)。

## 删除组织

**Langfuse UI**

只有组织所有者才能删除组织，而且必须先删除组织中的每个项目，或把它们转移到另一个组织。请先删除项目，再删除组织。

进入组织设置，滚动到 `Danger Zone`（位于 `General` 分区内）。
确认你要删除该组织。
该组织及其所有关联的用户信息会从我们的系统中移除。

有两个错误会阻止删除：

- `Please delete or transfer all projects before deleting the organization.` — 组织中仍至少存在一个项目。
- `Deletion of your projects is still being processed, please try deleting the organization later` — 你已经删除了剩余项目，但它们的数据仍在后台清除中。项目删除是异步的，数据越多的项目耗时越长；请等待后重试。该错误不是权限问题。

## 删除用户账号

用户可以在 Langfuse Cloud 和自托管 Langfuse（v3.117.0 及更高版本）的账号设置页面删除自己的账号。从用户菜单进入账号设置，然后在 Danger Zone 中选择 **删除账号**，并用你的邮箱地址确认。

如果你是某个组织的唯一所有者，必须先添加另一位所有者，或者[删除该组织](#删除组织)，然后才能删除自己的账号。

![删除用户账号](https://langfuse.com/images/docs/delete-account-settings.png)

删除账号会移除该用户记录，以及该用户的组织和项目成员关系、会话和已关联的登录方式。共享资源上对该用户的引用（例如提示词、API 密钥或评估器上的「created by」）会被置空。组织、项目及其中的数据（追踪、观测、评分、数据集、提示词）不会被删除；如有需要请单独删除。

**自托管 Langfuse：** 如果你运行的是低于 v3.117.0 的版本，或需要移除已无法登录的用户，请从 Postgres 的 `users` 表中删除该用户（`DELETE FROM users WHERE email = '<email>';`）。相关记录会由数据库的外键约束删除或解绑。此方式会绕过最后所有者检查，所以请先确保该用户拥有的每个组织都还有其他所有者。
