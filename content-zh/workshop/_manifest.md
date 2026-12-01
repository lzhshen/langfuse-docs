---
title: 工作坊译文清单
description: content-zh/workshop 译文与英文源文件的对应关系、生成方式、翻译约束与校验方式。
---

# 工作坊译文清单

## 英文源

`https://langfuse.com/workshop` 的内容不存放在本仓库，由 `scripts/sync-workshop.mjs` 从公开仓库 [`langfuse/langfuse-workshop`](https://github.com/langfuse/langfuse-workshop) 的 `main` 分支拉取，生成到 `content/workshop/`。该目录被 `.gitignore` 忽略，`prebuild`（`pnpm workshop:sync`）会先删除再重建，**不要**把译文放进 `content/workshop/`。

本地生成英文源：

```bash
node scripts/sync-workshop.mjs
```

`main` 提交 `df8f386dd6594074ca31227b811c8472d377d595`，共 22 个页面。

## 目录约定

- `content-zh/workshop/<相对路径>.md` 与 `content/workshop/<相对路径>.mdx` 一一对应，扩展名统一为 `.md`。
- 这是纯 Markdown 译文树，用于阅读；不接入站点路由，也不带 `meta.json`。
- 与 `content-zh/docs/` 的关系：`content-zh/docs/` 里的页面是另一轮翻译，术语与文风以它为准（`content-zh/docs/_glossary.md`）。

## 文件对应

| 英文源（`content/workshop/`）                 | 译文（`content-zh/workshop/`）               |
| --------------------------------------------- | -------------------------------------------- |
| `index.mdx`                                   | `index.md`                                   |
| `learner/00-setup.mdx`                        | `learner/00-setup.md`                        |
| `learner/01-base-app.mdx`                     | `learner/01-base-app.md`                     |
| `learner/02-tracing.mdx`                      | `learner/02-tracing.md`                      |
| `learner/03-prompt-management.mdx`            | `learner/03-prompt-management.md`            |
| `learner/04-monitoring/index.mdx`             | `learner/04-monitoring/index.md`             |
| `learner/04-monitoring/error-analysis.mdx`    | `learner/04-monitoring/error-analysis.md`    |
| `learner/04-monitoring/topics.mdx`            | `learner/04-monitoring/topics.md`            |
| `learner/04-monitoring/capturing-signals.mdx` | `learner/04-monitoring/capturing-signals.md` |
| `learner/05-dataset.mdx`                      | `learner/05-dataset.md`                      |
| `learner/06-experiments.mdx`                  | `learner/06-experiments.md`                  |
| `learner/07-evaluation.mdx`                   | `learner/07-evaluation.md`                   |
| `learner/08-wrap-up.mdx`                      | `learner/08-wrap-up.md`                      |
| `instructor/00-setup.mdx`                     | `instructor/00-setup.md`                     |
| `instructor/01-base-app.mdx`                  | `instructor/01-base-app.md`                  |
| `instructor/02-tracing.mdx`                   | `instructor/02-tracing.md`                   |
| `instructor/03-prompt-management.mdx`         | `instructor/03-prompt-management.md`         |
| `instructor/04-monitoring.mdx`                | `instructor/04-monitoring.md`                |
| `instructor/05-dataset.mdx`                   | `instructor/05-dataset.md`                   |
| `instructor/06-experiments.mdx`               | `instructor/06-experiments.md`               |
| `instructor/07-evaluation.mdx`                | `instructor/07-evaluation.md`                |
| `instructor/08-wrap-up.mdx`                   | `instructor/08-wrap-up.md`                   |

## 翻译约束

### 必须保留原样

- 代码围栏（含 `bash、`text、`json、`ts 的 info string）与围栏内全部内容。`scripts/run-dataset.ts`、`.env`、`checkpoint/*` 等标识符不译。
- 行内代码、URL、图片地址、`<img ...>` 与 `<details>`/`<summary>` 标签、表格分隔行、frontmatter 键名与顺序。
- 链接目标。逐篇翻译时保留源文件里的站点绝对路径（`/workshop/...`），全部完成后统一后处理成译文树内的相对 `.md` 链接，与 `content-zh/docs/` 的约定一致。
- 引用块中的提示词原文（`> You are Dad IT Support Agent. …`）保持英文，这些文本要原样粘贴到 Langfuse。

### 必须翻译

- 各级标题、段落、列表项、表格单元格、图片 alt、引用块的叙述文字。
- frontmatter 的 `title`、`description`、`shortTitle`。
- `<Callout>` 的 `title` 与正文：转成 Markdown 引用块，首行 `> **标题译文**`，内容逐行加 `> `。「Workshop source」固定译为「工作坊源文件」。
- 界面元素名保留英文并加粗，例如 **Project Settings → LLM Connections**、**Set up topics**。

### 页内锚点与中间点

- 源文件不含页内锚点链接，译文也不新增。
- 不使用中间点（U+00B7 及其近似字符）。源文件里 `Facets` 与 `What to look for` 之间的分隔符译成「**Facets** 下的 **What to look for**」。`pnpm lint:middle-dot` 会拦截。

## 术语增补

`content-zh/docs/_glossary.md` 未覆盖的工作坊术语，统一如下：

| 英文                                                              | 中文                                     |
| ----------------------------------------------------------------- | ---------------------------------------- |
| workshop                                                          | 工作坊                                   |
| learner                                                           | 学员                                     |
| instructor                                                        | 讲师                                     |
| checkpoint                                                        | 检查点（代码标识 `checkpoint/...` 不译） |
| failure mode                                                      | 失败模式                                 |
| seed（动词）/ seeding                                             | 预置、写入示例数据                       |
| idempotent                                                        | 幂等                                     |
| annotation queue                                                  | 标注队列                                 |
| open coding                                                       | 开放式标注                               |
| baseline experiment                                               | 基线实验                                 |
| all caps                                                          | 全大写                                   |
| decision model                                                    | 决策模型                                 |
| code evaluator                                                    | 代码评估器                               |
| eval dataset                                                      | 评估数据集                               |
| side panel                                                        | 侧边面板                                 |
| dashboard / chart                                                 | 仪表盘 / 图表                            |
| trace / observation                                               | 追踪 / 观测                              |
| score / evaluator                                                 | 评分 / 评估器                            |
| dataset / experiment                                              | 数据集 / 实验                            |
| prompt                                                            | 提示词                                   |
| Topics、Halo、Playground、LLM-as-a-Judge、agent、span、generation | 不译                                     |

## 校验

```bash
pnpm workshop-zh:verify    # 结构校验全部译文
pnpm workshop-zh:relink    # 把站点绝对链接改成译文树内的相对链接（幂等）
```

结构校验逐项对照英文源：H1 数量、标题层级序列、代码围栏 info string 与内容、表格列数、链接与图片目标（按目标页面比较，不按写法比较）、行内代码（按多重集比较，顺序可变）、frontmatter 键顺序，以及正文是否残留整行英文。`<Callout>` 在译文中拆成引用块，因此不比较 JSX 标签序列。

格式化：`pnpm run format`（Prettier）。中间点：`pnpm run lint:middle-dot`。

文风约束见 `content-zh/docs/_glossary.md`：简体中文、第二人称「你」、中英文之间加空格、全角标点、不添加原文没有的解释。
