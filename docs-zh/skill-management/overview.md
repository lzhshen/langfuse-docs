---
title: 概述
seoTitle: Agent Skill 管理
description: 在 Langfuse 中把 agent 指令和配套文件作为带版本的 skill 来管理。
---

# Skill 管理

**该功能在哪里可用？**

| 套餐        | 可用性            |
| ----------- | ----------------- |
| Hobby       | 可用              |
| Core        | 可用              |
| Pro         | 可用              |
| Enterprise  | 可用              |
| Self Hosted | Langfuse v4.73.0+ |

skill 是交给 agent 的一套指令。它和提示词类似，但可以包含多个文件以及更复杂的模式。在[这里](https://agentskills.io/home)了解更多关于 skill 的内容。

现在你可以在 Langfuse 中存储 agent skill 并为其建立版本。每个 skill 都包含一个 `SKILL.md` 文件，其中是任务指令，以及可选的配套文件，例如参考文档或脚本。

![Skills 列表，包含四个客服 skill，以及描述和版本标签。](https://langfuse.com/images/changelog/2026-11-03-skill-management-list.png)

## 发布并为 skill 建立版本

在 UI 中创建 skill，用 CLI 推送本地文件夹，或通过 API 发布。每个版本都会保存完整的文件集合。[移动 `staging`、`production` 等标签](https://langfuse.com/docs/skill-management/version-control#labels)，即可在不改动应用代码的情况下提升或回滚某个版本。

## 把 skill 加载到你的 agent

[用 CLI 安装 skill 文件夹，或通过 API 获取文件](https://langfuse.com/docs/skill-management/get-started#load-your-skill)。你的 agent 框架负责把 skill 提供给模型，并控制文件加载和脚本执行。

## 追踪 skill 使用情况

[上报可用的 skill，并追踪文件加载工具](https://langfuse.com/docs/skill-management/tracing)，以查看模型可以使用哪些版本，以及 agent 加载了哪些文件。发布或安装 skill 并不会自动追踪它的使用。

## 当前限制

| 资源                 | 限制或要求                                                                                                                     |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| 每个版本的文件数     | 最多 200 个，包含根目录的 `SKILL.md`                                                                                            |
| 每个版本的文件总内容 | 最多 1,000,000 个 UTF-8 字节                                                                                                   |
| 文件路径             | 相对 POSIX 路径，最多 512 个字符；不得重复，不得为绝对路径，不得包含反斜杠或 `.`、`..` 路径段                                 |
| 文件类型             | 受支持的文本扩展名，包括 `.md`、`.txt`、`.json`、`.yaml`、`.py` 和 `.sh`；不支持二进制文件和无扩展名文件                       |
| Skill 名称           | 1–64 个字符：小写字母、数字和单个连字符；不得以连字符开头或结尾，不得出现连续连字符                                             |
| 描述                 | 1–1024 个字符                                                                                                                  |
| 标签                 | 每个 skill 最多 50 个，每个 1–100 个字符                                                                                       |
| 本地 ZIP 导入        | 每个 ZIP 解压前最大 3 MiB（3,145,728 字节）；导入的 skill 文件必须满足上述限制                                                 |
| 内容获取             | 每次请求 1–50 个内容哈希，合计内容最大 10,000,000 个 UTF-8 字节                                                                |

[Agent Skills 格式](https://agentskills.io/specification)允许额外的文件类型，包括二进制资产。目前 Langfuse 只接受受支持的文本文件。

<Details>
<Summary>所有受支持的文件扩展名</Summary>

扩展名匹配不区分大小写：

```text
.md .markdown .mdx .txt .rst .adoc .json .jsonc .jsonl .ndjson
.yaml .yml .toml .xml .csv .tsv .ini .cfg .conf .properties
.log .html .htm .css .scss .sass .less .js .jsx .mjs
.cjs .ts .tsx .py .pyi .sh .bash .zsh .fish .ps1
.rb .go .rs .java .c .h .cc .cpp .hpp .cs
.swift .kt .kts .lua .r .pl .php .sql .graphql .gql
.tex
```

</Details>

## 快速开始

[创建并加载你的第一个 skill](https://langfuse.com/docs/skill-management/get-started)。要迁移已有的 skill，请查看[文件格式](https://langfuse.com/docs/prompt-and-skill-management/concepts#skill-structure)和[当前限制](#当前限制)。
