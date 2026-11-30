---
title: 翻译范围与批次
description: 剩余文档的分档依据、选定范围与执行批次。
---

# 翻译范围与批次

数据基于 `public/md-src/docs/` 当前快照，统计口径：正文词数（去掉代码块、行内代码、URL）、代码词数、页内入链数。

| 档  | 篇数 | 正文词 | 占剩余正文 | 处理     |
| --- | ---- | ------ | ---------- | -------- |
| A   | 86   | 79094  | 82%        | 翻译     |
| B   | 18   | 7084   | 7%         | 翻译     |
| C   | 16   | 8987   | 9%         | 暂不翻译 |
| D   | 3    | 886    | 1%         | 不翻译   |

选定范围：A 档 + B 档，共 104 篇。

## 未纳入范围

- **C 档 16 篇**：6 篇版本迁移指南（跟随版本过期，且排查时面对的是英文报错和 API 名）、5 篇 troubleshooting 索引页（实测正文 5 行加 11 到 24 条纯链接，真正答案在 FAQ）、5 篇代码占比超过 60% 的功能页。
- **D 档 3 篇**：`ask-ai.md`（87 词，纯入口）、`demo.md`（262 词，交互落地页）、`v4.md`（537 词，`noindex: true` 的已过期发布公告）。
- **`public/md-src/faq/` 下 129 篇 FAQ（约 63,500 词）**：本轮不译。docs 里的 troubleshooting 页只是它们的索引，读者真正卡住时搜到的是 FAQ，因此这是下一轮优先级最高的一块。其中 103 篇在 600 词以下，合计约 23,900 词，适合作为 FAQ 的第一批。

## A 档（86 篇）

