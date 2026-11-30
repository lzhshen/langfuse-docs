---
title: 版本控制
seoTitle: "Skill 版本控制"
sidebarTitle: 版本控制
description: 使用 skill 标签，通过 CLI、SDK 或 API 获取指定的 skill 版本。
---

# Skill 版本控制

在 Langfuse 中，skill 的版本控制与部署通过 `versions` 和 `labels` 管理。

## 实现

### 版本与标签

每个 skill 版本都会自动获得一个 `version ID`。此外，你可以分配 `labels`，以贴合自己的版本命名方案。

标签可用于把 skill 分配到环境（staging、production）、租户（tenant-1、tenant-2）或实验（prod-a、prod-b）。

**Langfuse UI**

在 Langfuse UI 中创建新的 skill 版本：

1. 打开 **[Skills](https://cloud.langfuse.com/project/~/skills)**，选择作为起点的版本。
2. 点击 **Edit** 创建本地草稿。
3. 编辑 `SKILL.md` 或其附属文件，然后点击 **Publish**。
4. 检查文件变更，按需填写版本说明，然后点击 **Create version** 确认。

已保存的版本是只读的。保持 frontmatter 中的 `name` 不变，就能把版本加到已有的 skill 上。改成未使用的名字会创建一个新的 skill，并从版本 1 开始。

要分配标签，选择一个版本，打开 **Labels**，选中标签并保存。

要导入已有的 skill，打开 **New skill → Import skills → Upload**。上传包含 `SKILL.md` 的文件、文件夹或 ZIP，检查识别出的 skill，然后选择要导入的项。有变更的 skill 会创建新版本；没有变更的 skill 显示 **Already up to date**。导入不会改动已有的 `production` 标签。

**CLI**

先[配置项目凭据](https://langfuse.com/docs/skill-management/get-started#get-api-keys)并安装 CLI，然后推送 skill 文件夹：

```bash
langfuse skills push ./skill_name --label staging
```

文件夹根目录必须包含 `SKILL.md`。除非文件与最近保存的版本完全一致（此时会复用该版本），CLI 会创建一个新版本。该命令把 `staging` 分配给生成的版本。

**API**

把新版本应包含的每个文件发送到 `POST /api/public/skills`。省略某个文件就会把它从新版本中删除；更早的版本保持不变。Langfuse 从 `SKILL.md` 的 frontmatter 读取名称和描述：

```bash
curl --request POST "$LANGFUSE_BASE_URL/api/public/skills" \
  --user "$LANGFUSE_PUBLIC_KEY:$LANGFUSE_SECRET_KEY" \
  --header "Content-Type: application/json" \
  --data '{
    "files": [{
      "path": "SKILL.md",
      "content": "---\nname: skill_name\ndescription: Describe when to use this skill.\n---\nInstructions for the agent."
    }],
    "commitMessage": "Update skill instructions"
  }'
```

用响应中的版本号来[分配标签](#回滚)。发布时会自动分配 `latest`；`staging` 或 `production` 需要单独分配。要复用项目中已存储的文件内容，请提供它的 `sha256Hash` 而不是 `content`。参见 [Skills API 参考](https://api.reference.langfuse.com/#tag/skills)。

## 按标签或版本获取

在应用中使用 skill 时，你可以获取某个特定版本，也可以按标签获取。
下面是通过标签或版本获取 skill 的示例。

**要「部署」某个 skill 版本**，你必须把 `production` 或你创建的环境标签分配给该 skill 版本。

关于获取 skill 的几点说明：

- `latest` 标签指向最近创建的版本。
- 获取 skill 时不指定标签，Langfuse 会提供带 `production` 标签的版本。
- 如果没有版本带有请求的标签，请求会以 `404 Not Found` 失败。Langfuse 绝不会静默回退到 `production` 或 `latest`；参见[标签解析的工作方式](#标签解析的工作方式)。

**CLI**

安装带 `staging` 标签的版本，或固定到版本 `2`：

```bash
langfuse skills install skill_name --label staging
langfuse skills install skill_name --version 2
```

运行 `langfuse skills update` 可获取已保存标签当前指向的版本。精确固定的版本保持不变。

**Python SDK**

```python
from langfuse import Langfuse

langfuse = Langfuse()

# Get specific version
skill = langfuse.api.skills.get(
    "skill_name", version=2, include_content=True,
)

# Get specific label
skill = langfuse.api.skills.get(
    "skill_name", label="staging", include_content=True,
)
```

**JS/TS SDK**

```ts
import { LangfuseClient } from "@langfuse/client";

const langfuse = new LangfuseClient();

// Get specific version
const skillByVersion = await langfuse.api.skills.get("skill_name", {
  version: 2,
  includeContent: true,
});

// Get specific label
const skillByLabel = await langfuse.api.skills.get("skill_name", {
  label: "staging",
  includeContent: true,
});
```

**API**

获取带 `staging` 标签的版本：

```bash
curl --get "$LANGFUSE_BASE_URL/api/public/skills/skill_name" \
  --user "$LANGFUSE_PUBLIC_KEY:$LANGFUSE_SECRET_KEY" \
  --data-urlencode "label=staging" \
  --data-urlencode "includeContent=true"
```

要固定版本，把 `label=staging` 换成 `version=2`。文件获取与安装的细节参见[加载 skill](https://langfuse.com/docs/skill-management/get-started#load-your-skill)。

### 标签解析的工作方式

CLI 和 SDK 都通过 `GET /api/public/skills/{name}` 获取 skill，因此无论你直接调用 API 还是使用 Langfuse 客户端，以下规则都适用：

| 你传入                          | Langfuse 返回                                                                                      |
| ------------------------------- | -------------------------------------------------------------------------------------------------- |
| 既没有 `label` 也没有 `version` | 带 `production` 标签的版本。如果没有版本带有该标签，请求以 `404` 失败。                            |
| `label="staging"`               | 当前带 `staging` 的版本。如果没有版本带有该标签，返回 `404`，不会回退到 `production` 或 `latest`。 |
| `version=3`                     | 版本 3，与它的标签无关。                                                                           |
| 同时传入 `label` 和 `version`   | `400` 错误：两者互斥。                                                                             |

由于标签缺失是错误而不是回退，标签名里的拼写错误、或环境标签从未被分配，都会立刻表现为获取失败，而不是返回错误的 skill。

标签在 UI 中该 skill 的版本历史里可见。对于 CLI 安装，移动标签不会改变已安装的文件，直到你运行 `langfuse skills update`。精确固定的版本保持不变。

## 运维工作流

### 回滚

把 `production` 移到你希望 agent 获取的版本上。把它移到更早的版本就是回滚。固定到精确版本的请求不受影响。

在 UI 中，选择一个版本，打开 **Labels**，选中 `production`，然后点击 **Save and promote to production**。使用 API 时，把下面的 `2` 换成你要提升的版本：

```bash
curl --request PATCH \
  "$LANGFUSE_BASE_URL/api/public/skills/skill_name/versions/2" \
  --user "$LANGFUSE_PUBLIC_KEY:$LANGFUSE_SECRET_KEY" \
  --header "Content-Type: application/json" \
  --data '{"labels":["production"]}'
```

该请求会替换此版本上由用户管理的标签。请把希望保留的每个标签都写上。分配某个标签会把它从同一 skill 的其他版本上移走。Langfuse 自动管理 `latest`。

发布版本 2 后，`production` 仍留在版本 1，直到你移动该标签。API 客户端会在下一次清单请求时收到变化；请刷新应用缓存以获取它。对于 CLI 安装，运行 `langfuse skills update`。

### Skill 差异

在 UI 中发布 skill 时，先检查文件变更，再创建版本。已保存的 skill 视图会显示它的文件树、版本历史、标签，以及 Files 和 Usage 标签页。

![已保存的 refund-policy skill，包含文件树、版本历史、标签，以及 Files 和 Usage 标签页。](https://langfuse.com/images/changelog/2026-11-03-skill-management-editor.png)

## 相关资源

- 要按标签或版本加载 skill，参见[加载 skill](https://langfuse.com/docs/skill-management/get-started#load-your-skill)。
- 要在追踪中报告所选的 skill 版本，参见[追踪 Skill 使用情况](https://langfuse.com/docs/skill-management/tracing)。
