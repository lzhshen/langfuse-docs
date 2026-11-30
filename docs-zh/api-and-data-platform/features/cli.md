---
title: CLI
sidebarTitle: CLI
description: 在命令行中与完整的 Langfuse API 交互。为 AI agent 与高级用户打造。
---

# Langfuse CLI

Langfuse CLI 封装了完整的 [Langfuse API](https://langfuse.com/docs/api-and-data-platform/features/public-api)，让你可以直接在终端与 Langfuse 交互。它面向偏好命令行的 AI 编码 agent 与高级用户。

对于无法运行命令或安装包的工具，请改用 [Langfuse MCP server](https://langfuse.com/docs/api-and-data-platform/features/mcp-server)。两者都能访问提示词管理之外的 Langfuse 功能。

  ![Langfuse CLI](https://langfuse.com/images/changelog/2026-02-17-langfuse-cli.jpg)

完整文档见专门的 [CLI GitHub 仓库](https://github.com/langfuse/langfuse-cli)。

运行以下命令开始使用：

```bash
npx @langfuse/cli api <resource> <action>
```

或者直接让你的编码 agent 替你完成：

```markdown
please install @langfuse/cli
```

  **注意：** 该包此前以 `langfuse-cli` 名称发布。该包与本包内容一致，并会同步更新，直到我们发布新的主版本。建议从现在起使用 `@langfuse/cli`。

## 从 `langfuse-cli` 迁移到新的 `@langfuse/cli` 包

我们会继续维护 `langfuse-cli` 直到下一个主版本，但建议从现在起使用 `@langfuse/cli`。

要从 `langfuse-cli` 迁移，只需替换命令中的包名：

```bash
npx @langfuse/cli api <resource> <action>
# or
bunx @langfuse/cli api <resource> <action>
```

或者切换安装的包：

```bash
# npm
npm uninstall --global langfuse-cli
npm install --global @langfuse/cli

# Bun
bun remove --global langfuse-cli
bun add --global @langfuse/cli
```

迁移之后，继续用同一个 `langfuse` 命令运行 CLI。

## 认证

CLI 使用与 Langfuse SDK 和公共 API 相同的一对项目 API 密钥进行认证。在 Langfuse UI 中通过 **项目设置 → API 密钥** 创建密钥对，然后在运行 CLI 命令前把这些凭证暴露为环境变量：

```bash
export LANGFUSE_PUBLIC_KEY="pk-lf-..."
export LANGFUSE_SECRET_KEY="sk-lf-..."

# Region-specific host. Defaults to https://cloud.langfuse.com (EU).
# US:    https://us.cloud.langfuse.com
# Japan: https://jp.cloud.langfuse.com
# HIPAA: https://hipaa.cloud.langfuse.com
# Self-hosted: your own deployment URL.
export LANGFUSE_BASE_URL="https://cloud.langfuse.com"
```

CLI 会自动读取这些变量，没有单独的 `login` 步骤。密钥的作用域是单个项目，因此每个要交互的项目都需要单独一对密钥。

## 它能做什么

[Langfuse API](https://langfuse.com/docs/api-and-data-platform/features/public-api) 能做的事，CLI 都能做。

它由完整的 OpenAPI 规范生成，因此每个端点（观测、提示词、数据集、评分、实验、指标等）都以 CLI 命令的形式提供。通过 `observations list` 读取追踪与会话，并用 `--trace-id` 或 `--session-id` 过滤。详见完整的 [API Reference](https://api.reference.langfuse.com)。

失败时 CLI 会以机器可读的退出码结束，agent 无需解析 stderr 就能判断问题所在：用法错误（2）、配置错误（3）、网络错误（4）、HTTP 失败（5）、本地错误（6）。

## 为什么用它

- **让你的编码 agent 替你管理 Langfuse。** Cursor、Claude Code、Windsurf 等工具都能用 CLI 创建数据集、拉取追踪、更新提示词等，你无需离开编辑器。
- **把工作流脚本化。** 在 CI/CD 或 bash 脚本中自动化导出追踪、批量评分、跨环境同步提示词等重复任务。
- **快速查询比 UI 更快。** 几秒内就能拿到最近 5 条追踪、查看某个提示词版本或列出评分。

## 与 Agent Skills 配合

CLI 设计为与 [Agent Skills](https://langfuse.com/docs/api-and-data-platform/features/agent-skill) 配合使用。该 skill 教会 agent 如何发现端点、遵循常见工作流并访问文档，全部通过 CLI 完成。关于 skill、CLI 与 MCP server 如何协同的完整说明，见 [Langfuse for Agents](https://langfuse.com/agents)，或阅读[博客文章](https://langfuse.com/blog/2026-02-13-will-you-be-my-cli)。
