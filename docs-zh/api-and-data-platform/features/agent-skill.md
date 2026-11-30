---
title: Agent Skill
sidebarTitle: Agent Skill
description: 安装 Langfuse Agent Skill，让你的编码 agent 在编辑器中直接使用 Langfuse 的追踪、提示词管理、数据集与文档。
---

# Langfuse Agent Skill

Langfuse Agent Skill 帮助 AI 编码 agent 高效使用 Langfuse。它遵循开放的 [Agent Skills](https://github.com/anthropics/skills) 标准，可与 Claude Code、Cursor、Windsurf 及其他兼容的 agent 配合使用。该 skill 在 [GitHub](https://github.com/langfuse/skills) 上开源，并随 [Langfuse MCP server](https://langfuse.com/docs/api-and-data-platform/features/mcp-server#bundled-skills) 一起提供。

## 为什么使用它

安装该 skill 后，编码 agent 的输出会明显更好，因为它们会按最佳实践来工作。能访问该 skill 的编码 agent，基于 Langfuse 的知识，对「什么是好的做法」有明确的主张。

该 skill 是一个自包含的文件夹，入口文件 `SKILL.md` 说明通用规则以及使用文档的方式，另有一批针对具体工作流的参考文档，其中写满了具体的做法：

  <FileTree>
    <FileTree.File name="SKILL.md" />
    <FileTree.Folder name="references" defaultOpen>
      <FileTree.File name="cli.md" />
      <FileTree.File name="instrumentation.md" />
      <FileTree.File name="prompt-migration.md" />
      <FileTree.File name="..." />
    </FileTree.Folder>
  </FileTree>

该 skill 采用渐进式披露模型：frontmatter 始终加载到 agent 的上下文中，让它知道该 skill 何时相关，而完整的说明与参考文档只在需要时加载。这样既能保持较低的上下文占用，又能让 agent 获得专门的知识。

## 安装

安装 [Langfuse Agent Skill](https://github.com/langfuse/skills)，让你的编码 agent 使用 Langfuse 的全部功能。

**询问你的编码 agent**

把你的编码 agent 指向 [GitHub 仓库](https://github.com/langfuse/skills)，让它安装该 skill。

```txt filename="Agent instruction"
"Install the Langfuse Agent Skill from github.com/langfuse/skills."
```

**Langfuse MCP**

_**需要**一个支持 [MCP skills](https://modelcontextprotocol.io/extensions/skills/overview) 的 MCP 客户端（例如 Claude Code 2.1.331 或更高版本），以及一对项目级 API 密钥。_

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

其他 MCP 客户端请参阅 [MCP server 设置](https://langfuse.com/docs/api-and-data-platform/features/mcp-server#set-up)。

**Cursor 插件**

Langfuse 提供了一个 [Cursor 插件](https://cursor.com/docs/plugins)，其中自动包含该 skill。

[在 Cursor 中安装插件](https://cursor.com/marketplace/langfuse)

**手动安装**

通过 npm 安装（[skills CLI](https://www.npmjs.com/package/skills)）：

```bash
npx skills add langfuse/skills --skill "langfuse"
```

如果你想直接指定某个 agent：

```bash
npx skills add langfuse/skills --skill "langfuse" --agent "<agent-id>"
```

<details>
<summary>你也可以手动克隆该 skill</summary>

1. 把仓库克隆到某个固定的位置

```bash
git clone https://github.com/langfuse/skills.git /path/to/langfuse-skills
```

2. 确认你的 agent 的 skills 目录已存在

```bash
mkdir -p /path/to/<agent-skill-root>/skills
```

3. 为该 skill 文件夹创建软链接

```bash
ln -s /path/to/langfuse-skills/skills/langfuse /path/to/<agent-skill-root>/skills/langfuse
```

</details>

安装完成后，你可以直接告诉 agent 你想做什么。下面几个例子：

- _展示最近 10 条评分低于 0.5 的追踪_
- _创建一个名为「edge-cases」的数据集，把这 3 条加进去_
- _把 src/agent.ts 中的 system prompt 迁移到 Langfuse 提示词管理_

## 资源

- [Langfuse for Agents](https://langfuse.com/agents) — 面向编码 agent 的 skill、CLI 与 MCP server 概述
- [Langfuse Skills on GitHub](https://github.com/langfuse/skills)
- [Langfuse CLI](https://langfuse.com/docs/api-and-data-platform/features/cli) — 该 skill 底层使用的 CLI
- [MCP Server](https://langfuse.com/docs/api-and-data-platform/features/mcp-server) — 面向 agent 的协议化访问方式，内置 Langfuse skills
- [Making Agents fall in love with Langfuse](https://langfuse.com/blog/2026-02-13-will-you-be-my-cli) — 该 skill、CLI 与 agent 平台背后的完整故事
- [Using Agent Skills to Improve your Prompts](https://langfuse.com/blog/2026-02-16-prompt-improvement-claude-skills)
- [Evaluating AI Agent Skills](https://langfuse.com/blog/2026-02-26-evaluate-ai-agent-skills)
