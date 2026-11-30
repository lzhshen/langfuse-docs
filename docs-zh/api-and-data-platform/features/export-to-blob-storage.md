---
title: 导出到 Blob 存储
description: 将增强后的观测、评分以及旧版追踪与观测导出到 Blob 存储，例如 S3、GCS 或 Azure Blob Storage。
sidebarTitle: 导出到 Blob 存储
---

# 导出到 Blob 存储

**这个功能在哪里可用？**

| 方案        | 可用性              |
| ----------- | ------------------- |
| Hobby       | 不可用              |
| Core        | 不可用              |
| Pro         | 需要 Teams 附加组件 |
| Enterprise  | 可用                |
| Self Hosted | 可用                |

## 概述

按每 20 分钟、每小时、每天或每周的计划，把导出任务写入 Amazon S3、兼容 S3 的存储、Google Cloud Storage 或 Azure Blob Storage。

## 配置导出

### 创建集成

1. 打开 **Project Settings > Integrations > Blob Storage**。
2. 选择你的提供商，填入其存储桶、路径和凭证。使用只授权到导出路径的专用凭证（见[授予存储桶访问权限](#授予存储桶访问权限)）。自托管用户可以在 [blob 存储部署页面](https://langfuse.com/self-hosting/deployment/infrastructure/blobstorage) 找到各厂商的存储桶与凭证配置说明。
3. 选择文件格式、调度频率、导出模式和字段组。
4. 启用该集成并保存。首次运行会在稍后开始。

![Blob 存储集成配置](https://langfuse.com/images/docs/blob-storage.png)

<span id="export-modes" />

| 设置             | 选项与行为                                                                                                                                                                                                                                            |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 提供商与访问方式 | **Amazon S3**、**S3 Compatible Storage**、**Azure Blob Storage** 或 **Google Cloud Storage**。Google Cloud Storage 使用服务账号 JSON 密钥；你也可以把它作为 S3 Compatible Storage 连接，端点填 `https://storage.googleapis.com`，并使用 HMAC 密钥对。 |
| 格式             | Parquet（默认）、CSV、JSON 或 JSONL。文本格式可以做 gzip 压缩；Parquet 使用自身的编码与压缩。                                                                                                                                                         |
| 调度             | 每 20 分钟、每小时、每天或每周。每次运行导出一个时间窗口。                                                                                                                                                                                            |
| 导出模式         | **Full history** 从项目最早的数据开始；**From setup date** 从启用集成时开始；**From custom date** 从选定的日期开始。更改此设置会重置同步位置，并从该位置重新扫描。                                                                                    |

<span id="monitor-and-reconfigure" /><span id="export-status" />

集成设置页面会显示状态徽标：

| 徽标         | 含义                               |
| ------------ | ---------------------------------- |
| **Active**   | 已启用且已同步；下一次运行已排期。 |
| **Running**  | 运行正在进行中。                   |
| **Queued**   | 运行已到期，正在等待。             |
| **Pending**  | 已启用但尚未运行。                 |
| **Disabled** | 已关闭。                           |
| **Error**    | 上次运行失败；会显示消息和时间戳。 |

<span id="file-formats" />

**Parquet 说明**

- 观测文件不包含 `input_price`、`output_price` 和 `total_price`。请改用 `cost_details` 和 `total_cost`；trace 和 score 字段不受影响。
- 在低于 25.11 的自托管 ClickHouse 上，请升级 ClickHouse，或改用 CSV、JSON 或 JSONL，因为不完整的 Parquet 输出可能不会被报告。

保存前使用 **Validate** 检查 Langfuse 能否用提供的凭证访问目标。随后集成会把所有输出写入配置的前缀之下，不会改动存储桶中的其他对象。

Langfuse 使用以下结构把导出写入你的存储桶：

```text
{prefix}{project-id}/
├── observations_v2/
│   └── {timestamp}.{parquet|json|jsonl|csv}[.gz]
├── scores/
│   └── {timestamp}.{parquet|json|jsonl|csv}[.gz]
└── manifests/
    └── {timestamp}.json
```

### 授予存储桶访问权限

为导出创建专用身份（IAM 用户或服务账号），并只授予下面的权限。不要复用能访问其他存储桶或数据的凭证。

Langfuse 会把所有内容（包括 **Validate** 测试文件）写在配置的前缀之下，因此你可以把访问范围限制在该前缀。前缀必须以 `/` 结尾（例如 `langfuse/`）。如果留空，就把访问范围限定为整个存储桶。

| 权限         | 是否必需            | 用途                                                                               |
| ------------ | ------------------- | ---------------------------------------------------------------------------------- |
| 写入对象     | 是                  | 数据文件、清单（manifest）以及 **Validate** 测试文件。大文件在 S3 上使用分片上传。 |
| 中止分片上传 | 推荐                | 上传失败后清理不完整的分片。                                                       |
| 删除对象     | 推荐；在 GCS 上必需 | 项目切换到增强数据后，从 `{prefix}{project-id}/` 删除旧版导出的弃用提示文件。      |

Langfuse 从不列出或读取存储桶，因此不需要读权限。缺少推荐权限时，导出仍会运行；中止或删除失败会被记录并跳过。

**Amazon S3**

为本导出创建一个只用于该目的的 IAM 用户，并把下面的策略作为内联策略附加。替换 `YOUR_BUCKET` 和 `YOUR_PREFIX/`；如果前缀为空，使用 `arn:aws:s3:::YOUR_BUCKET/*`：

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "LangfuseBlobExport",
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:AbortMultipartUpload",
        "s3:DeleteObject"
      ],
      "Resource": "arn:aws:s3:::YOUR_BUCKET/YOUR_PREFIX/*"
    }
  ]
}
```

- `s3:PutObject` 也涵盖分片操作 `CreateMultipartUpload`、`UploadPart` 和 `CompleteMultipartUpload`。
- 如果存储桶使用客户管理的 KMS 密钥做默认加密，还需在该密钥上授予 `kms:GenerateDataKey` 和 `kms:Decrypt`。分片上传需要这两项。

**仅自托管：** 你可以把访问密钥字段留空，以 Langfuse 运行所用的 IAM 角色执行导出（见 [blob 存储部署页面](https://langfuse.com/self-hosting/deployment/infrastructure/blobstorage)）。这不符合最小权限原则：该角色还能读写平台的事件、媒体和批量导出存储桶，任何能配置该集成的项目成员都可以把导出指向该角色可达的任意存储桶。除非部署上的每个项目都可信，否则优先使用专用 IAM 用户。

**Google Cloud Storage**

1. 创建专用服务账号和一个包含以下权限的自定义角色：
   - `storage.objects.create`
   - `storage.objects.delete`：覆盖对象时也需要，运行失败后重试就会发生覆盖。
   - `storage.multipartUploads.create` 和 `storage.multipartUploads.abort`：仅当通过 S3 Compatible Storage 使用 HMAC 密钥连接时需要，这种方式使用分片上传。
2. 在存储桶上（而不是项目上）授予该角色。要把服务账号限制在前缀内，请给绑定添加 [IAM 条件](https://cloud.google.com/storage/docs/access-control/iam#conditions)（需要[统一存储桶级访问权限](https://cloud.google.com/storage/docs/uniform-bucket-level-access)）：

   ```text
   resource.name.startsWith("projects/_/buckets/YOUR_BUCKET/objects/YOUR_PREFIX/")
   ```

3. 为该服务账号创建 JSON 密钥，并粘贴到集成中。如果通过 S3 Compatible Storage 连接，则改为给同一服务账号创建 [HMAC 密钥](https://cloud.google.com/storage/docs/authentication/hmackeys)。

**仅自托管：** 你也可以启用 **Use Application Default Credentials (ADC)**，以部署自身的服务账号执行导出。在你要使用的每个存储桶上给它授予上面的角色，并由运维人员在 `LANGFUSE_BLOB_STORAGE_GCS_ALLOWED_BUCKETS` 中列出这些存储桶（见 [blob 存储部署页面](https://langfuse.com/self-hosting/deployment/infrastructure/blobstorage#gcs-export-credentials)）。该服务账号与部署的其他部分共用，不是专用身份。

**Azure Blob Storage**

Azure 集成使用存储账号名和账号密钥认证。账号密钥授予对存储账号中每个容器的完全访问权限，无法限定到某个容器或前缀。要限制其影响范围，请创建只存放导出容器的专用存储账号。容器不存在时，Langfuse 会自动创建。

### 使用 IAM 角色认证

**这个功能在哪里可用？**

| 方案        | 可用性             |
| ----------- | ------------------ |
| Hobby       | 不可用             |
| Core        | 不可用             |
| Pro         | 不可用             |
| Enterprise  | 可用               |
| Self Hosted | Enterprise Edition |

对 Amazon S3，Langfuse 可以扮演你 AWS 账号中的 IAM 角色，而不用保存访问密钥。Langfuse 通过自身的跨账号角色扮演你的角色，并传入该集成独有的外部 ID。访问密钥仍然受支持，并且是默认方式。[外部媒体存储](https://langfuse.com/docs/observability/features/multi-modality#external-s3-media-iam-role) 也提供同样的选项。

要通过[公共 API](#通过-api-配置)配置导出，把 `authType` 设为 `ROLE_ARN` 并提供 `roleArn`。响应中会包含 `crossAccountRoleArn` 和 `externalId`，把它们加入你角色的信任策略。

在自托管部署上，运维人员必须先
[把`LANGFUSE_CROSS_ACCOUNT_ROLE_ARN`](https://langfuse.com/self-hosting/configuration#cross-account-role)
设置为 Langfuse 在扮演你的角色之前所使用的角色。没有它，
Langfuse 无法使用 IAM 角色认证。

### 字段选择

字段组决定观测文件和 score 文件中出现哪些列。

**观测**

新建的集成会选中全部 11 个观测字段组。`core` 是必需的；关闭其他组可以减小文件体积，或省略敏感数据。

| 组              | 字段                                                                                                                                |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `core`          | `end_time`, `id`, `parent_observation_id`, `project_id`, `start_time`, `trace_id`, `type`                                           |
| `basic`         | `bookmarked`, `environment`, `is_root_observation`, `level`, `name`, `public`, `session_id`, `status_message`, `user_id`, `version` |
| `time`          | `completion_start_time`, `created_at`, `updated_at`                                                                                 |
| `io`            | `input`, `output`                                                                                                                   |
| `metadata`      | `metadata`                                                                                                                          |
| `model`         | `input_price`, `model_id`, `model_parameters`, `output_price`, `provided_model_name`, `total_price`                                 |
| `usage`         | `cost_details`, `total_cost`, `usage_details`, `usage_pricing_tier_id`, `usage_pricing_tier_name`                                   |
| `prompt`        | `prompt_id`, `prompt_name`, `prompt_version`                                                                                        |
| `metrics`       | `latency`, `time_to_first_token`                                                                                                    |
| `trace_context` | `release`, `tags`, `trace_name`                                                                                                     |
| `tools`         | `tool_call_names`, `tool_calls`, `tool_definitions`                                                                                 |

更改只影响后续导出。类型与说明见[观测字段参考](#enriched-observations)。

**评分**

评分总是连同其核心列一起导出，在设置中显示为锁定的 **Core** 组。评分字段组是可选的，会在核心列之上追加列。它们默认从不被选中，新建集成时也是如此。

| 组                 | 字段                                                                                                                                                                                                        |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Core（始终包含）   | `id`, `timestamp`, `project_id`, `environment`, `trace_id`, `observation_id`, `session_id`, `dataset_run_id`, `name`, `value`, `source`, `comment`, `data_type`, `string_value`, `created_at`, `updated_at` |
| `score_metadata`   | `metadata`                                                                                                                                                                                                  |
| `score_provenance` | `author_user_id`, `config_id`, `queue_id`, `evaluator_id`, `evaluation_rule_id`, `execution_trace_id`                                                                                                       |

组列追加在核心列之后。更改只影响后续导出。类型与说明见[评分字段参考](#scores)。

### 通过 API 配置

使用公共端点读取或更新该集成：

```http
GET /api/public/integrations/blob-storage
PUT /api/public/integrations/blob-storage
```

在 `PUT` 时，`exportFieldGroups` 必须包含 `core`；省略该属性则保留当前选择。把 `score_metadata` 或 `score_provenance` 加入同一列表即可导出可选的评分列。`compressed` 仅对 CSV、JSON 和 JSONL 生效。

关于认证、提供商设置和完整 schema，见 [REST API 参考](https://api.reference.langfuse.com/#tag/blobstorageintegrations)。

## 处理导出

把每次运行的清单（manifest）作为工作单元。

### 判断导出是否完成

只有清单出现在 `{prefix}{project-id}/manifests/{timestamp}.json` 时，运行才算完成。Langfuse 会在每个数据文件都上传成功后写入它。

如果上传失败，就不会写清单。该运行会被重试，相同键下的数据对象会被覆盖。

清单出现后：

1. 读取 `files[]`。
2. 获取 `files[].key` 中的每个完整对象键。不要自己推导文件名，也不要列出表目录。
3. 按 ID 去重记录，因为相邻的导出窗口共享一个包含边界。

| 字段                     | 用途                                                     |
| ------------------------ | -------------------------------------------------------- |
| `window`                 | 该运行的 `minTimestamp` 和 `maxTimestamp`（包含边界）    |
| `exportSource`, `tables` | 导出源与包含的表                                         |
| `files[]`                | 每个数据文件的对象键、表、格式、压缩方式、上传大小和行数 |

对 Parquet，`files[].rowCount` 为 `null`；需要行数时请查看文件元数据。忽略未知的清单字段，这样新增字段不会破坏你的解析器。

### 触发你的流水线

订阅带 `{prefix}{project-id}/manifests/` 过滤条件的新建对象事件，然后获取清单并处理每个 `files[].key`。

- **Amazon S3：** [S3 事件通知](https://docs.aws.amazon.com/AmazonS3/latest/userguide/EventNotifications.html) 或 [EventBridge](https://docs.aws.amazon.com/AmazonS3/latest/userguide/EventBridge.html)
- **Google Cloud Storage：** 针对 `OBJECT_FINALIZE` 的 [Pub/Sub 通知](https://cloud.google.com/storage/docs/pubsub-notifications)
- **Azure Blob Storage：** 针对 `Microsoft.Storage.BlobCreated` 的 [Event Grid](https://learn.microsoft.com/en-us/azure/storage/blobs/storage-blob-event-overview)
- **MinIO：** [存储桶通知](https://min.io/docs/minio/linux/administration/monitoring/bucket-notifications.html)
- **Backblaze B2：** [事件通知](https://www.backblaze.com/docs/cloud-storage-event-notifications)

如果你的 S3 兼容提供商没有新建对象事件，请轮询清单前缀，并记录已处理的最新键。清单名称按导出时间戳排序。

让清单处理保持幂等。提供商事件可能重复投递，追赶运行时也可能在短时间内生成多个清单。

## 升级旧版导出

如果你的集成使用 **Traces and observations
(legacy)**，或你的存储桶会收到 `traces/` 和 `observations/` 文件，请完成这次升级。在
Langfuse Cloud 上，剩余的旧版导出会在 2026 年 11 月 16 日（2026-11-16）切换。在自托管 v4 上，服务器切换到 `events_only` 后，旧版数据源就停止产生数据。

### 导出数据的变化

旧版数据源把观测数据写入 `observations/`，把 trace 上下文写入单独的 `traces/` 文件，使用方按 `trace_id` 关联它们。增强数据源只写一个 `observations_v2/` 文件，其中每行观测已经带上自己的 trace 上下文。

[字段组](#字段选择)在两个观测文件中都用于选择列。旧版 `observations/` 文件中有三个组包含的字段更少，其余组完全相同：

| 组              | `observations_v2/`                                                                                                                  | `observations/`                                                 |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `basic`         | `bookmarked`, `environment`, `is_root_observation`, `level`, `name`, `public`, `session_id`, `status_message`, `user_id`, `version` | `environment`, `level`, `name`, `status_message`, `version`     |
| `usage`         | `cost_details`, `total_cost`, `usage_details`, `usage_pricing_tier_id`, `usage_pricing_tier_name`                                   | 相同，但不含 `usage_pricing_tier_id`                            |
| `trace_context` | `release`, `tags`, `trace_name`                                                                                                     | 无效果；这些字段在 `traces/` 文件中（`trace_name` 对应 `name`） |

`traces/` 文件本身使用固定 schema，字段组对它不生效。它 trace 级的 `input`、`output`、`metadata`、`timestamp` 和 `version` 在 `observations_v2/` 中没有直接对应项，后者中同名字段存放的是观测级数据。

要查看每个文件的每一列，见[旧版字段参考](#legacy-export-paths)。

### 切换到增强型观测

大多数集成在使用方支持增强布局后就可以直接切换：

在自托管 Langfuse v4 上，先[把服务器切换到 `dual` 写入模式](https://langfuse.com/self-hosting/upgrade/upgrade-guides/upgrade-v3-to-v4#step-3)并[完成历史数据迁移](https://langfuse.com/self-hosting/upgrade/upgrade-guides/upgrade-v3-to-v4#historic-data)。

增强导出源要求部署写入 v4 事件表，因此只有在 `legacy` 写入模式下不可用。旧版导出源在 `events_only` 模式下不可用，而后者是默认值。请在服务器 [切换到 `events_only`](https://langfuse.com/self-hosting/upgrade/upgrade-guides/upgrade-v3-to-v4#cutover) 之前完成集成切换。

1. **准备新的使用方。** 处理 `observations_v2/` 和 `scores/`，来源是每个清单的 `files[].key`。使用[增强字段参考](#enriched-observations)。
2. **切换导出。** 选择 **Enriched observations (recommended)**。
3. **验证并下线旧版。** 用新的使用方处理下一个完成的导出。成功后，下线读取 `traces/` 和 `observations/` 的使用方。

**可选：在切换期间保留两种布局。**

如果你的流水线不能容忍切换空档，可以在第 1 步之后暂时选择 **Traces and observations (legacy) and enriched observations**。

这只会为后续窗口写入 `observations/` 和 `observations_v2/`；不会回填更早的导出。让两个使用方同时运行，直到新的一个验证通过，然后继续第 2 步。

不要把两种观测布局加载到同一个生产数据集。如果该选项不可用，请查看[导出兼容性矩阵](https://langfuse.com/docs/compatibility#filter-exports)。

**切换检查**

- **所有部署：** 切换后 `traces/` 和 `observations/` 不再收到文件，包括空文件。请把 `manifests/` 作为运行完成的信号。
- **Langfuse Cloud：** 处理导出时忽略 `DEPRECATION_NOTICE.txt`；它不属于任何一次运行。
- **自托管 Langfuse v4：** `dual` 是唯一可以同时选择两种布局的写入模式，因此上面的可选双布局验证需要它。

<span id="blob-storage-export-field-reference" />

## 导出字段参考

每个导出文件的字段名和类型。类型与 JSON 和 JSONL 输出一致。时间戳使用 UTC 的 `YYYY-MM-DD HH:MM:SS.ffffff`。下面每个 schema 都各自折叠，打开你需要的文件即可。

<span id="export-sources" />

| 文件               | 何时导出         | Schema                               |
| ------------------ | ---------------- | ------------------------------------ |
| `observations_v2/` | 当前的增强导出   | [增强型观测](#enriched-observations) |
| `scores/`          | 每次导出         | [评分](#scores)                      |
| `traces/`          | 已弃用的旧版导出 | [旧版导出](#legacy-export-paths)     |
| `observations/`    | 已弃用的旧版导出 | [旧版导出](#legacy-export-paths)     |

<details>
<summary>**增强型观测** — `observations_v2/`</summary>

<span id="enriched-observations" />

每行代表一个观测，并包含它的 trace 上下文。只出现[选中的字段组](#字段选择)；`core` 始终包含。

| 字段                      | 类型                       | 说明                                                                                                                      |
| ------------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `id`                      | string                     | 唯一的观测标识符。                                                                                                        |
| `trace_id`                | string                     | 相关观测与评分共享的 trace 标识符。                                                                                       |
| `project_id`              | string                     | Langfuse 项目标识符。                                                                                                     |
| `environment`             | string                     | 环境标签。                                                                                                                |
| `type`                    | string                     | 观测类型：`SPAN`、`GENERATION`、`EVENT`、`AGENT`、`TOOL`、`CHAIN`、`RETRIEVER`、`EVALUATOR`、`EMBEDDING` 或 `GUARDRAIL`。 |
| `parent_observation_id`   | string                     | 父观测标识符；根观测为空。                                                                                                |
| `is_root_observation`     | boolean                    | 该观测是否为逻辑根。                                                                                                      |
| `start_time`              | string (timestamp)         | 观测开始时间。                                                                                                            |
| `end_time`                | string (timestamp) 或 null | 观测结束时间。                                                                                                            |
| `name`                    | string                     | 用户定义的观测名称。                                                                                                      |
| `metadata`                | object                     | 用户提供的观测元数据。                                                                                                    |
| `level`                   | string                     | `DEBUG`、`DEFAULT`、`WARNING` 或 `ERROR`。                                                                                |
| `status_message`          | string                     | 状态或错误消息。                                                                                                          |
| `version`                 | string                     | 用户定义的版本。                                                                                                          |
| `input`                   | string                     | 观测输入；可以是纯文本或 JSON。                                                                                           |
| `output`                  | string                     | 观测输出；可以是纯文本或 JSON。                                                                                           |
| `provided_model_name`     | string                     | 由 SDK 或用户提供的模型名称。                                                                                             |
| `model_parameters`        | string                     | 以 JSON 编码的模型参数。                                                                                                  |
| `usage_details`           | object (string → integer)  | 按类别统计的 token 用量，例如 `input`、`output` 和 `total`。                                                              |
| `cost_details`            | object (string → number)   | 按类别统计的成本，单位为 USD。                                                                                            |
| `completion_start_time`   | string (timestamp) 或 null | 生成第一个流式 token 的时间。                                                                                             |
| `prompt_name`             | string                     | Langfuse 提示词名称。                                                                                                     |
| `prompt_version`          | integer 或 null            | Langfuse 提示词版本。                                                                                                     |
| `total_cost`              | number                     | 观测总成本，单位为 USD；未记录成本时为 `0`。                                                                              |
| `latency`                 | number 或 null             | 以秒为单位的时长。                                                                                                        |
| `time_to_first_token`     | number 或 null             | 首个 token 的时间，单位为秒。                                                                                             |
| `model_id`                | string                     | 匹配到的 Langfuse 模型定义标识符。                                                                                        |
| `created_at`              | string (timestamp)         | 行的创建时间。                                                                                                            |
| `updated_at`              | string (timestamp)         | 行的最后更新时间。                                                                                                        |
| `prompt_id`               | string                     | Langfuse 提示词标识符。                                                                                                   |
| `tool_calls`              | array of strings           | 以 JSON 字符串编码的工具调用。                                                                                            |
| `tool_call_names`         | array of strings           | 被调用工具的名称。                                                                                                        |
| `tool_definitions`        | object                     | 提供给模型的工具或函数 schema。                                                                                           |
| `usage_pricing_tier_id`   | string 或 null             | 用于成本计算的价格层级标识符。                                                                                            |
| `usage_pricing_tier_name` | string 或 null             | 用于成本计算的价格层级名称。                                                                                              |
| `input_price`             | string 或 null             | 匹配到的单位输入价格；Parquet 中省略。                                                                                    |
| `output_price`            | string 或 null             | 匹配到的单位输出价格；Parquet 中省略。                                                                                    |
| `total_price`             | string 或 null             | 匹配到的每次调用固定价格；Parquet 中省略。                                                                                |
| `user_id`                 | string                     | 来自 trace 的最终用户标识符。                                                                                             |
| `session_id`              | string                     | 来自 trace 的会话标识符。                                                                                                 |
| `trace_name`              | string                     | trace 名称。                                                                                                              |
| `tags`                    | array of strings           | trace 标签。                                                                                                              |
| `release`                 | string                     | trace 发布版本。                                                                                                          |
| `bookmarked`              | boolean                    | 该 trace 是否被标记。                                                                                                     |
| `public`                  | boolean                    | 该 trace 是否公开。                                                                                                       |

2026-04-01 及之后创建的集成以秒为单位导出 `latency` 和
`time_to_first_token`。更早的集成出于向后兼容仍以毫秒为单位
导出这些字段。

</details>

<details>
<summary>**评分** — `scores/`</summary>

<span id="scores" />

评分总是被导出。前十六个字段始终包含；其余字段仅在选择其[评分字段组](#字段选择)时出现。数据类型为 `NUMERIC`、`BOOLEAN`、`CATEGORICAL` 或 `TEXT` 的评分会被导出；[修正](https://langfuse.com/docs/observability/features/corrections)（数据类型 `CORRECTION`）不会被导出。

| 字段                 | 类型                     | 说明                                                                                                            |
| -------------------- | ------------------------ | --------------------------------------------------------------------------------------------------------------- |
| `id`                 | string                   | 唯一的评分标识符。                                                                                              |
| `timestamp`          | string (timestamp)       | 评分创建时间。                                                                                                  |
| `project_id`         | string                   | Langfuse 项目标识符。                                                                                           |
| `environment`        | string                   | 环境标签。                                                                                                      |
| `trace_id`           | string 或 null           | 关联的 trace 标识符。                                                                                           |
| `observation_id`     | string 或 null           | 关联的观测标识符。                                                                                              |
| `session_id`         | string 或 null           | 关联的会话标识符。                                                                                              |
| `dataset_run_id`     | string 或 null           | 关联的数据集实验标识符。                                                                                        |
| `name`               | string                   | 评分名称。                                                                                                      |
| `value`              | number                   | 数值；`TEXT` 类型的评分使用 `0`。                                                                               |
| `source`             | string                   | `API`、`ANNOTATION` 或 `EVAL`。                                                                                 |
| `comment`            | string 或 null           | 可选的评论或评估器推理。                                                                                        |
| `data_type`          | string                   | `NUMERIC`、`BOOLEAN`、`CATEGORICAL` 或 `TEXT`。                                                                 |
| `string_value`       | string 或 null           | 类别标签或文本值；数值评分时为 null。                                                                           |
| `created_at`         | string (timestamp)       | 行的创建时间。                                                                                                  |
| `updated_at`         | string (timestamp)       | 行的最后更新时间。                                                                                              |
| `metadata`           | object (string → string) | 用户提供的评分元数据。组：`score_metadata`。                                                                    |
| `author_user_id`     | string 或 null           | 创建该评分的 Langfuse 用户，例如在标注中。组：`score_provenance`。                                              |
| `config_id`          | string 或 null           | [评分配置](https://langfuse.com/docs/evaluation/scores/data-model#score-config)标识符。组：`score_provenance`。 |
| `queue_id`           | string 或 null           | 标注队列标识符。组：`score_provenance`。                                                                        |
| `evaluator_id`       | string                   | 评估器标识符；非评估器创建的评分为空。组：`score_provenance`。                                                  |
| `evaluation_rule_id` | string                   | 评估规则标识符；非评估器创建的评分为空。组：`score_provenance`。                                                |
| `execution_trace_id` | string 或 null           | 生成该评分的 LLM-as-a-Judge 执行的 trace。组：`score_provenance`。                                              |

</details>

<details>
<summary>**旧版导出** — `traces/` 和 `observations/`</summary>

<span id="legacy-export-paths" />

旧版导出已弃用。它们把 trace 上下文拆到 `traces/`，把观测数据拆到 `observations/`；使用方按 `trace_id` 关联两者。改动使用方之前，见[升级旧版导出](#升级旧版导出)。

<span id="traces" />

### Trace 文件（`traces/`）

trace 文件使用固定 schema；字段组对它不生效。

| 字段          | 类型               | 说明                    |
| ------------- | ------------------ | ----------------------- |
| `id`          | string             | 唯一的 trace 标识符。   |
| `timestamp`   | string (timestamp) | trace 创建时间。        |
| `name`        | string             | 用户定义的 trace 名称。 |
| `environment` | string             | 环境标签。              |
| `project_id`  | string             | Langfuse 项目标识符。   |
| `metadata`    | object             | trace 元数据。          |
| `user_id`     | string 或 null     | 最终用户标识符。        |
| `session_id`  | string 或 null     | 会话标识符。            |
| `release`     | string 或 null     | 应用发布版本。          |
| `version`     | string 或 null     | 用户定义的版本。        |
| `public`      | boolean            | 该 trace 是否公开。     |
| `bookmarked`  | boolean            | 该 trace 是否被标记。   |
| `tags`        | array of strings   | trace 标签。            |
| `input`       | string 或 null     | trace 输入。            |
| `output`      | string 或 null     | trace 输出。            |
| `created_at`  | string (timestamp) | 行的创建时间。          |
| `updated_at`  | string (timestamp) | 行的最后更新时间。      |

旧版 trace 级的 `input`、`output`、`metadata`、`timestamp` 和 `version` 在 `observations_v2/` 中没有直接对应项。其中的同名字段存放的是观测级数据，而非 trace 级数据。

<span id="traces-derived-fields" />

trace 文件不包含 `total_cost`、`latency`、`observations`、`scores` 或 `html_path`。

<span id="observations" />

### 观测文件（`observations/`）

<span id="enriched-vs-legacy-differences" />

每行代表一个不带 trace 上下文的观测；把 `trace_id` 与 `traces/` 文件关联即可补上上下文。只出现[选中的字段组](#字段选择)；`core` 始终包含。

| 字段                      | 类型                       | 说明                                                                                                                      |
| ------------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `id`                      | string                     | 唯一的观测标识符。                                                                                                        |
| `trace_id`                | string                     | 相关观测与评分共享的 trace 标识符。                                                                                       |
| `project_id`              | string                     | Langfuse 项目标识符。                                                                                                     |
| `environment`             | string                     | 环境标签。                                                                                                                |
| `type`                    | string                     | 观测类型：`SPAN`、`GENERATION`、`EVENT`、`AGENT`、`TOOL`、`CHAIN`、`RETRIEVER`、`EVALUATOR`、`EMBEDDING` 或 `GUARDRAIL`。 |
| `parent_observation_id`   | string 或 null             | 父观测标识符；根观测为 null。                                                                                             |
| `start_time`              | string (timestamp)         | 观测开始时间。                                                                                                            |
| `end_time`                | string (timestamp) 或 null | 观测结束时间。                                                                                                            |
| `name`                    | string                     | 用户定义的观测名称。                                                                                                      |
| `metadata`                | object                     | 用户提供的观测元数据。                                                                                                    |
| `level`                   | string                     | `DEBUG`、`DEFAULT`、`WARNING` 或 `ERROR`。                                                                                |
| `status_message`          | string 或 null             | 状态或错误消息。                                                                                                          |
| `version`                 | string 或 null             | 用户定义的版本。                                                                                                          |
| `input`                   | string 或 null             | 观测输入；可以是纯文本或 JSON。                                                                                           |
| `output`                  | string 或 null             | 观测输出；可以是纯文本或 JSON。                                                                                           |
| `provided_model_name`     | string 或 null             | 由 SDK 或用户提供的模型名称。                                                                                             |
| `model_parameters`        | string 或 null             | 以 JSON 编码的模型参数。                                                                                                  |
| `usage_details`           | object (string → integer)  | 按类别统计的 token 用量，例如 `input`、`output` 和 `total`。                                                              |
| `cost_details`            | object (string → number)   | 按类别统计的成本，单位为 USD。                                                                                            |
| `completion_start_time`   | string (timestamp) 或 null | 生成第一个流式 token 的时间。                                                                                             |
| `prompt_name`             | string 或 null             | Langfuse 提示词名称。                                                                                                     |
| `prompt_version`          | integer 或 null            | Langfuse 提示词版本。                                                                                                     |
| `total_cost`              | number 或 null             | 观测总成本，单位为 USD。                                                                                                  |
| `latency`                 | number 或 null             | 以秒为单位的时长。                                                                                                        |
| `time_to_first_token`     | number 或 null             | 首个 token 的时间，单位为秒。                                                                                             |
| `model_id`                | string 或 null             | 匹配到的 Langfuse 模型定义标识符。                                                                                        |
| `created_at`              | string (timestamp)         | 行的创建时间。                                                                                                            |
| `updated_at`              | string (timestamp)         | 行的最后更新时间。                                                                                                        |
| `prompt_id`               | string 或 null             | Langfuse 提示词标识符。                                                                                                   |
| `tool_calls`              | array of strings           | 以 JSON 字符串编码的工具调用。                                                                                            |
| `tool_call_names`         | array of strings           | 被调用工具的名称。                                                                                                        |
| `tool_definitions`        | object                     | 提供给模型的工具或函数 schema。                                                                                           |
| `usage_pricing_tier_name` | string 或 null             | 用于成本计算的价格层级名称。                                                                                              |
| `input_price`             | string 或 null             | 匹配到的单位输入价格；Parquet 中省略。                                                                                    |
| `output_price`            | string 或 null             | 匹配到的单位输出价格；Parquet 中省略。                                                                                    |
| `total_price`             | string 或 null             | 匹配到的每次调用固定价格；Parquet 中省略。                                                                                |

同一字段出现在两个观测文件中时含义相同。不过未设置值的编码方式不同：上表中为 `null` 的字段，在 `observations_v2/` 的 JSON 和 JSONL 输出中会映射为三种值之一。

| `observations_v2/` 中的值 | 字段                                                                                                                                                             |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `""`（空字符串）          | `input`, `model_id`, `model_parameters`, `output`, `parent_observation_id`, `prompt_id`, `prompt_name`, `provided_model_name`, `status_message`, `version`       |
| `null`                    | `completion_start_time`, `end_time`, `input_price`, `latency`, `output_price`, `prompt_version`, `time_to_first_token`, `total_price`, `usage_pricing_tier_name` |
| `0`                       | `total_cost`                                                                                                                                                     |

空字符串出现在 v4 事件表把该列存为非空列的位置。`total_cost` 读取自 `cost_details['total']`，因此其中的 `0` 无法与真实的零成本区分。

关于选择这些列的字段组，以及它们与增强导出的差异，见[导出数据的变化](#导出数据的变化)。

</details>

<details>
<summary>**Parquet 差异**</summary>

<span id="parquet-exports" />

Parquet 使用内部编码和压缩，因此 gzip 不适用。

观测文件省略 `input_price`、`output_price` 和 `total_price`。成本数据请使用 `cost_details` 和 `total_cost`。

trace 和 score 字段在所有格式下都相同。

</details>

<span id="file-organization" />

路径、文件名和清单工作流的说明，见[处理导出](#处理导出)。

## 常见问题（FAQ）

<span id="how-exports-run" /><span id="empty-files" /><span id="re-exporting" />

- [Blob 存储导出的时机和重试是如何工作的？](https://langfuse.com/faq/all/blob-storage-export-timing-and-retries)
- [我改了 blob 存储配置，为什么没有重新导出，为什么还看到错误？](https://langfuse.com/faq/all/blob-storage-config-changes-and-errors)
- [为什么我的 blob 存储导出里会出现空文件？](https://langfuse.com/faq/all/blob-storage-empty-files)

[问另一个问题](https://langfuse.com/docs/ask-ai)
