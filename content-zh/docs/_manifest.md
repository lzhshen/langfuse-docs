---
title: 翻译清单与进度
description: content-zh/docs 译文与英文源文件的对应关系、源快照版本与校验结果。
---

# 翻译清单与进度

## 源快照

- 英文源：`public/md-src/docs/`，共 131 个 `.md`（外加 `/docs` 落地页 `public/md-src/docs.md`，对应 `content-zh/docs/index.md`）。
- 第二棵译文树：`public/md-src/academy/` 共 16 个 `.md`（外加 `/academy` 落地页 `public/md-src/academy.md`），对应 `content-zh/academy/`。`japan/` 是日文版，不译。
- 源提交：`895961aaa`（`fix(md-src): absolute URLs and plain headings in static markdown output`）。
- 生成本地快照：`node scripts/copy_md_sources.js`。该目录被 `.gitignore` 忽略，`prebuild` 会先清空再重建，**不要**把译文放进 `public/md-src/`。

## 目录约定

- `content-zh/docs/<相对路径>.md` 与源文件一一对应，路径相对 `public/md-src/docs/`。
- 例外：`public/md-src/docs.md`（`/docs` 落地页）对应 `content-zh/docs/index.md`。
- `content-zh/docs/_glossary.md`：术语与规则，翻译前必读。
- `content-zh/docs/_plan.md`：剩余文档的分档依据、选定范围（A+B 共 104 篇）与 5 个执行批次。
- `content-zh/docs/_manifest.md`：本文件。
- `content-zh/academy/<相对路径>.md` 与 `public/md-src/academy/` 一一对应，例外是落地页 `public/md-src/academy.md` 对应 `content-zh/academy/index.md`。

## 校验

```bash
node scripts/verify-docs-zh.js                        # 校验 docs 与 academy 全部译文
node scripts/verify-docs-zh.js content-zh/docs/xxx.md # 校验单篇
node scripts/verify-docs-zh.js content-zh/academy     # 校验一个目录
```

重写链接（可重复执行）：`node scripts/relink-docs-zh.js --write`。它把指向已译页面的绝对 URL 换成相对文件链接，并让锚点跟随译后标题；docs 与 academy 之间可以互相引用。

等价于 `pnpm docs-zh:verify`（若本机 `postinstall` 能跑通）。

校验项：frontmatter 键与顺序、标题层级序列、代码块 info string 与内容、链接目标、图片目标、行内代码、JSX 标签序列、表格行列数、H1 数量、代码围栏配对、中间点、未翻译正文、页内锚点是否指向译文标题。

## 进度

选定范围共 112 篇（A 档 86 + B 档 18 + 试点 8）。批次划分见 `content-zh/docs/_plan.md`。

| 批次    | 篇数 | 状态 |
| ------- | ---- | ---- |
| 试点    | 8    | 完成 |
| 第 1 批 | 21   | 完成 |
| 第 2 批 | 21   | 完成 |
| 第 3 批 | 21   | 完成 |
| 第 4 批 | 21   | 完成 |
| 第 5 批 | 20   | 完成 |

全部 112 篇已译完并通过校验。

### 已完成（试点）

| 译文                                                           | 源                                             | 说明                       |
| -------------------------------------------------------------- | ---------------------------------------------- | -------------------------- |
| `content-zh/docs/observability/overview.md`                    | `observability/overview.md`                    | 纯正文，无代码块           |
| `content-zh/docs/observability/data-model.md`                  | `observability/data-model.md`                  | mermaid 图保持原样         |
| `content-zh/docs/observability/get-started.md`                 | `observability/get-started.md`                 | 最大篇幅，46 个代码块      |
| `content-zh/docs/evaluation/core-concepts.md`                  | `evaluation/core-concepts.md`                  | 含裸 HTML 表格             |
| `content-zh/docs/evaluation/scores/overview.md`                | `evaluation/scores/overview.md`                | 宽表格                     |
| `content-zh/docs/api-and-data-platform/features/public-api.md` | `api-and-data-platform/features/public-api.md` | API 端点与 curl            |
| `content-zh/docs/compatibility.md`                             | `compatibility.md`                             | MatrixTable 与 CompatBadge |
| `content-zh/docs/glossary.md`                                  | `glossary.md`                                  | 71 个术语条目              |

## 冒烟验证记录

全量 112 篇完成后：

- `node scripts/verify-docs-zh.js`：112/112 通过。
- `node scripts/check-h1-headings.js`：通过（全仓库）。
- `node scripts/check-middle-dot.js`：通过（`git ls-files` 共 2208 个文本文件）。
- `npx prettier --check content-zh/docs`：通过。
- 产物卫生：112 篇均无 `<!-- agent-instructions -->` 残留、无 `h2]:mt-6` 转换残留、文件末尾有换行。
- 正文覆盖：6946 行正文中 5953 行含中文（85.7%）。其余为 JSX 属性行、`export const` 代码块、纯链接行，本就不该翻译。
- MatrixTable 查找键自检：`CompatDetail name`（12 个）与 `filters[].sections`（6 个）全部能按组件的 `startsWith` 语义匹配到译后表格行。
- 三份 agentic-access 页的「Agent 能力 / 推荐的接入方式」表格四行文本已逐字对齐。