| 源文件                                                     | 正文词 | 代码词 | 入链 |
| ---------------------------------------------------------- | ------ | ------ | ---- |
| `evaluation/evaluation-methods/llm-as-a-judge.md`          | 3617   | 7      | 33   |
| `api-and-data-platform/features/export-to-blob-storage.md` | 3186   | 59     | 12   |
| `observability/features/token-and-cost-tracking.md`        | 2307   | 673    | 13   |
| `observability/sdk/advanced-features.md`                   | 2304   | 1237   | 6    |
| `evaluation/evaluation-methods/scores-via-sdk.md`          | 2074   | 2018   | 13   |
| `observability/best-practices.md`                          | 2071   | 0      | 4    |
| `security-and-guardrails.md`                               | 1983   | 274    | 0    |
| `observability/sdk/overview.md`                            | 1885   | 543    | 17   |
| `evaluation/evaluation-methods/code-evaluators.md`         | 1739   | 425    | 17   |
| `metrics/features/custom-dashboards.md`                    | 1678   | 0      | 26   |
| `evaluation/experiments/datasets.md`                       | 1665   | 841    | 15   |
| `observability/sdk/instrumentation.md`                     | 1644   | 1754   | 24   |
| `observability/features/multi-modality.md`                 | 1614   | 566    | 3    |
| `administration/audit-logs.md`                             | 1467   | 75     | 3    |
| `evaluation/scores/score-analytics.md`                     | 1419   | 0      | 11   |
| `evaluation/experiments/experiments-ci-cd.md`              | 1370   | 1717   | 7    |
| `administration/llm-connection.md`                         | 1367   | 434    | 14   |
| `administration/rbac.md`                                   | 1355   | 13     | 14   |
| `administration/authentication-and-sso.md`                 | 1299   | 0      | 2    |
| `administration/scim-and-org-api.md`                       | 1298   | 5      | 11   |
| `evaluation/get-started/offline.md`                        | 1294   | 923    | 2    |
| `gateway/features/models.md`                               | 1255   | 0      | 12   |
| `administration/data-deletion.md`                          | 1222   | 361    | 1    |
| `evaluation/experiments/experiments-via-sdk.md`            | 1177   | 1212   | 30   |
| `gateway/features/tracing.md`                              | 1166   | 50     | 7    |
| `observability/features/alerts.md`                         | 1141   | 41     | 10   |
| `prompt-management/get-started.md`                         | 1120   | 1220   | 10   |
| `evaluation/experiments/experiments-via-ui.md`             | 1055   | 55     | 20   |
| `evaluation/experiments/data-model.md`                     | 1030   | 103    | 10   |
| `observability/features/masking.md`                        | 960    | 446    | 3    |
| `skill-management/get-started.md`                          | 954    | 532    | 13   |
| `observability/features/filter-search-bar.md`              | 951    | 11     | 8    |
| `administration/data-retention.md`                         | 935    | 0      | 4    |
| `observability/features/events-table-charts.md`            | 916    | 0      | 3    |
| `prompt-and-skill-management/concepts.md`                  | 892    | 135    | 18   |
| `gateway/get-started/first-request.md`                     | 883    | 469    | 4    |
| `skill-management/tracing.md`                              | 870    | 333    | 4    |
| `api-and-data-platform/features/mcp-server.md`             | 849    | 258    | 34   |
| `observability/features/pulse.md`                          | 819    | 0      | 3    |
| `evaluation/evaluation-methods/decision-models.md`         | 818    | 0      | 6    |
| `skill-management/version-control.md`                      | 799    | 192    | 5    |
| `gateway/concepts.md`                                      | 787    | 0      | 4    |
| `prompt-management/features/prompt-version-control.md`     | 772    | 206    | 7    |
| `api-and-data-platform/features/halo.md`                   | 771    | 0      | 9    |
| `evaluation/experiments/compare-experiments.md`            | 726    | 0      | 7    |
| `prompt-management/features/github-integration.md`         | 715    | 735    | 0    |
| `prompt-management/features/playground.md`                 | 715    | 0      | 3    |
| `gateway/features/api-keys.md`                             | 711    | 0      | 14   |
| `evaluation/get-started/online.md`                         | 700    | 147    | 8    |
| `gateway/features/budgets.md`                              | 686    | 0      | 6    |
| `roadmap.md`                                               | 676    | 0      | 0    |
| `observability/features/comments.md`                       | 670    | 13     | 0    |
| `gateway/overview.md`                                      | 662    | 0      | 3    |
| `api-and-data-platform/features/query-via-sdk.md`          | 625    | 303    | 7    |
| `docs-mcp.md`                                              | 613    | 62     | 3    |
| `evaluation/scores/data-model.md`                          | 591    | 29     | 9    |
| `evaluation/evaluation-methods/annotation-queues.md`       | 560    | 0      | 16   |
| `metrics/features/metrics-api.md`                          | 553    | 93     | 25   |
| `administration/billable-units.md`                         | 529    | 0      | 5    |
| `observability/features/agent-graphs.md`                   | 517    | 0      | 2    |
| `prompt-and-skill-management/overview.md`                  | 512    | 0      | 1    |
| `evaluation/overview.md`                                   | 509    | 0      | 7    |
| `gateway/get-started/admin-setup.md`                       | 509    | 0      | 6    |
| `api-and-data-platform/features/agent-skill.md`            | 471    | 107    | 144  |
| `api-and-data-platform/features/cli.md`                    | 462    | 76     | 146  |
| `observability/features/web-callouts.md`                   | 448    | 13     | 0    |
| `observability/features/full-text-search.md`               | 399    | 18     | 2    |
| `skill-management/overview.md`                             | 374    | 58     | 1    |
| `gateway/features/analytics.md`                            | 360    | 0      | 4    |
| `evaluation/evaluation-methods/scores-via-ui.md`           | 340    | 0      | 7    |
| `prompt-management/overview.md`                            | 339    | 0      | 7    |
| `gateway/features/rest-api.md`                             | 338    | 0      | 6    |
| `prompt-management/features/composability.md`              | 312    | 9      | 3    |
| `observability/sdk/troubleshooting-and-faq.md`             | 308    | 0      | 1    |
| `evaluation/more/agentic-access.md`                        | 285    | 0      | 2    |
| `api-and-data-platform/overview.md`                        | 276    | 37     | 1    |
| `metrics/overview.md`                                      | 249    | 0      | 1    |
| `observability/features/agentic-access.md`                 | 243    | 0      | 3    |
| `administration/spend-alerts.md`                           | 230    | 0      | 1    |
| `observability/features/mcp-tracing.md`                    | 230    | 0      | 0    |
| `prompt-management/features/agentic-access.md`             | 226    | 0      | 3    |
| `api-and-data-platform/features/export-from-ui.md`         | 186    | 0      | 4    |
| `prompt-management/features/folders.md`                    | 153    | 0      | 0    |
| `prompt-management/features/n8n-node.md`                   | 127    | 0      | 0    |
| `evaluation/experiments/experiments-via-opentelemetry.md`  | 119    | 0      | 11   |
| `observability/sdk/upgrade-path.md`                        | 62     | 0      | 8    |

