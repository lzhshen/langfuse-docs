---
title: 数据保留
description: 配置项目的数据保留策略，并了解追踪、Halo 会话、审计日志、数据集条目、实验结果与媒体会发生什么。
sidebarTitle: 数据保留
---

# 数据保留

**该功能在哪里可用？**

| 套餐        | 可用性 |
| ----------- | ------ |
| Hobby       | 不可用 |
| Core        | 不可用 |
| Pro         | 可用   |
| Enterprise  | 可用   |
| Self Hosted | 企业版 |

借助 Langfuse 的数据保留功能，你可以控制事件数据（追踪、观测、评分与媒体资源）在 Langfuse 中保存多久。

同一套项目保留策略也适用于 [Halo](https://langfuse.com/docs/api-and-data-platform/features/halo) 会话，判断依据是每个会话的最后更新时间。

**项目数据保留不会删除审计日志或数据集条目。** 如果你把一条追踪添加到数据集，原始追踪过期后，已保存的数据集条目仍然可用。把追踪添加到数据集并不能让该追踪免于删除。

## 配置

数据保留在项目级别配置，可设置的天数最小为 3 天。
项目所有者和管理员可以在 **Project Settings → Data Retention** 中修改该设置。

如果没有保留策略，Langfuse 不会自动删除事件数据
（追踪、观测、评分与媒体资源）。在自托管实例上，
数据默认永久保存。在 Langfuse Cloud 上，每个套餐都包含
一个数据访问窗口（Hobby：30 天，Core：90 天，Pro 与 Enterprise：3
年）。数据访问窗口限制的是你能查看多少历史，但
并不删除数据。详见[数据访问与
数据保留](https://langfuse.com/faq/all/data-access-vs-data-retention)的区别。

_[视频：设置数据保留](https://static.langfuse.com/docs-videos/data-retention.mp4)：Project Settings > General > Data Retention。输入 30 并点击“Save”，该项目此后会保留数据 30 天。_

数据保留也可以通过[组织管理 API](https://langfuse.com/docs/administration/scim-and-org-api) 配置。

保留策略是每个项目各自的设置。不存在组织级或团队级的保留策略：若要在多个项目上应用同一窗口，需要在每个项目上分别设置，可以在 UI 中设置，也可以通过组织管理 API 设置。在自托管实例上，`LANGFUSE_INIT_PROJECT_RETENTION` 用于设置启动时创建的项目的保留策略。

## 详情

Langfuse 会删除超过所配置保留期的追踪、观测、评分与媒体资源。与已保存的数据集条目关联的媒体不在删除范围内（见[数据集媒体](#数据集媒体)）。

在 Langfuse Cloud 上，后台任务全天检查过期的追踪、观测与评分，大约每小时一次。媒体清理单独运行。在自托管实例上，保留清理默认每天运行一次。在 30 天策略下，一条追踪的时间戳只要超过 30 天，就进入可删除状态。实际删除时间会有波动。

我们按实体使用以下属性判断其是否超出保留窗口：

- **追踪**：`timestamp`
- **观测**：`start_time`
- **评分**：`timestamp`
- **媒体资源**：`created_at`

已删除的资源无法恢复。如果你需要在保留窗口之外保存数据，可以设置 [Blob Storage 导出](https://langfuse.com/docs/api-and-data-platform/features/export-to-blob-storage)，按周期自动把追踪、观测与评分同步到 S3、GCS 或 Azure。

## 项目保留会删除什么？

| 数据                         | 项目保留的影响                                                             |
| ---------------------------- | -------------------------------------------------------------------------- |
| 追踪、观测与评分             | 超出保留窗口时被删除，包括关联到数据集或实验的那些。                       |
| Halo 会话                    | 依据最后更新时间被删除，其运行与事件一并删除。见 [Halo 会话](#halo-会话)。 |
| 审计日志                     | 不受项目保留影响。                                                         |
| 数据集与数据集条目           | 不受影响。已保存的输入、期望输出与元数据仍然可用。                         |
| 数据集实验与数据集实验条目   | 记录仍然保留，但其关联的实验追踪、观测与评分可能过期。                     |
| 存储在 Langfuse 中的媒体资源 | 过期时被删除，与已保存的数据集条目关联的除外。                             |

### Halo 会话

当 Halo 会话的最后更新（`updated_at`）超出项目的保留窗口时，会话就会过期。如果没有项目保留策略，保留机制不会自动删除会话。

会话清理与事件数据清理分开运行。删除是异步的：带有未完成运行的会话会被保留，直到这些运行结束或被协调处理，并且运行专用的 MCP API 密钥必须先吊销才能删除。删除会话会同时删除其运行与事件，且无法撤销。

停用 Halo 不会暂停会话保留。关于工作进程控制与许可要求，见[自托管 Halo 保留](https://langfuse.com/self-hosting/configuration/halo#conversation-retention)。

### 如果我把追踪添加到数据集，数据集条目会被删除吗？

**不会。** 当你从追踪视图把一条追踪或观测添加到[数据集](https://langfuse.com/docs/evaluation/experiments/datasets)时，Langfuse 会把选中的输入、期望输出与元数据保存为一个独立的数据集条目。它还会保存一个指向源追踪或观测的引用。

例如，在 **30 天保留** 下，源追踪超出保留窗口并被清理删除之后：

- 该数据集条目及其保存的数据仍然可用于后续实验。
- 源链接指向一条已被删除的追踪。你无法再通过该链接查看原始追踪的[观测](https://langfuse.com/docs/observability/data-model#observations-traces-and-sessions)、时间或其他细节。

把一条较早的追踪添加到数据集不会重置该追踪的保留窗口。

### 实验结果会怎样？

由实验产生的追踪、观测与评分同样遵循项目的保留策略。数据集实验与实验条目记录不会保留这些关联数据：一旦它们过期，对应的追踪细节与评分就不再可用，尽管实验记录仍然存在。

### 数据集媒体

与已保存的数据集条目关联的、由 Langfuse 管理的媒体不在保留删除范围内，原始追踪过期时也是如此。关于如何把媒体与数据集条目一起保存，见[多模态数据集条目](https://langfuse.com/docs/evaluation/experiments/datasets#multi-modal-dataset-items)。

外部 URL 是指向别处托管的文件的引用。把外部 URL 保存到数据集条目并不会把文件复制进 Langfuse，也不保证它一直可用；它的可用性取决于外部主机。

## 自托管实例

要在自托管环境中使用数据保留功能，你需要在所有存储桶上为 Langfuse 的 IAM 角色授予 `s3:DeleteObject`（见 [Blob Storage（S3）文档](https://langfuse.com/self-hosting/deployment/infrastructure/blobstorage)）。
注意，Langfuse 只在 API 端发出删除语句。
如果你使用带版本的存储桶，删除标记与非当前版本需要手动删除，或通过生命周期规则删除。
