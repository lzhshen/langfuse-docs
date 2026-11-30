---
title: Webhooks
sidebarTitle: Webhooks
description: 当 Langfuse 中的提示词版本被创建、更新或删除时，用 Webhook 接收实时通知。
---

# Webhooks 与 Slack 集成

当 Langfuse 中的提示词版本被创建、更新或删除时，用 Webhook 接收实时通知。这样你就能触发 CI/CD 流水线、同步提示词目录，或审计变更，无需轮询 API。

## 为什么使用 Webhook？

- **生产监控**：生产环境的提示词被更新时收到告警
- **团队协作**：让所有人了解提示词的变更
- **同步**：把提示词目录同步到其他系统

## 快速开始

进入 `Prompts`，点击 `Automations`。

![选择事件](https://langfuse.com/images/docs/webhook-navigation.png)

点击 `Create Automation`。

![选择事件](https://langfuse.com/images/docs/webhook-create.png)

选择要监听的事件。

![选择事件](https://langfuse.com/images/docs/webhook-trigger.png)

选择应触发 Webhook 的提示词版本操作：

- **Created：** 新增了一个版本。
- **Updated：** 标签或 tag 发生变化（会触发两个事件：一个针对获得标签/tag 的版本，一个针对失去标签/tag 的版本）。
- **Deleted：** 删除了一个版本。

（可选）筛选，使其仅在特定提示词上触发。

然后选择一个操作。你也可以选择 **PagerDuty**，在 PagerDuty 服务的变更时间线中展示 [提示词变更](https://langfuse.com/integrations/other/pagerduty#prompt-changes)。

**Webhook 调用**

<Steps>

### 配置请求

![配置请求](https://langfuse.com/images/docs/webhook-action.png)

- **URL**：接受 POST 请求的 HTTPS 端点。
- **Headers**：默认包含以下请求头：
  - `Content-Type: application/json`
  - `User-Agent: Langfuse/1.0`
  - `x-langfuse-signature: t=<timestamp>,v1=<signature>`（参见下方关于 HMAC 签名验证的说明）
- **如需自行添加静态请求头，可直接添加。**

### 检查请求负载

你的端点会收到如下 JSON 请求体：

```json filename="webhook-payload.json"
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "timestamp": "2024-07-10T10:30:00Z",
  "type": "prompt-version",
  "apiVersion": "v1",
  "action": "created",
  "prompt": {
    "id": "prompt_abc123",
    "name": "movie-critic",
    "version": 3,
    "projectId": "xyz789",
    "labels": ["production", "latest"],
    "prompt": "As a {{criticLevel}} movie critic, rate {{movie}} out of 10.",
    "type": "text",
    "config": { "key": "value" },
    "commitMessage": "Improved critic persona",
    "tags": ["entertainment"],
    "createdAt": "2024-07-10T10:30:00Z",
    "updatedAt": "2024-07-10T10:30:00Z"
  }
}
```

### 确认接收

你的处理程序必须：

- 返回 HTTP 2xx 状态码以确认收到。
- 具备幂等性：Langfuse 可能重试（指数退避），直到收到成功响应。

### 验证真实性（推荐）

每个请求都在 `x-langfuse-signature` 中携带 HMAC SHA‑256 签名。
创建 Webhook 时获取密钥（之后也可以重新生成）。

**Python SDK**

```python
import hmac
import hashlib
from typing import Optional


def verify_langfuse_signature(
    raw_body: str,
    signature_header: str,
    secret: str,
) -> bool:
    """
    Validate a Langfuse webhook/event signature.

    Parameters
    ----------
    raw_body : str
        The request body exactly as received (no decoding or reformatting).
    signature_header : str
        The value of the `x-langfuse-signature` header, e.g. "t=1720701136,v1=0123abcd...".
    secret : str
        Your Langfuse signing secret.

    Returns
    -------
    bool
        True if the signature is valid, otherwise False.
    """
    # Split "t=timestamp,v1=signature" into the two expected key/value chunks
    try:
        ts_pair, sig_pair = signature_header.split(",", 1)
    except ValueError:  # wrong format / missing comma
        return False

    # Extract values (everything after the first "=")
    if "=" not in ts_pair or "=" not in sig_pair:
        return False
    timestamp = ts_pair.split("=", 1)[1]
    received_sig_hex = sig_pair.split("=", 1)[1]

    # Recreate the message and compute the expected HMAC-SHA256 hex digest
    message = f"{timestamp}.{raw_body}".encode("utf-8")
    expected_sig_hex = hmac.new(
        secret.encode("utf-8"), message, hashlib.sha256
    ).hexdigest()

    # Use constant-time comparison on the *decoded* byte strings
    try:
        return hmac.compare_digest(
            bytes.fromhex(received_sig_hex), bytes.fromhex(expected_sig_hex)
        )
    except ValueError:  # received_sig_hex isn't valid hex
        return False
```

**JS/TS SDK**

```ts
import crypto from "crypto";

export function verifyLangfuseSignature(
  rawBody: string,
  signatureHeader: string,
  secret: string
): boolean {
  const [tsPair, sigPair] = signatureHeader.split(",");
  if (!tsPair || !sigPair) return false;

  const timestamp = tsPair.split("=")[1];
  const receivedSig = sigPair.split("=")[1];
  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(`${timestamp}.${rawBody}`, "utf8")
    .digest("hex");

  return crypto.timingSafeEqual(
    Buffer.from(receivedSig, "hex"),
    Buffer.from(expectedSig, "hex")
  );
}
```

</Steps>

**Slack 消息**

### 将 Slack 与 Langfuse 授权连接

![配置请求](https://langfuse.com/images/docs/slack/slack-connection-auth-init.png)

- Langfuse 通过 OAuth 连接到 Slack。
- 我们会把 Slack 密钥加密后存储在自己的数据库中。

### 选择接收通知的频道

![配置请求](https://langfuse.com/images/docs/slack/slack-connection-channel-select.png)

- 你可以选择一个接收通知的频道。
- 你可以先试运行，确认消息能到达你的频道。

### 在 Slack 中查看消息

![配置请求](https://langfuse.com/images/docs/slack/slack-prompt-message.png)
