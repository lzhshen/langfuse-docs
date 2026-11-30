---
title: 发送你的第一个请求
seoTitle: "通过 Langfuse AI Gateway 发送你的第一个请求（beta）"
description: 创建个人网关 API 密钥，把你的 coding agent、SDK 或应用连接到 Langfuse AI Gateway，并查看你的第一个追踪。
---

# 发送你的第一个请求

**Beta。** Langfuse AI Gateway 处于公开 beta 阶段，仍可能发生变化。

本页带你走完通过网关发送第一个请求的流程。如果你的组织还没有配置好网关，请先让管理员按照[设置网关](https://langfuse.com/docs/gateway/get-started/admin-setup)操作。

## 设置步骤

<Steps>

### 创建网关 API 密钥

打开 **AI Gateway → Gateway keys**，选择 **Create key**。

在你的 shell 中导出该密钥和所在区域的网关主机。下一步中各客户端的配置都会用到这些变量。

```sh
export LANGFUSE_GATEWAY_KEY="<your-gateway-key>"
# 🇪🇺 EU region
export LANGFUSE_GATEWAY_HOST="https://gateway.cloud.langfuse.com"
# 🇺🇸 US region: https://gateway.us.cloud.langfuse.com
# 🇯🇵 Japan region: https://gateway.jp.cloud.langfuse.com
# ⚕️ HIPAA region: https://gateway.hipaa.cloud.langfuse.com
# Self-hosted: the gateway URL of your deployment
```

你需要具备组织的 AI Gateway、Member、Admin 或 Owner 角色。Viewer
无法创建网关密钥。参见[角色与
权限](https://langfuse.com/docs/administration/rbac)。

用于 CI 或共享服务时，请让管理员提供一个服务账号密钥。参见 [API
密钥](https://langfuse.com/docs/gateway/features/api-keys)。

### 选择一个模型

选择一个你可以调用的模型。它的 ID 形如 `<connection>:<model>`，例如 `openai-prod:<model>`。要发送哪种形式，参见[模型 ID](https://langfuse.com/docs/gateway/features/models#model-ids)。

**Langfuse UI**

打开 **AI Gateway → Connections & Models → Models**，在 **Connection** 筛选器中选择一个连接。列表会显示每个模型去掉连接前缀后的名称、它支持的路由，以及是否已启用。调用模型时，把连接名作为前缀加上。

![Connections & Models 页面的 Models 标签，已筛选到一个连接，列出带复制按钮的模型名称、它们支持的路由，以及每个模型的 Enabled 开关](https://langfuse.com/images/docs/ai-gateway/models-list.png)

如果页面显示 "No connections yet"，说明你的组织还没有添加
连接。请联系你的管理员。

**API**

调用网关的 models 端点。模型列表也能顺带确认你的密钥是否可用。

```sh
curl -s "$LANGFUSE_GATEWAY_HOST/openai/v1/models" \
  -H "Authorization: Bearer $LANGFUSE_GATEWAY_KEY" | head -c 300

curl -s "$LANGFUSE_GATEWAY_HOST/anthropic/v1/models?limit=1000" \
  -H "x-api-key: $LANGFUSE_GATEWAY_KEY" \
  -H "anthropic-version: 2023-06-01" | head -c 300
```

### 连接你的 coding agent 或应用

**Claude Code**

_**Requires** Claude Code 2.1 或更高版本，以及一个 `ANTHROPIC` 供应商连接。_

退出任何 Claude 订阅登录，把 Claude Code 指向网关的 Anthropic 路由，然后运行一个提示词：

```sh
claude /logout
export ANTHROPIC_BASE_URL="$LANGFUSE_GATEWAY_HOST/anthropic"   # no /v1: Claude Code appends /v1/messages
export ANTHROPIC_AUTH_TOKEN="$LANGFUSE_GATEWAY_KEY"            # sent as Authorization: Bearer
unset ANTHROPIC_API_KEY                                       # a different value here causes a 401
claude -p "Reply with: hello gateway"
```

- [完整的 Claude Code 指南](https://langfuse.com/integrations/developer-tools/claude-code-gateway#claude-code-cli)

**Claude Desktop**

_**Requires** 一个 `ANTHROPIC` 供应商连接。_

1. 打开 **Developer → Configure Third-Party Inference**。如果 **Developer** 菜单不可用，打开 **Help → Troubleshooting** 并启用 Developer Mode。
2. 在 **Connection** 下，把 **Inference provider** 设为 **Gateway**，把 **Gateway base URL** 设为 `https://gateway.cloud.langfuse.com/anthropic`，不带 `/v1`。把 **Credential kind** 设为 **Static API key**，在 **Gateway API key** 下填入你的网关密钥，并选择 **Bearer** 作为 **Gateway auth scheme**。
3. 在 **Capabilities → General restrictions** 下，把 `*` 加入 **Allowed egress hosts**。否则 Claude 无法访问网关之外的服务，比如 GitHub。
4. 选择 **Apply Changes**，再选择 **Save & Restart**，然后在新会话中发送一条消息。

_这个示例使用 EU 主机。如果你的组织在其他区域，请使用你所在区域的[网关主机](https://langfuse.com/docs/gateway/features/rest-api#gateway-hosts)。_

- [完整的 Claude Desktop 指南](https://langfuse.com/integrations/developer-tools/claude-code-gateway#claude-desktop)

**Codex**

_**Requires** Codex CLI 0.157 或更高版本，以及一个 `OPENAI` 供应商连接。_

导出网关密钥：

```sh
 export LANGFUSE_GATEWAY_KEY="<your-gateway-key>"
```

把下面的内容加入 `~/.codex/config.toml`，也就是 `$CODEX_HOME/config.toml`（前提是你设置了 `CODEX_HOME`）。把 `model` 和 `model_provider` 与其他顶层键放在一起，位于所有 `[table]` 分区之前，并把 `[model_providers.langfuse]` 表放在它们之后：

```toml filename="~/.codex/config.toml"
model = "<model-id>"               # an OpenAI model ID
model_provider = "langfuse"

[model_providers.langfuse]
name = "Langfuse AI Gateway"
base_url = "https://gateway.cloud.langfuse.com/openai/v1"
env_key = "LANGFUSE_GATEWAY_KEY"   # sent as Authorization: Bearer
wire_api = "responses"
```

_这个示例使用 EU 主机。如果你的组织在其他区域，请使用你所在区域的[网关主机](https://langfuse.com/docs/gateway/features/rest-api#gateway-hosts)。_

然后运行一个提示词：

```sh
codex exec "Reply with exactly: PONG"
```

- [完整的 Codex 指南](https://langfuse.com/integrations/developer-tools/codex-gateway)

**OpenCode**

_**Requires** OpenCode 2.0 或更高版本，以及一个 `ANTHROPIC` 供应商连接。_

在 `opencode.json`（项目根目录或 `~/.config/opencode/opencode.json`）中把 OpenCode 的 Anthropic 供应商指向网关。先移除任何已保存的 OpenCode 账号连接，否则 OpenCode 会继续使用它。

```json filename="opencode.json"
{
  "$schema": "https://opencode.ai/config.json",
  "model": "anthropic/<model-id>",
  "small_model": "anthropic/<small-model-id>",
  "providers": {
    "anthropic": {
      "settings": {
        "baseURL": "https://gateway.cloud.langfuse.com/anthropic/v1",
        "apiKey": "{env:LANGFUSE_GATEWAY_KEY}"
      }
    }
  }
}
```

_这个示例使用 EU 主机。如果你的组织在其他区域，请使用你所在区域的[网关主机](https://langfuse.com/docs/gateway/features/rest-api#gateway-hosts)。_

然后运行一个提示词：

```sh
opencode run "Reply with exactly: pong"
```

- [完整的 OpenCode 指南](https://langfuse.com/integrations/developer-tools/opencode-gateway)

**Pi**

_**Requires** Pi 1.5.0 或更高版本，以及一个 `ANTHROPIC` 供应商连接。_

安装 Pi：

```sh
npm install -g @earendil-works/pi-coding-agent
```

在 `~/.pi/agent/models.json` 中把网关的 Anthropic 路由添加为供应商。把模型取值设为你所选模型的对应值：

```json filename="~/.pi/agent/models.json"
{
  "providers": {
    "langfuse-anthropic": {
      "baseUrl": "https://gateway.cloud.langfuse.com/anthropic",
      "api": "anthropic-messages",
      "apiKey": "$LANGFUSE_GATEWAY_KEY",
      "compat": { "sendSessionAffinityHeaders": true },
      "models": [
        {
          "id": "<anthropic-model-id>",
          "reasoning": true,
          "input": ["text", "image"],
          "contextWindow": 200000,
          "maxTokens": 64000
        }
      ]
    }
  }
}
```

_这个示例使用 EU 主机。如果你的组织在其他区域，请使用你所在区域的[网关主机](https://langfuse.com/docs/gateway/features/rest-api#gateway-hosts)。_

然后运行一个提示词：

```sh
pi -p --provider langfuse-anthropic --model <anthropic-model-id> "Reply with exactly: pong"
```

- [完整的 Pi 指南](https://langfuse.com/integrations/developer-tools/pi-agent-gateway)

**GitHub Copilot**

_**Requires** 一个 `ANTHROPIC` 供应商连接。_

把 Copilot CLI 指向网关的 Anthropic 路由并启动它：

```sh
export COPILOT_PROVIDER_BASE_URL="$LANGFUSE_GATEWAY_HOST/anthropic"
export COPILOT_PROVIDER_TYPE="anthropic"
export COPILOT_PROVIDER_API_KEY="$LANGFUSE_GATEWAY_KEY"
export COPILOT_MODEL="<model-id>"   # an Anthropic model ID
copilot
```

在 `copilot` 中发送一个提示词。如果 `~/.copilot/providers.json` 已经列出了供应商或模型，该文件优先，这些变量不会生效。OpenAI 路由和 GitHub Copilot 应用请参阅完整指南。

- [完整的 GitHub Copilot 指南](https://langfuse.com/integrations/developer-tools/github-copilot-gateway)

**OpenAI SDK**

把 base URL 设为网关的 OpenAI 路由，并把网关密钥作为 API 密钥传入。

Python：

```bash
pip install openai
```

```python
import os

from openai import OpenAI

client = OpenAI(
    base_url=os.environ["LANGFUSE_GATEWAY_HOST"] + "/openai/v1",
    api_key=os.environ["LANGFUSE_GATEWAY_KEY"],
)

response = client.responses.create(model="<model-id>", input="Say hello")
print(response.output_text)
```

TypeScript：

```bash
npm install openai
```

```ts
import OpenAI from "openai";

const client = new OpenAI({
  baseURL: `${process.env.LANGFUSE_GATEWAY_HOST}/openai/v1`,
  apiKey: process.env.LANGFUSE_GATEWAY_KEY,
});

const response = await client.responses.create({
  model: "<model-id>",
  input: "Say hello",
});
console.log(response.output_text);
```

- [完整的 OpenAI SDK 指南](https://langfuse.com/integrations/model-providers/openai-gateway)

**Anthropic SDK**

把 base URL 设为网关的 Anthropic 路由（不带 `/v1`），并把网关密钥作为 API 密钥传入。

Python：

```bash
pip install anthropic
```

```python
import os

from anthropic import Anthropic

client = Anthropic(
    base_url=os.environ["LANGFUSE_GATEWAY_HOST"] + "/anthropic",
    api_key=os.environ["LANGFUSE_GATEWAY_KEY"],
)

message = client.messages.create(
    model="<model-id>",
    max_tokens=1024,
    messages=[{"role": "user", "content": "Say hello"}],
)
print(message.content[0].text)
```

TypeScript：

```bash
npm install @anthropic-ai/sdk
```

```ts
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  baseURL: `${process.env.LANGFUSE_GATEWAY_HOST}/anthropic`,
  apiKey: process.env.LANGFUSE_GATEWAY_KEY,
});

const message = await client.messages.create({
  model: "<model-id>",
  max_tokens: 1024,
  messages: [{ role: "user", content: "Say hello" }],
});
console.log(message.content);
```

- [完整的 Anthropic SDK 指南](https://langfuse.com/integrations/model-providers/anthropic-gateway)

**Vercel AI SDK**

把 AI SDK 的 OpenAI 供应商指向网关的 OpenAI 路由：

```bash
npm install ai @ai-sdk/openai
```

```ts
import { createOpenAI } from "@ai-sdk/openai";
import { generateText } from "ai";

const openai = createOpenAI({
  baseURL: `${process.env.LANGFUSE_GATEWAY_HOST}/openai/v1`,
  apiKey: process.env.LANGFUSE_GATEWAY_KEY,
});

const { text } = await generateText({
  model: openai("<model-id>"),
  prompt: "Say hello",
});
console.log(text);
```

Anthropic 模型请参阅完整指南。

- [完整的 Vercel AI SDK 指南](https://langfuse.com/integrations/frameworks/vercel-ai-sdk-gateway)

**REST API**

用 OpenAI Chat Completions API 调用模型：

```sh
curl -si "$LANGFUSE_GATEWAY_HOST/openai/v1/chat/completions" \
  -H "Authorization: Bearer $LANGFUSE_GATEWAY_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"<model-id>","messages":[{"role":"user","content":"Say hello"}]}'
```

响应就是 OpenAI 自己的响应。它的响应头包含 `langfuse-trace-id`，即网关记录的追踪的 ID。

- [REST API](https://langfuse.com/docs/gateway/features/rest-api)

把 `<model-id>` 替换为你在上一步选中的模型 ID。

### 在 Langfuse 中查看你的追踪（可选）

在 Langfuse 中打开组织的摄取项目，进入 **Tracing** 查看你的请求。记录哪些内容取决于组织的[摄取模式](https://langfuse.com/docs/gateway/features/tracing#ingestion-modes)。

查看网关追踪需要具备该摄取项目的 Viewer 或更高权限。
如果你打不开它，请让管理员把你加入。

</Steps>

## 没看到预期结果？

错误码请参见[故障排查](https://langfuse.com/faq/all/ai-gateway-error-codes)。报告问题时，请引用 `langfuse-request-id` 响应头。

**Langfuse AI Gateway 更新：** 我们发布新的网关功能和供应商时，你会收到邮件。只发网关更新，不发垃圾邮件。

在 https://langfuse.com/docs/gateway/overview 订阅 Langfuse AI Gateway 更新。
