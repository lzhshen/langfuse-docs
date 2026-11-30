---
title: 告警
sidebarTitle: 告警
description: 为 LLM 应用的指标设置基于阈值的告警，并在阈值被突破时通过自动化规则发送通知。
---

# 告警

**该功能在哪里可用？**

| 套餐        | 可用性       |
| ----------- | ------------ |
| Hobby       | 可用         |
| Core        | 可用         |
| Pro         | 可用         |
| Enterprise  | 可用         |
| Self Hosted | Langfuse v4+ |

在 Langfuse Cloud 上，每个组织可创建的告警数量取决于你的套餐：
**2**（Hobby）、**20**（Core）、**50**（Pro）、**100**（Enterprise）。
运行 Langfuse v4 的自托管部署没有告警数量限制。

告警让你在成本和质量问题影响用户之前就发现它们。

你可以通过 Slack 接收通知，在 [PagerDuty](https://langfuse.com/integrations/other/pagerduty) 中呼叫值班团队，触发 GitHub Actions，或调用自己的 Webhook。

![告警列表，显示每条告警的严重程度、名称和标签](https://langfuse.com/images/docs/monitors-list.png)

## 权限

项目的 **Member**、**Admin** 和 **Owner** 可以创建告警，配置告警的指标、过滤器和阈值，并挂载同一项目中已有的告警自动化规则作为通知渠道。Member 无需 Admin 协助即可把已有的告警自动化规则挂载到告警上。

创建、编辑或删除通知自动化规则本身需要 **Admin** 或 **Owner** 权限。平台团队可以预先配置这些自动化规则，随后拥有 Member 角色的产品团队就能自行创建告警并选择已有的渠道。角色权限详见[访问控制（RBAC）](https://langfuse.com/docs/administration/rbac)。

## 创建告警

在你的项目中打开 [**Alerts**](https://cloud.langfuse.com/project/~/monitors)，点击 **New Alert**。

_[视频：创建延迟监控](https://static.langfuse.com/docs-videos/monitors.mp4)：告警页面。点击 “Create Alert”，把 Measure 设为 Latency、Aggregation 设为 p95，在 ALERT 阈值处填入 8000（毫秒），Over the past 选择 “1 hour”。实时预览会标出阈值位置。Automations 下勾选了该项目的 webhook 自动化规则；点击 “Create Alert” 把该监控加入告警列表。_

<Steps>

### 配置指标

选择告警衡量哪些数据。

| 字段         | 说明                                                                             |
| ------------ | -------------------------------------------------------------------------------- |
| **数据来源** | `Observations`、`Scores (numeric)`、`Scores (categorical)` 或 `Scores (boolean)` |
| **指标**     | 聚合方式 + 度量值，例如 `avg latency`、`count`、`p95 cost`                       |
| **过滤器**   | 收窄数据集范围（模型名称、标签、用户 ID、环境、布尔值等）                        |

对于布尔评分，平均值等于取值为 `true` 的评分所占比例。你可以用它告警这类比例，例如策略检查通过率或检测出的幻觉。

你也可以对以评分形式记录的自定义错误信号设置告警：选择对应的评分数据来源，再按你的评分名称过滤。

### 设置告警条件

设定你期望指标值落入的范围。

| 字段           | 说明                                                           |
| -------------- | -------------------------------------------------------------- |
| **比较运算符** | `>`、`≥`、`<`、`≤`、`=`、`≠`，即告警条件的比较方向             |
| **告警阈值**   | 必填。越过该值时严重程度置为 **ALERT**。                       |
| **警告阈值**   | 选填。在到达告警阈值之前越过该值时，严重程度置为 **WARNING**。 |
| **时间窗口**   | 每次评估回看的时间范围（例如 `1 hour`、`1 day`、`1 week`）     |

### 配置高级设置（可选）

为数据缺失，或告警长时间停留在未解决状态等边缘情况选择特殊处理方式。

**无数据处理**，即查询没有返回数据时怎么做：

| 模式                           | 行为                                                       |
| ------------------------------ | ---------------------------------------------------------- |
| **将缺失数据视为 `0`**（默认） | 把 null 当作 `0`，再与阈值比较                             |
| **将缺失数据视为 `OK`**        | 记录 `OK` 严重程度；未结束的 `WARNING` 或 `ALERT` 会被解决 |
| **通知 `NO DATA`**             | 记录 `NO_DATA` 严重程度；经过可配置的延迟后发送通知        |
| **静默 `NO DATA`**             | 记录 `NO_DATA` 严重程度；不发送通知                        |
| **保持上一次的 `SEVERITY`**    | 保留上一次的严重程度；不发送通知                           |

**重复通知**，即严重程度持续偏高时是否再次通知：

| 模式              | 行为                                                  |
| ----------------- | ----------------------------------------------------- |
| `Off`（默认）     | 每次严重程度变化时通知一次                            |
| `Every N minutes` | 严重程度持续期间每 N 分钟再次通知（1 到 10,080 分钟） |

### 选择通知渠道

在 **Automations** 面板中选择一个或多个自动化规则。告警触发时，Langfuse 会把事件发布给每个选中的自动化规则，由其执行你配置的动作（发送 Slack 消息、触发 PagerDuty 告警、调用 webhook 等）。

Member 可以选择本项目中已有的告警自动化规则。如果你需要新的通知渠道，必须由 Admin 或 Owner 先[创建告警自动化规则](#创建告警自动化规则)，然后你才能在这里挂载它。

### 命名并保存

为告警取一个描述性的名称（最多 200 个字符），可选地添加标签，然后点击 **Save**。你也可以把标题留空，由 Langfuse 根据告警配置自动生成。告警会立即变为 **ACTIVE** 状态，并安排第一次评估。

</Steps>

## 告警状态

每条告警都带有一个**严重程度**，每次评估后更新。

| 严重程度  | 含义                                                                    |
| --------- | ----------------------------------------------------------------------- |
| `UNKNOWN` | 初始状态，尚未评估                                                      |
| `OK`      | 指标在范围内                                                            |
| `WARNING` | 指标越过了警告阈值                                                      |
| `ALERT`   | 指标越过了告警阈值                                                      |
| `NO_DATA` | 查询未返回数据，且无数据模式为 **通知 `NO DATA`** 或 **静默 `NO DATA`** |
| `PAUSED`  | 告警已暂停，不执行任何评估                                              |

**通知触发的时机：**

- 突破（`UNKNOWN | OK → WARNING | ALERT`）：总是通知。
- 恢复（`WARNING | ALERT → OK`）：总是通知。
- 无数据（`NO_DATA ↔ WARNING | ALERT | OK | UNKNOWN`）：仅当无数据模式为 **通知 `NO DATA`** 时通知。
- 严重程度持续（`WARNING → WARNING`、`ALERT → ALERT`）：仅当启用**重复通知**时通知。

## 暂停、恢复或删除告警

在告警列表或详情页，用行操作菜单**暂停**或**恢复**告警。已暂停的告警跳过所有评估，其严重程度冻结在 `PAUSED`。恢复后状态回到 `ACTIVE`，并安排下一次评估。

要永久删除告警，打开它的详情页，点击垃圾桶图标，然后确认 **Delete alert**。此操作无法撤销。

## 自动化规则

自动化规则把告警通知路由到外部系统。每条自动化规则把一个**触发器**（告警严重程度变化）与一个**动作**（发送到外部系统的通知）配对。

可用的通知渠道有四种：

| 动作               | 作用                                                                                                   |
| ------------------ | ------------------------------------------------------------------------------------------------------ |
| **Slack**          | 向 Slack 频道发送格式化的告警消息                                                                      |
| **PagerDuty**      | 在告警突破时触发 [PagerDuty](https://langfuse.com/integrations/other/pagerduty) 告警，并在恢复时解决它 |
| **Webhook**        | 以带 HMAC 签名的 JSON 负载向你的端点发起 HTTP POST                                                     |
| **GitHub Actions** | 在 GitHub 仓库上触发 `workflow_dispatch` 事件                                                          |

如果你想新增其他渠道，请在 [GitHub 讨论区](#github-讨论区)中提出。

### 创建告警自动化规则

需要项目中的 **Admin** 或 **Owner** 角色。

1. 打开 [**Automations**](https://cloud.langfuse.com/project/~/automations)，点击 **Create Automation**。
2. 把事件来源选为 **Alert**。
3. 选择动作类型（**Slack**、**PagerDuty**、**Webhook** 或 **GitHub Actions**）。
4. 配置该动作：填写 Slack 频道、PagerDuty 的路由键与区域、webhook 端点 URL，或 GitHub 仓库的 dispatch URL、事件类型与个人访问令牌。
5. 为自动化规则命名并点击 **Save**。之后你创建或编辑告警时，它就会出现在 [**Automations** 面板](#选择通知渠道)中。

### 关联告警与自动化规则

Member、Admin 和 Owner 都可以挂载已有的告警自动化规则，而无需编辑自动化规则本身。

1. 在项目中选择一条已有的告警自动化规则。如果没有满足需求的，请 Admin 或 Owner [创建一条](#创建告警自动化规则)。
2. [创建新告警](#创建告警)或编辑已有告警。
3. 在告警编辑器**通知区域**的 [**Automations** 面板](#选择通知渠道)中选择该自动化规则。
4. 点击 **Save**，把告警与选中的自动化规则关联起来。

告警的严重程度每次变化时，都会触发所有已关联的自动化规则（见[告警状态](#告警状态)）。

连续 **5 次投递失败**后，Langfuse 会自动禁用该自动化规则的触发器。
端点恢复后，在 Automations 页面重新启用它。

### Webhook 负载

你的端点会收到一个带签名的 JSON 请求体：

```json filename="alert-payload.json"
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "timestamp": "2024-07-10T10:30:00Z",
  "type": "monitor-alert",
  "apiVersion": "v1",
  "payload": {
    "monitorId": "monitor_abc123",
    "projectId": "proj_xyz789",
    "permalink": "https://cloud.langfuse.com/project/proj_xyz789/monitors/monitor_abc123",
    "message": {
      "title": "avg latency crossed alert threshold",
      "body": "avg latency is 1234 ms (threshold: 1000 ms) over the last 1 hour"
    },
    "severity": "ALERT",
    "timestamp": "2024-07-10T10:30:00Z",
    "fromTimestamp": "2024-07-10T09:30:00Z",
    "toTimestamp": "2024-07-10T10:30:00Z",
    "view": "observations",
    "filters": [],
    "window": "1h"
  }
}
```

负载保留了旧的 `monitor` 命名（`type`、`monitorId`、`permalink`），
以便现有集成继续正常工作。

签名校验与提示词 webhook 完全一致，HMAC 验证代码见 [Webhooks](https://langfuse.com/docs/prompt-management/features/webhooks-slack-integrations)。

## 从评估器创建告警

可以直接在评估器页面创建评分告警和成本告警。Langfuse 会预填指标和过滤器，排除评估器的测试运行，并显示已与该评估器关联的告警。

支持哪些告警类型、默认值以及评估器工作流，见[监控评估器结果](https://langfuse.com/docs/evaluation/core-concepts#monitor-evaluator-results)。

## GitHub 讨论区