## B 档（18 篇）

| 源文件                                                        | 正文词 | 代码词 | 入链 |
| ------------------------------------------------------------- | ------ | ------ | ---- |
| `observability/features/tags.md`                              | 589    | 486    | 9    |
| `observability/features/environments.md`                      | 562    | 324    | 9    |
| `observability/features/metadata.md`                          | 530    | 512    | 8    |
| `prompt-management/features/config.md`                        | 515    | 461    | 1    |
| `prompt-management/features/caching.md`                       | 460    | 462    | 6    |
| `observability/features/releases-and-versioning.md`           | 435    | 287    | 2    |
| `observability/features/user-feedback.md`                     | 420    | 168    | 7    |
| `observability/features/log-levels.md`                        | 353    | 287    | 0    |
| `observability/features/corrections.md`                       | 350    | 189    | 2    |
| `observability/features/url.md`                               | 336    | 298    | 1    |
| `observability/features/sampling.md`                          | 334    | 240    | 0    |
| `observability/features/sessions.md`                          | 331    | 366    | 11   |
| `prompt-management/features/webhooks-slack-integrations.md`   | 331    | 278    | 3    |
| `observability/features/trace-ids-and-distributed-tracing.md` | 329    | 280    | 4    |
| `observability/features/users.md`                             | 308    | 365    | 10   |
| `prompt-management/features/variables.md`                     | 308    | 431    | 6    |
| `observability/features/queuing-batching.md`                  | 302    | 158    | 2    |
| `prompt-management/features/a-b-testing.md`                   | 291    | 195    | 1    |

## C 档：暂不翻译（16 篇）

| 源文件                                                  | 正文词 | 理由         |
| ------------------------------------------------------- | ------ | ------------ |
| `observability/sdk/upgrade-path/js-v5-to-v6.md`         | 1307   | 版本迁移指南 |
| `observability/sdk/upgrade-path/python-v4-to-v5.md`     | 1185   | 版本迁移指南 |
| `observability/sdk/upgrade-path/python-v2-to-v3.md`     | 1071   | 版本迁移指南 |
| `observability/features/topics.md`                      | 1066   | 代码为主     |
| `observability/sdk/upgrade-path/python-v3-to-v4.md`     | 885    | 版本迁移指南 |
| `observability/sdk/upgrade-path/js-v4-to-v5.md`         | 744    | 版本迁移指南 |
| `prompt-management/features/link-to-traces.md`          | 488    | 代码为主     |
| `observability/features/observation-types.md`           | 378    | 代码为主     |
| `observability/sdk/upgrade-path/js-v3-to-v4.md`         | 369    | 版本迁移指南 |
| `observability/troubleshooting-and-faq.md`              | 279    | 链接清单页   |
| `evaluation/more/troubleshooting-and-faq.md`            | 217    | 链接清单页   |
| `administration/troubleshooting-and-faq.md`             | 209    | 链接清单页   |
| `prompt-management/features/message-placeholders.md`    | 206    | 代码为主     |
| `gateway/troubleshooting-and-faq.md`                    | 202    | 链接清单页   |
| `prompt-management/features/guaranteed-availability.md` | 199    | 代码为主     |
| `prompt-management/troubleshooting-and-faq.md`          | 182    | 链接清单页   |

## D 档：不翻译（3 篇）

| 源文件      | 正文词 | 理由           |
| ----------- | ------ | -------------- |
| `v4.md`     | 537    | 落地页或公告页 |
| `demo.md`   | 262    | 落地页或公告页 |
| `ask-ai.md` | 87     | 落地页或公告页 |

## 执行批次

每批约 21 篇，每篇一个 subagent，并发执行。批内每篇完成即跑单篇校验，批次结束跑全量门禁。

### 第 1 批（21 篇）

