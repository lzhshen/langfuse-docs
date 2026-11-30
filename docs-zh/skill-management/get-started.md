---
title: 快速开始
sidebarTitle: 快速开始
seoTitle: 开始使用 skill 管理
description: 创建带版本的 agent skill，并用 CLI、Python SDK、JavaScript/TypeScript SDK 或 REST API 加载它。
---

# 开始使用 skill 管理

**该功能在哪里可用？**

| 套餐        | 可用性            |
| ----------- | ----------------- |
| Hobby       | 可用              |
| Core        | 可用              |
| Pro         | 可用              |
| Enterprise  | 可用              |
| Self Hosted | Langfuse v4.73.0+ |

本指南带你完成在 Langfuse 中创建和使用 skill 的全过程。如果你想先理解什么是 skill 管理、它为什么重要，请先阅读 [skill 管理概述](https://langfuse.com/docs/skill-management/overview)。关于 skill 在 Langfuse 中的结构以及后台的运行方式，参见[核心概念](https://langfuse.com/docs/prompt-and-skill-management/concepts)。

**_想改为管理提示词？_** _请参阅 [提示词管理快速开始指南](https://langfuse.com/docs/prompt-management/get-started)。_

**从 Langfuse 开始** [注册](https://langfuse.com/cloud)

## 通过 agent 安装

安装 [Langfuse Agent Skill](https://github.com/langfuse/skills)，让你的编码 agent 访问 Langfuse 的全部功能。

**向你的编码 agent 提问**

把你的编码 agent 指向 [GitHub 仓库](https://github.com/langfuse/skills)，让它安装该 skill，并指示它开始使用 skill 管理。

```txt filename="Agent instruction"
Install the Langfuse Agent Skill from github.com/langfuse/skills
and use it to create and publish a skill for this application
with Langfuse.
```

**Langfuse MCP**

_**要求** MCP 客户端支持 [MCP skills](https://modelcontextprotocol.io/extensions/skills/overview)（例如 Claude Code 2.1.331 或更高版本），并具备项目级 API 密钥对。_

连接 [Langfuse MCP server](https://langfuse.com/docs/api-and-data-platform/features/mcp-server#bundled-skills)，即可自动加载内置的 skill：

```bash
export LANGFUSE_PUBLIC_KEY="pk-lf-..."
export LANGFUSE_SECRET_KEY="sk-lf-..."
# EU region
export LANGFUSE_HOST="https://cloud.langfuse.com"
# US region: https://us.cloud.langfuse.com
# Japan region: https://jp.cloud.langfuse.com
# HIPAA region: https://hipaa.cloud.langfuse.com
# Self-hosted: your deployment URL

claude mcp add --transport http langfuse "$LANGFUSE_HOST/api/public/mcp" \
  --header "Authorization: Basic $(printf '%s:%s' "$LANGFUSE_PUBLIC_KEY" "$LANGFUSE_SECRET_KEY" | base64 | tr -d '\n')"
```

其他 MCP 客户端参见 [MCP server 设置](https://langfuse.com/docs/api-and-data-platform/features/mcp-server#set-up)。

然后向你的 agent 提问：

```txt filename="Agent instruction"
Create and publish a skill for this application with Langfuse.
```

**Cursor 插件**

Langfuse 提供一个 [Cursor Plugin](https://cursor.com/docs/plugins)，其中自动包含该 skill。

[在 Cursor 中安装插件](https://cursor.com/marketplace/langfuse)

然后向你的 agent 提问：

```txt filename="Agent instruction"
Create and publish a skill for this application with Langfuse.
```

**手动安装**

通过 npm 安装（[skills CLI](https://www.npmjs.com/package/skills)）：

```bash
npx skills add langfuse/skills --skill "langfuse"
```

如果你想直接指定某个特定的 agent：

```bash
npx skills add langfuse/skills --skill "langfuse" --agent "<agent-id>"
```

<Details>
<Summary>或者你也可以手动克隆该 skill</Summary>

1. 把仓库克隆到一个稳定的位置

```bash
git clone https://github.com/langfuse/skills.git /path/to/langfuse-skills
```

2. 确认你的 agent 的 skills 目录存在

```bash
mkdir -p /path/to/<agent-skill-root>/skills
```

3. 为 skill 文件夹创建符号链接

```bash
ln -s /path/to/langfuse-skills/skills/langfuse /path/to/<agent-skill-root>/skills/langfuse
```

</Details>

然后向你的 agent 提问：

```txt filename="Agent instruction"
Create and publish a skill for this application with Langfuse.
```

## 手动安装

本指南帮助你手动开始使用 Langfuse skill 管理。

<Steps>

### 获取 API 密钥

1.  [创建 Langfuse 账号](https://langfuse.com/cloud)或[自托管 Langfuse](https://langfuse.com/self-hosting)。
2.  在项目设置中创建新的 API 凭据。

对于 CLI 和 API 示例，导出你的项目凭据和 Langfuse URL：

```bash
export LANGFUSE_PUBLIC_KEY="pk-lf-..."
export LANGFUSE_SECRET_KEY="sk-lf-..."
export LANGFUSE_BASE_URL="https://cloud.langfuse.com"
```

### 创建 skill

**UI**

1. 打开 **Skills → New skill → Create from scratch**。
2. 把指令添加到 `SKILL.md`，包括必需的 `name` 和 `description` frontmatter。
3. 点击 **Publish**，然后用 **Create skill** 确认。
4. 在已保存的版本上打开 **Labels**，选择 `production`，然后点击 **Save and promote to production**。

_[视频：创建 skill 并形成版本](https://static.langfuse.com/docs-videos/skill-management.mp4)：Skills 页面。点击「New skill」，把 SKILL.md 模板替换为退款规则并点击「Publish」；添加版本说明并点击「Create skill」。然后点击「Edit」，把 30 days 改为 45 days，点击「Publish」，并在「Create version」前查看文件差异。Versions 列表会显示这两个版本。_

**CLI**

安装 CLI：

```bash
npm install -g @langfuse/cli
mkdir -p skill_name
```

把 skill 保存到本地，例如保存为 `skill_name/SKILL.md`。发布该文件夹并分配 `production`：

```bash
langfuse skills push ./skill_name --label production
```

该命令会输出已保存的版本。通过 API 发布和管理标签参见[版本控制](https://langfuse.com/docs/skill-management/version-control)。

**Python SDK**

从 `SKILL.md` 创建版本并分配 `production` 标签：

```python
from langfuse import Langfuse
from langfuse.api.skills import SkillVersionFileInput

langfuse = Langfuse()
skill = langfuse.api.skills.create_version(files=[
    SkillVersionFileInput(path="SKILL.md", content="""---
name: skill_name
description: Describe when to use this skill.
---
Instructions for the agent.
"""),
])
langfuse.api.skills.set_labels(skill.name, skill.version, labels=["production"])
```

**JS/TS SDK**

从 `SKILL.md` 创建版本并分配 `production` 标签：

```typescript
import { LangfuseClient } from "@langfuse/client";

const langfuse = new LangfuseClient();
const skill = await langfuse.api.skills.createVersion({
  files: [{
    path: "SKILL.md",
    content: `---
name: skill_name
description: Describe when to use this skill.
---
Instructions for the agent.
`,
  }],
});
await langfuse.api.skills.setLabels(skill.name, skill.version, {
  labels: ["production"],
});
```

**API**

发送 `SKILL.md` 来创建版本：

```bash
curl --request POST "$LANGFUSE_BASE_URL/api/public/skills" \
  --user "$LANGFUSE_PUBLIC_KEY:$LANGFUSE_SECRET_KEY" \
  --header "Content-Type: application/json" \
  --data '{
    "files": [{
      "path": "SKILL.md",
      "content": "---\nname: skill_name\ndescription: Describe when to use this skill.\n---\nInstructions for the agent."
    }]
  }'
```

把 `SKILL_VERSION` 设为响应中的 `version`，然后分配 `production`，这样下面的加载示例才能取到它：

```bash
curl --request PATCH \
  "$LANGFUSE_BASE_URL/api/public/skills/skill_name/versions/$SKILL_VERSION" \
  --user "$LANGFUSE_PUBLIC_KEY:$LANGFUSE_SECRET_KEY" \
  --header "Content-Type: application/json" \
  --data '{"labels":["production"]}'
```

请求和响应字段参见 [Skills API 参考](https://api.reference.langfuse.com/#tag/skills)。

### 使用你的 skill

为从磁盘读取文件的 agent 安装 skill 文件夹，或者用 SDK 或 REST API 获取文件内容。把获取到的指令和支持文件传给 agent 的 skill 加载器。

**CLI**

#### 用 CLI 安装

安装 CLI，然后下载带 `production` 标签的版本：

```bash
npm install -g @langfuse/cli
langfuse skills install skill_name --label production
```

默认情况下，CLI 把文件写入 `.agents/skills/skill_name/`。把你的 agent 配置为读取该目录。仅安装并不会让模型使用该 skill。

在 UI 中，**Use skill → Install with CLI → Configure install command** 会为单个 skill、某个标签或项目的全部 skill 生成一条命令。选择一个标签或版本以及安装目录，然后复制该命令或给你的编码 agent 的设置提示词。

要固定某个版本或安装一组 skill：

```bash
langfuse skills install skill_name --version 2
langfuse skills install --tag tag
```

保留 CLI 输出的 `langfuse-skills.lock` 文件，以便恢复解析出的版本。CLI 会先在安装目录里查找它，然后是工作目录。目录和锁文件选项参见 [CLI 参考](https://github.com/langfuse/langfuse-cli#readme)。

##### 恢复或更新

```bash
langfuse skills install
langfuse skills update
```

不带参数的 `install` 会恢复已锁定的版本。`update` 把已锁定的 skill 更新为其保存的标签所分配的版本；精确固定的版本保持不变。再次运行 `install --tag tag` 或 `install --all`，即可包含新增的 skill。

**Python SDK**

#### 用 Python SDK 获取

获取带 `production` 标签的版本及其文件内容：

```python
from langfuse import Langfuse

langfuse = Langfuse()
skill = langfuse.api.skills.get(
    "skill_name", label="production", include_content=True,
)
instructions = next(file.content for file in skill.files if file.path == "SKILL.md")
if instructions is None:
    raise ValueError("Skill instructions were not returned")
print(instructions)
```

`skill.files` 中的每一项都包含 `path` 和 `content`。用同一个响应读取该版本中的支持文件。

**JS/TS SDK**

#### 用 JavaScript/TypeScript SDK 获取

获取带 `production` 标签的版本及其文件内容：

```typescript
import { LangfuseClient } from "@langfuse/client";

const langfuse = new LangfuseClient();
const skill = await langfuse.api.skills.get("skill_name", {
  label: "production",
  includeContent: true,
});
const instructions = skill.files.find((file) => file.path === "SKILL.md")?.content;
if (instructions === undefined) throw new Error("Skill instructions were not returned");
console.log(instructions);
```

`skill.files` 中的每一项都包含 `path` 和 `content`。用同一个响应读取该版本中的支持文件。

**API**

#### 通过 API 获取

获取带 `production` 标签的版本及其文件内容：

```bash
curl --get "$LANGFUSE_BASE_URL/api/public/skills/skill_name" \
  --user "$LANGFUSE_PUBLIC_KEY:$LANGFUSE_SECRET_KEY" \
  --data-urlencode "label=production" \
  --data-urlencode "includeContent=true"
```

响应包含 skill 的 `name`、`version` 和 `files`。每个文件都有 `path`、`sha256Hash` 和 `content`。从 `SKILL.md` 读取指令，并按 agent 的需要读取其他文件。请求和响应字段参见 [Skills API 参考](https://api.reference.langfuse.com/#tag/skills)。

<Details>
<Summary>按需获取文件</Summary>

##### 解析版本

省略 `includeContent`，即可获取不含文件内容的清单：

```bash
curl --get "$LANGFUSE_BASE_URL/api/public/skills/skill_name" \
  --user "$LANGFUSE_PUBLIC_KEY:$LANGFUSE_SECRET_KEY" \
  --data-urlencode "label=production"
```

##### 读取文件

把 `SKILL_FILE_HASH` 设为清单中某个文件的 `sha256Hash`。使用 `--data-urlencode` 正确编码 base64 哈希：

```bash
curl --get "$LANGFUSE_BASE_URL/api/public/skills/files/content" \
  --user "$LANGFUSE_PUBLIC_KEY:$LANGFUSE_SECRET_KEY" \
  --data-urlencode "sha256Hashes=$SKILL_FILE_HASH"
```

响应的 `data` 数组包含 `{ sha256Hash, content }` 对象。按哈希把结果与清单中的文件对应起来。最多可发送 50 个不重复的哈希，用逗号分隔作为 `sha256Hashes` 的值，以一次获取多个文件。按哈希缓存内容，以便在多个请求间复用。

</Details>

对于 SDK 和 API 请求，传入 `version` 而不是 `label` 来选择固定版本。两者都省略时会选择 `production`。在一次运行中保持解析出的版本固定，这样指令和支持文件来自同一个修订。

</Steps>

## 没看到预期的结果？

- [skill 管理有哪些限制，遇到问题该怎么排查？](https://langfuse.com/faq/all/skill-management-limits-and-troubleshooting)

[再问一个问题](https://langfuse.com/docs/ask-ai)

## 后续步骤

你已经创建并加载了第一个 skill，接下来我们建议你做以下几件事，以充分利用 Langfuse skill 管理：

- [发布修订并用标签提升它](https://langfuse.com/docs/skill-management/version-control)。
- [追踪可用的 skill 和已加载的文件](https://langfuse.com/docs/skill-management/tracing)。
- [排查缺失的 skill 或上传失败](https://langfuse.com/faq/all/skill-management-limits-and-troubleshooting)。