## 尚未覆盖的部分

- **`/docs` 落地页**：`public/md-src/docs.md` 对应 `content-zh/docs/index.md`，本轮未译。`_plan.md` 的 104 篇按 `public/md-src/docs/` 的相对路径枚举，该落地页不在其中。
- **C 档 16 篇与 D 档 3 篇**：理由见 `content-zh/docs/_plan.md`。
- **`public/md-src/faq/` 下 129 篇 FAQ**：本轮不译，理由同上。

## Academy 译文

`content-zh/academy/` 共 17 篇：英文 16 篇加 `/academy` 落地页。

| 译文                                                       | 源                                              |
| ---------------------------------------------------------- | ----------------------------------------------- |
| `content-zh/academy/index.md`                              | `academy.md`（`/academy` 落地页）               |
| `content-zh/academy/ai-engineering-loop.md`                | `academy/ai-engineering-loop.md`                |
| `content-zh/academy/tracing.md`                            | `academy/tracing.md`                            |
| `content-zh/academy/monitoring.md`                         | `academy/monitoring.md`                         |
| `content-zh/academy/monitoring/capturing-signals.md`       | `academy/monitoring/capturing-signals.md`       |
| `content-zh/academy/monitoring/error-analysis.md`          | `academy/monitoring/error-analysis.md`          |
| `content-zh/academy/datasets.md`                           | `academy/datasets.md`                           |
| `content-zh/academy/datasets/designing-great-datasets.md`  | `academy/datasets/designing-great-datasets.md`  |
| `content-zh/academy/experiments.md`                        | `academy/experiments.md`                        |
| `content-zh/academy/experiments/cost-optimization.md`      | `academy/experiments/cost-optimization.md`      |
| `content-zh/academy/evaluate.md`                           | `academy/evaluate.md`                           |
| `content-zh/academy/evaluate/choosing-what-to-evaluate.md` | `academy/evaluate/choosing-what-to-evaluate.md` |
| `content-zh/academy/evaluate/writing-evaluators.md`        | `academy/evaluate/writing-evaluators.md`        |
| `content-zh/academy/examples.md`                           | `academy/examples.md`                           |
| `content-zh/academy/examples/customer-support-chatbot.md`  | `academy/examples/customer-support-chatbot.md`  |
| `content-zh/academy/examples/music-streaming-dj.md`        | `academy/examples/music-streaming-dj.md`        |
| `content-zh/academy/library.md`                            | `academy/library.md`                            |

`academy/japan/` 的 11 篇是同一批页面的日文版，不进入中文树。`content-zh/docs/` 中原先指向 `langfuse.com/academy/...` 的链接已改成本地文件链接。

## Academy 图表

Academy 的图（循环图、追踪树、trace 视图、成本与错误分析步骤图、DJ 界面）在站点上是 React 组件，纯 Markdown 渲染不出来，因此站点的 `.md` 与译文都只有文字。现在这些组件统一改为输出图片：

- 截图存放在 `public/images/academy/academy-*.png`，每个变体一张（循环图按高亮步骤分 5 张，日文版另有一套 `-ja`）。
- `lib/markdown-component-renderers.js` 里的 `renderLoopDiagramFigure` 等渲染器把组件替换为 `![](...)`，所以 `public/md-src/academy/**` 与任何 Markdown 阅读器都能直接看到图。
- 日文页面有些组件是 `@/components/academy/japan/*` 下以原名导入的，渲染器按 import 路径判断语言，日文页取 `-ja` 截图。
- `content-zh` 是纯文件夹，不是站点路由，图片因此写成指向仓库内的相对路径（`../../public/images/...`），Markdown 预览直接读本地文件即可显示，离线也能看。`scripts/relink-docs-zh.js` 负责把 `https://langfuse.com/images/...` 与 `/images/...` 两种写法统一改成这个相对路径，`scripts/verify-docs-zh.js` 按图片指向的文件而不是字面 URL 比对，因此英文源与译文的写法不同也视为一致。

校验：`node scripts/copy_md_sources.js` 后，`/academy/*.md` 引用的每张图都在磁盘上且返回 `image/png`；`content-zh/academy` 与英文源逐篇图片数量一致。

## 已知取舍

- `content-zh/docs/` 未被 `.prettierignore` 覆盖，因此译文按 Prettier 规范化（表格列宽重排、JSX 属性取消缩进）。`public/md-src/` 不受影响。
- `filters[].label`、`CompatBadge` 文本、`CompatDetail name` 属于用户可见文字或查找键，按规则翻译；`id`、`variant`、`className`、`filterAliases` 保持英文，`#filter-*` 深链与筛选行为不变。