- `evaluation/evaluation-methods/llm-as-a-judge.md`
- `api-and-data-platform/features/export-to-blob-storage.md`
- `observability/features/token-and-cost-tracking.md`
- `observability/sdk/advanced-features.md`
- `evaluation/evaluation-methods/scores-via-sdk.md`
- `observability/best-practices.md`
- `security-and-guardrails.md`
- `observability/sdk/overview.md`
- `evaluation/evaluation-methods/code-evaluators.md`
- `metrics/features/custom-dashboards.md`
- `evaluation/experiments/datasets.md`
- `observability/sdk/instrumentation.md`
- `observability/features/multi-modality.md`
- `administration/audit-logs.md`
- `evaluation/scores/score-analytics.md`
- `evaluation/experiments/experiments-ci-cd.md`
- `administration/llm-connection.md`
- `administration/rbac.md`
- `administration/authentication-and-sso.md`
- `administration/scim-and-org-api.md`
- `evaluation/get-started/offline.md`

### 第 2 批（21 篇）

- `gateway/features/models.md`
- `administration/data-deletion.md`
- `evaluation/experiments/experiments-via-sdk.md`
- `gateway/features/tracing.md`
- `observability/features/alerts.md`
- `prompt-management/get-started.md`
- `evaluation/experiments/experiments-via-ui.md`
- `evaluation/experiments/data-model.md`
- `observability/features/masking.md`
- `skill-management/get-started.md`
- `observability/features/filter-search-bar.md`
- `administration/data-retention.md`
- `observability/features/events-table-charts.md`
- `prompt-and-skill-management/concepts.md`
- `gateway/get-started/first-request.md`
- `skill-management/tracing.md`
- `api-and-data-platform/features/mcp-server.md`
- `observability/features/pulse.md`
- `evaluation/evaluation-methods/decision-models.md`
- `skill-management/version-control.md`
- `gateway/concepts.md`

### 第 3 批（21 篇）

- `prompt-management/features/prompt-version-control.md`
- `api-and-data-platform/features/halo.md`
- `evaluation/experiments/compare-experiments.md`
- `prompt-management/features/github-integration.md`
- `prompt-management/features/playground.md`
- `gateway/features/api-keys.md`
- `evaluation/get-started/online.md`
- `gateway/features/budgets.md`
- `roadmap.md`
- `observability/features/comments.md`
- `gateway/overview.md`
- `api-and-data-platform/features/query-via-sdk.md`
- `docs-mcp.md`
- `evaluation/scores/data-model.md`
- `observability/features/tags.md`
- `observability/features/environments.md`
- `evaluation/evaluation-methods/annotation-queues.md`
- `metrics/features/metrics-api.md`
- `observability/features/metadata.md`
- `administration/billable-units.md`
- `observability/features/agent-graphs.md`

### 第 4 批（21 篇）

- `prompt-management/features/config.md`
- `prompt-and-skill-management/overview.md`
- `evaluation/overview.md`
- `gateway/get-started/admin-setup.md`
- `api-and-data-platform/features/agent-skill.md`
- `api-and-data-platform/features/cli.md`
- `prompt-management/features/caching.md`
- `observability/features/web-callouts.md`
- `observability/features/releases-and-versioning.md`
- `observability/features/user-feedback.md`
- `observability/features/full-text-search.md`
- `skill-management/overview.md`
- `gateway/features/analytics.md`
- `observability/features/log-levels.md`
- `observability/features/corrections.md`
- `evaluation/evaluation-methods/scores-via-ui.md`
- `prompt-management/overview.md`
- `gateway/features/rest-api.md`
- `observability/features/url.md`
- `observability/features/sampling.md`
- `observability/features/sessions.md`

### 第 5 批（20 篇）

- `prompt-management/features/webhooks-slack-integrations.md`
- `observability/features/trace-ids-and-distributed-tracing.md`
- `prompt-management/features/composability.md`
- `observability/sdk/troubleshooting-and-faq.md`
- `observability/features/users.md`
- `prompt-management/features/variables.md`
- `observability/features/queuing-batching.md`
- `prompt-management/features/a-b-testing.md`
- `evaluation/more/agentic-access.md`
- `api-and-data-platform/overview.md`
- `metrics/overview.md`
- `observability/features/agentic-access.md`
- `administration/spend-alerts.md`
- `observability/features/mcp-tracing.md`
- `prompt-management/features/agentic-access.md`
- `api-and-data-platform/features/export-from-ui.md`
- `prompt-management/features/folders.md`
- `prompt-management/features/n8n-node.md`
- `evaluation/experiments/experiments-via-opentelemetry.md`
- `observability/sdk/upgrade-path.md`
