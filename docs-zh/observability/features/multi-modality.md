---
title: 多模态
description: Langfuse 完全支持多模态 LLM 追踪，包括文本、图片、音频与附件。
sidebarTitle: 多模态
---

# 多模态与附件

Langfuse 支持多模态追踪，包括**文本、图片、音频与其他附件**。

默认情况下，**[base64 编码的 data URI](https://developer.mozilla.org/en-US/docs/Web/URI/Schemes/data#syntax) 由 Langfuse SDK 自动处理**。它们会从多模态 LLM 常用的负载中提取出来，上传到 Langfuse 的对象存储，并关联到追踪。

以下情况同样适用：

1. 通过外部 URL 引用媒体文件。
2. 通过 `LangfuseMedia` 类自定义 SDK 对媒体文件的处理。
3. 直接通过 Langfuse API 集成。
4. 在自有的 S3 或兼容 S3 的存储桶中引用媒体（[企业版](#外部-s3-媒体)）。

下方了解如何开始，以及底层是如何运作的。

_示例_

**图片**

      ![Langfuse UI 中的追踪](https://langfuse.com/images/docs/multi-modal-trace-image.png)

**音频**

      ![Langfuse UI 中的追踪](https://langfuse.com/images/docs/multi-modal-trace-audio.png)

**附件**

      ![Langfuse UI 中的追踪](https://langfuse.com/images/docs/multi-modal-trace-attachment.png)

## 可用性

### Langfuse Cloud

Langfuse Cloud 上的多模态附件当前免费。我们保留在近期推出新计费指标的权利，以覆盖大型多模态追踪带来的额外存储与计算成本。

### 自托管

多模态附件现在即可使用。你需要通过 Langfuse 的环境变量（`LANGFUSE_S3_MEDIA_UPLOAD_*`）配置自己的对象存储桶。这些环境变量的细节见自托管文档。S3 兼容的 API 在所有主流云服务商上都受支持，也可以通过 [SeaweedFS 或 MinIO](https://langfuse.com/self-hosting/deployment/infrastructure/blobstorage#support) 自托管。注意，配置的存储桶必须有一个可公开解析的主机名，才能支持通过我们的 SDK 直接上传，以及从浏览器直接获取媒体资源。

单个附件的最大体积由 `LANGFUSE_S3_MEDIA_MAX_CONTENT_LENGTH` 控制（单位字节，默认 `1000000000`，即 1 GB）；媒体 API 会拒绝更大的上传，并返回 `File size must be less than … bytes`。通过浏览器向数据集条目上传文件另有 100 MB 的上限。

## 支持的媒体格式

Langfuse 支持多种媒体类型，包括：

- **图片**：.png、.jpg、.webp、.gif
- **音频**：.mp3、.wav、.ogg
- **视频**：.mp4、.webm、.mov
- **文本与代码**：.txt、.md、.html、.csv
- **文档**：.pdf、.docx、.xlsx、.pptx
- **数据与压缩包**：.json、.xml、.zip

<details>
<summary>支持的全部 MIME 类型</summary>

| 分类         | MIME 类型                                                                   | 文件扩展名      |
| ------------ | --------------------------------------------------------------------------- | --------------- |
| 图片         | `image/png`                                                                 | `.png`          |
| 图片         | `image/jpeg`, `image/jpg`                                                   | `.jpg`, `.jpeg` |
| 图片         | `image/webp`                                                                | `.webp`         |
| 图片         | `image/gif`                                                                 | `.gif`          |
| 图片         | `image/svg+xml`                                                             | `.svg`          |
| 图片         | `image/tiff`                                                                | `.tiff`         |
| 图片         | `image/bmp`                                                                 | `.bmp`          |
| 图片         | `image/avif`                                                                | `.avif`         |
| 图片         | `image/heic`                                                                | `.heic`         |
| 音频         | `audio/mpeg`, `audio/mp3`                                                   | `.mp3`          |
| 音频         | `audio/wav`                                                                 | `.wav`          |
| 音频         | `audio/ogg`                                                                 | `.ogg`          |
| 音频         | `audio/oga`                                                                 | `.oga`          |
| 音频         | `audio/aac`                                                                 | `.aac`          |
| 音频         | `audio/mp4`                                                                 | `.m4a`          |
| 音频         | `audio/flac`                                                                | `.flac`         |
| 音频         | `audio/opus`                                                                | `.opus`         |
| 音频         | `audio/webm`                                                                | `.weba`         |
| 视频         | `video/mp4`                                                                 | `.mp4`          |
| 视频         | `video/webm`                                                                | `.webm`         |
| 视频         | `video/ogg`                                                                 | `.ogv`          |
| 视频         | `video/mpeg`                                                                | `.mpeg`         |
| 视频         | `video/quicktime`                                                           | `.mov`          |
| 视频         | `video/x-msvideo`                                                           | `.avi`          |
| 视频         | `video/x-matroska`                                                          | `.mkv`          |
| 文本与代码   | `text/plain`                                                                | `.txt`          |
| 文本与代码   | `text/html`                                                                 | `.html`         |
| 文本与代码   | `text/css`                                                                  | `.css`          |
| 文本与代码   | `text/csv`                                                                  | `.csv`          |
| 文本与代码   | `text/markdown`                                                             | `.md`           |
| 文本与代码   | `text/x-python`                                                             | `.py`           |
| 文本与代码   | `application/javascript`                                                    | `.js`           |
| 文本与代码   | `text/x-typescript`                                                         | `.ts`           |
| 文本与代码   | `application/x-yaml`                                                        | `.yaml`         |
| 文档         | `application/pdf`                                                           | `.pdf`          |
| 文档         | `application/msword`                                                        | `.doc`          |
| 文档         | `application/vnd.openxmlformats-officedocument.wordprocessingml.document`   | `.docx`         |
| 文档         | `application/vnd.ms-excel`                                                  | `.xls`          |
| 文档         | `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`         | `.xlsx`         |
| 文档         | `application/vnd.openxmlformats-officedocument.presentationml.presentation` | `.pptx`         |
| 文档         | `application/rtf`                                                           | `.rtf`          |
| 数据与压缩包 | `application/json`                                                          | `.json`         |
| 数据与压缩包 | `application/x-ndjson`                                                      | `.jsonl`        |
| 数据与压缩包 | `application/xml`                                                           | `.xml`          |
| 数据与压缩包 | `application/vnd.apache.parquet`                                            | `.parquet`      |
| 数据与压缩包 | `application/zip`                                                           | `.zip`          |
| 数据与压缩包 | `application/gzip`                                                          | `.gz`           |
| 数据与压缩包 | `application/x-tar`                                                         | `.tar`          |
| 数据与压缩包 | `application/x-7z-compressed`                                               | `.7z`           |
| 数据与压缩包 | `application/octet-stream`                                                  | `.bin`          |

</details>

如果你需要支持更多文件类型，请在我们的 [GitHub Discussion](https://github.com/orgs/langfuse/discussions/3004) 中告诉我们，我们正在那里收集关于多模态支持的反馈。

## 快速开始

### base64 编码的 data URI 媒体

如果你的 LLM 应用中使用 base64 编码的图片、音频或其他文件，请升级到最新版本的 Langfuse SDK。Langfuse SDK 会自动检测并处理 base64 编码的媒体：将其提取出来，作为 Langfuse Media 文件单独上传，并在追踪中写入引用。

如果大型 base64 编码的媒体未经客户端处理就到达 Langfuse，
Langfuse 会在服务端处理它，以保证其完整并可在 UI 中
查看。这是兜底方案。我们强烈建议在客户端或
Langfuse SDK 中处理媒体。

这适用于标准 Data URI（[MDN](https://developer.mozilla.org/en-US/docs/Web/URI/Schemes/data#syntax)）格式的媒体（例如 OpenAI 和其他 LLM 使用的格式）。

这个 [notebook](https://langfuse.com/guides/cookbook/example_multi_modal_traces) 包含了几个使用 OpenAI SDK 和 LangChain 的示例。

### 外部媒体（URL）

如果媒体文件遵循常见格式，Langfuse 支持通过 URL 内联渲染媒体文件。此时媒体文件不会上传到 Langfuse 的对象存储，而是直接从源地址在 UI 中渲染。

支持的格式：

**Markdown 图片**

```md
![Alt text](https://example.com/image.jpg)
```

**OpenAI content parts**

```json
{
  "content": [
    {
      "role": "system",
      "content": "You are an AI trained to describe and interpret images. Describe the main objects and actions in the image."
    },
    {
      "role": "user",
      "content": [
        {
          "type": "text",
          "text": "What's happening in this image?"
        },
        {
          "type": "image_url",
          "image_url": {
            "url": "https://example.com/image.jpg"
          }
        }
      ]
    }
  ]
}
```

要从自有的 S3 或兼容 S3 的存储桶渲染媒体，参见[外部 S3 媒体指南](#外部-s3-媒体)。

### 在 LLM-as-a-Judge 中使用媒体

[LLM-as-a-Judge 评估器](https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge#multi-modal-evaluation)可以对观测中存储的媒体打分。把提示词变量映射到包含 Langfuse 媒体的观测输入、输出或元数据字段。Langfuse 会解析媒体引用，并把附件连同提示词文本一起发送给所选的 LLM-as-a-Judge 模型。

LLM-as-a-Judge 模型与提供商必须支持该媒体类型。自托管部署可以[配置评估器媒体发送给模型提供商的方式](https://langfuse.com/self-hosting/configuration#llm-as-a-judge-media)。

AWS Bedrock 目前不支持以签名 HTTP URL 形式发送的媒体。

### 自定义附件

如果你想要更多控制权，或者你的媒体不是 base64 编码的，可以通过 SDK 使用新的 `LangfuseMedia` 类向 Langfuse 上传任意媒体附件。在把媒体放入追踪的输入、输出、元数据或数据集条目之前，先用 LangfuseMedia 包装它。示例见多模态文档。

**Python SDK**

```python
from langfuse import get_client, observe, propagate_attributes
from langfuse.media import LangfuseMedia

# Create a LangfuseMedia object from a file

with open("static/bitcoin.pdf", "rb") as pdf_file:
pdf_bytes = pdf_file.read()

# Wrap media in LangfuseMedia class

pdf_media = LangfuseMedia(content_bytes=pdf_bytes, content_type="application/pdf")

# Using with the decorator

@observe()
def process_document():
    langfuse = get_client()

    # Propagate metadata (including media) to all child observations
    with propagate_attributes(
        metadata={"document": pdf_media}
    ):
        pass

    # Or update the current observation
    langfuse.update_current_span(
        input={"document": pdf_media}
    )

# Using with context managers

langfuse = get_client()

with langfuse.start_as_current_observation(as_type="span", name="analyze-document") as span: # Include media in the span input, output, or metadata
    span.update(
        input={"document": pdf_media},
        metadata={"file_size": len(pdf_bytes)}
    )

    # Process document...

    # Add results with media to the output
    span.update(output={
        "summary": "This document explains Bitcoin...",
        "original": pdf_media
    })

```

**JS/TS SDK**

```typescript
import fs from "fs";
import { LangfuseMedia } from "@langfuse/core";

// Wrap media in LangfuseMedia class
const wrappedMedia = new LangfuseMedia({
  source: "bytes",
  contentBytes: fs.readFileSync(new URL("./bitcoin.pdf", import.meta.url)),
  contentType: "application/pdf",
});

// Optionally, access media via wrappedMedia.obj
console.log(wrappedMedia.obj);

// Include media in any trace or observation
const span3 = startObservation("media-pdf-generation");

const generation3 = span3.startObservation('llm-call', {
  model: 'gpt-4',
  input: wrappedMedia,
}, {asType: "generation"});

generation3.end();

span3.end();
```

### API

如果你直接使用 API 向 Langfuse 记录追踪，需要按以下步骤操作：

<Steps>

### 上传媒体到 Langfuse

1. 如果你使用 base64 编码的媒体：需要像 Langfuse SDK 那样，从追踪负载中把它提取出来。
2. 初始化上传，获取 `mediaId` 和 `presignedURL`：[`POST /api/public/media`](https://api.reference.langfuse.com/#tag/media/post/api/public/media)。
3. 上传媒体文件：`PUT [presignedURL]`。

关于如何直接使用 API 上传媒体文件，参见这个[端到端示例](https://langfuse.com/guides/cookbook/example_multi_modal_traces#custom-via-api)（Python）。

### 在追踪/观测中引用 mediaId

使用 [Langfuse Media Token](#media-token) 把 `mediaId` 引用到追踪或观测的 `input`、`output` 或 `metadata` 中。

</Steps>

## 它是如何工作的？

使用媒体文件时（不是通过外部 URL 引用的那种），Langfuse 按以下方式处理：

### 1. 媒体上传流程

#### 检测与提取

- Langfuse 支持追踪与观测中 `input`、`output` 和 `metadata` 字段里的媒体文件
- 为优化性能，SDK 在客户端把媒体与追踪数据分离
- 媒体文件直接上传到对象存储（Amazon S3 或兼容存储）
- 原始媒体内容被替换为一个引用字符串

#### 安全与优化

- 上传使用带内容校验的预签名 URL（内容长度、内容类型、内容 SHA256 哈希）
- 去重：如果文件已经上传过，直接替换为其 `mediaId` 引用字符串
- 文件唯一性由项目、内容类型和内容 SHA256 哈希共同决定

#### 实现细节

- Python SDK：使用后台线程，执行不阻塞
- JS/TS SDK：异步、非阻塞实现
- API 支持直接上传（见[指南](https://langfuse.com/guides/cookbook/example_multi_modal_traces#custom-via-api)）

### 2. 媒体引用系统

Langfuse 追踪中的 base64 data URI 和被包装的 `LangfuseMedia` 对象会被替换为指向 `mediaId` 的引用，采用以下标准化 token 格式，以便在需要时重建原始负载：

```
@@@langfuseMedia:type={MIME_TYPE}|id={LANGFUSE_MEDIA_ID}|source={SOURCE_TYPE}@@@
```

- `MIME_TYPE`：媒体文件的 MIME 类型，例如 `image/jpeg`
- `LANGFUSE_MEDIA_ID`：媒体文件在 Langfuse 对象存储中的 ID
- `SOURCE_TYPE`：媒体文件的源类型，可以是 `base64_data_uri`、`bytes` 或 `file`

基于这个 token，Langfuse UI 可以自动识别 `mediaId` 并内联渲染媒体文件。`LangfuseMedia` 类提供了从引用字符串中提取 `mediaId` 的工具函数。

对于多模态数据集，使用[通过 SDK 运行实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-sdk#multimodal-experiments)获取已解析为 `LangfuseMediaReference` 对象的数据集条目，并把媒体传入你的模型提供商。

### 3. 解析媒体引用

处理包含媒体引用的追踪、观测或数据集条目时，你可以用 Langfuse 客户端提供的 `resolve_media_references` 工具方法把它们转回 base64 data URI 格式。这在微调、数据集实验或重放 generation 时重新插入原始内容特别有用。该工具方法会遍历解析后的对象，返回一个深拷贝，其中所有媒体引用字符串都被替换为对应的 base64 data URI 表示。

**Python SDK**

```python
from langfuse import get_client

# Initialize Langfuse client
langfuse = get_client()

# Example object with media references
obj = {
    "image": "@@@langfuseMedia:type=image/jpeg|id=some-uuid|source=bytes@@@",
    "nested": {
        "pdf": "@@@langfuseMedia:type=application/pdf|id=some-other-uuid|source=bytes@@@"
    }
}

# Resolve media references to base64 data URIs
resolved_obj = langfuse.resolve_media_references(
    obj=obj,
    resolve_with="base64_data_uri"
)

# Result:
# {
#     "image": "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
#     "nested": {
#         "pdf": "data:application/pdf;base64,JVBERi0xLjcK..."
#     }
# }
```

**Python SDK (v2)**

```python
from langfuse import Langfuse

# Initialize Langfuse client
langfuse = Langfuse()

# Example object with media references
obj = {
    "image": "@@@langfuseMedia:type=image/jpeg|id=some-uuid|source=bytes@@@",
    "nested": {
        "pdf": "@@@langfuseMedia:type=application/pdf|id=some-other-uuid|source=bytes@@@"
    }
}

# Resolve media references to base64 data URIs
resolved_trace = langfuse.resolve_media_references(
    obj=obj,
    resolve_with="base64_data_uri"
)

# Result:
# {
#     "image": "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
#     "nested": {
#         "pdf": "data:application/pdf;base64,JVBERi0xLjcK..."
#     }
# }
```

**JS/TS SDK**

```typescript
import { LangfuseClient } from "@langfuse/client";

const langfuse = new LangfuseClient()

// Example object with media references
const obj = {
  image: "@@@langfuseMedia:type=image/jpeg|id=some-uuid|source=bytes@@@",
  nested: {
    pdf: "@@@langfuseMedia:type=application/pdf|id=some-other-uuid|source=bytes@@@",
  },
};

// Resolve media references to base64 data URIs
const resolvedTrace = await langfuse.media.resolveReferences({
  obj: obj,
  resolveWith: "base64DataUri",
});

// Result:
// {
//     image: "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
//     nested: {
//         pdf: "data:application/pdf;base64,JVBERi0xLjcK..."
//     }
// }
```

## 外部 S3 媒体

**这个功能在哪里可用？**

| 套餐       | 可用性 |
| ---------- | ------ |
| Hobby      | 不可用 |
| Core       | 不可用 |
| Pro        | 不可用 |
| Enterprise | 可用   |
| 自托管     | 企业版 |

外部媒体存储让 Langfuse 可以展示仍然留在你的 Amazon S3 或兼容 S3 存储桶中的媒体。在观测的输入、输出或元数据中加上 `s3://<bucket>/<key>` URI。展示媒体时，Langfuse 会通过项目的存储集成解析该 URI。

每个项目支持一个外部媒体存储集成：

1. [配置存储桶的 CORS 策略](#配置存储桶-cors)，让你的 Langfuse 源站上的浏览器能够读取签名对象 URL。
2. 打开 **Project Settings → Integrations → External Media Storage**。
3. 选择 **Amazon S3** 或 **S3 Compatible Storage**，然后填入存储桶与区域。对于兼容 S3 的存储，还需填入 endpoint，并在提供商要求时启用 path-style URL。
4. 填入访问密钥 ID 和私密访问密钥；对于 Amazon S3，也可以[使用 IAM 角色](#使用访问密钥或-iam-角色认证)。
5. 可选：设置媒体前缀，把访问限制在某个路径。只给该访问密钥或 IAM 角色授予对已配置存储桶和前缀的读取权限。
6. 保存集成，然后用一个 `s3://` URI 点 **Test**，验证对象访问与浏览器 CORS。

### 使用访问密钥或 IAM 角色认证

你可以用访问密钥为外部媒体存储认证，对于 Amazon S3 也可以用角色认证（IAM 角色）。使用角色认证时，Langfuse 会在你的 AWS 账户中扮演一个角色，而不是保存访问密钥。把 **Authentication** 设为 **IAM role** 并填入角色 ARN。随后 Langfuse UI 会显示外部 ID，以及需要添加到该角色上的信任策略与权限策略。

### 配置存储桶 CORS

允许来自你的 Langfuse 源站的 `GET` 和 `HEAD` 请求，包括用于测试和流式传输媒体的 `Range` 请求头。你可以把 JSON 示例粘贴到 [Amazon S3 CORS 设置](https://docs.aws.amazon.com/AmazonS3/latest/userguide/enabling-cors-examples.html)中；其他兼容 S3 的提供商可能使用 JSON 或 XML。

**Amazon S3（JSON）**

```json
[
  {
    "AllowedHeaders": ["Range"],
    "AllowedMethods": ["GET", "HEAD"],
    "AllowedOrigins": ["https://cloud.langfuse.com"],
    "ExposeHeaders": [
      "Accept-Ranges",
      "Content-Length",
      "Content-Range",
      "ETag"
    ],
    "MaxAgeSeconds": 3600
  }
]
```

**兼容 S3（XML）**

```xml
<?xml version="1.0" encoding="UTF-8"?>
<CORSConfiguration xmlns="http://s3.amazonaws.com/doc/2006-03-01/">
  <CORSRule>
    <AllowedOrigin>https://cloud.langfuse.com</AllowedOrigin>
    <AllowedMethod>GET</AllowedMethod>
    <AllowedMethod>HEAD</AllowedMethod>
    <AllowedHeader>Range</AllowedHeader>
    <ExposeHeader>Accept-Ranges</ExposeHeader>
    <ExposeHeader>Content-Length</ExposeHeader>
    <ExposeHeader>Content-Range</ExposeHeader>
    <ExposeHeader>ETag</ExposeHeader>
    <MaxAgeSeconds>3600</MaxAgeSeconds>
  </CORSRule>
</CORSConfiguration>
```

把示例中的源站替换为你的自托管 Langfuse 源站，或使用项目所在的 [Langfuse Cloud 区域](https://langfuse.com/security/data-regions)：

- US：[`https://us.cloud.langfuse.com`](https://us.cloud.langfuse.com)
- EU：[`https://cloud.langfuse.com`](https://cloud.langfuse.com)
- Japan：[`https://jp.cloud.langfuse.com`](https://jp.cloud.langfuse.com)
- HIPAA：[`https://hipaa.cloud.langfuse.com`](https://hipaa.cloud.langfuse.com)

只允许你实际使用的源站。不要为包含私有媒体的存储桶使用通配符源站。

Langfuse 会识别以下格式的 S3 媒体引用：

```text
s3://media-bucket/path/image.png
```

```md
![Product image](s3://media-bucket/path/image.png)
```

```json
{
  "type": "image_url",
  "image_url": {
    "url": "s3://media-bucket/path/image.png"
  }
}
```

该 URI 必须与集成中的存储桶及可选前缀匹配，对象键必须带有[受支持的媒体文件扩展名](#支持的媒体格式)。不支持查询参数和片段。

兼容 S3 的 endpoint 受严格的 SSRF 校验保护。要把自托管的
Langfuse 部署连接到可信的内部 endpoint，请配置
[外部媒体存储允许列表变量](https://langfuse.com/self-hosting/configuration/hardening#outbound-url-allowlists)。

## GitHub 讨论
