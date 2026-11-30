---
title: GitHub 集成
description: 用 Webhook 把 Langfuse 提示词接入 GitHub，实现版本控制、CI/CD 工作流与自动同步
---

# 为 Langfuse 提示词接入 GitHub

把 Langfuse 提示词接入 GitHub 有两种方式：

- [**GitHub Repository Dispatch**](#触发-github-actions)：提示词变化时触发 CI/CD 工作流。不需要额外的基础设施。
- [**把 Langfuse 提示词同步到仓库**](#把-langfuse-提示词同步到仓库)：把提示词存到仓库里的指定文件。这需要一个 Webhook 服务器，监听提示词版本变化并提交到仓库。

---

## 触发 GitHub Actions

提示词在 Langfuse 中变化时，用 `repository_dispatch` 事件触发 GitHub Actions 工作流。

```mermaid
sequenceDiagram
    participant User as User/Team
    participant LF as Langfuse
    participant GH as GitHub API
    participant Actions as GitHub Actions

    User->>LF: Update prompt in Langfuse
    LF->>GH: POST /repos/owner/repo/dispatches
    GH->>Actions: Trigger repository_dispatch event
    Actions->>Actions: Run CI workflow (tests, deploy, etc.)
    Note over User,Actions: Prompt changes trigger automated workflows
```

### 1. 创建 GitHub 工作流

`.github/workflows/langfuse-ci.yml`：

```yaml
name: Langfuse Prompt CI
on:
  repository_dispatch:
    types: [langfuse-prompt-update]
  workflow_dispatch:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Run tests
        run: |
          echo "Testing prompt: ${{ github.event.client_payload.prompt.name }} v${{ github.event.client_payload.prompt.version }}"
          # Add your test commands
          # npm test
          # python -m pytest

  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: contains(github.event.client_payload.prompt.labels, 'production')
    steps:
      - uses: actions/checkout@v4
      - name: Deploy to production
        run: |
          echo "Deploying ${{ github.event.client_payload.prompt.name }} v${{ github.event.client_payload.prompt.version }}"
          # Your deployment commands
```

**读取 Webhook 数据：** 用 `github.event.client_payload.*` 取提示词数据：

```yaml
# Example: Access webhook data in your workflow
- name: Process prompt data
  run: |
    echo "Action: ${{ github.event.client_payload.action }}"
    echo "Prompt: ${{ github.event.client_payload.prompt.name }}"
    echo "Version: ${{ github.event.client_payload.prompt.version }}"
    echo "Labels: ${{ github.event.client_payload.prompt.labels }}"

- name: Deploy only production prompts
  if: contains(github.event.client_payload.prompt.labels, 'production')
  run: echo "Deploying production prompt"
```

### 2. 为 Actions 创建 GitHub Token

**步骤：**

1. **GitHub Settings > Developer settings > Personal access tokens**
2. **Generate new token（classic 或 fine-grained）**
3. **选择 scope**（见下表）

| Token 类型                       | 所需权限                                                   |
| -------------------------------- | ---------------------------------------------------------- |
| Personal Access Token（classic） | `repo` scope（公开仓库）或 `public_repo` scope（私有仓库） |
| Fine-grained PAT 或 GitHub App   | 对 `actions` 的 `read` 与 `write` 权限                     |

### 3. 在 Langfuse 中配置 GitHub Action

1. 在 Langfuse 项目里进入 **Prompts > Automations**。
2. 点击 **Create Automation**。
3. 选择 **GitHub Repository Dispatch**。
4. 配置自动化：
   - **Dispatch URL**：`https://api.github.com/repos/{owner}/{repo}/dispatches`（把 `{owner}` 和 `{repo}` 换成你的值）
   - **Event Type**：`langfuse-prompt-update`（必须与 GitHub 工作流里的类型一致）
   - **GitHub Token**：填入你的 GitHub Personal Access Token。它会安全存储。

### 4. 测试 GitHub Actions 集成

1. 在 Langfuse 中**更新一个提示词**，打上 `production` 标签
2. 在 **GitHub Actions** 标签页查看被触发的工作流
3. **确认** test 与 deploy 两个 job 都成功运行

---

## 把 Langfuse 提示词同步到仓库

用 [Prompt Version Webhooks](https://langfuse.com/docs/prompt-management/features/webhooks) 把 Langfuse 中的提示词变化自动同步到 GitHub。这样提示词就有了版本控制，也能触发 CI/CD 工作流。

这种同步是单向的：每次创建提示词版本或标签变化时，Langfuse 向 GitHub 推送一个事件（GitHub action 用 `repository_dispatch`，你自己的端点用 Webhook）。Langfuse 从不读取你的仓库。若要把改动从 Git 回流到 Langfuse，例如把经过评审的提示词从 pull request 提升上线，让你的 CI 工作流调用 [prompts API](https://langfuse.com/docs/api-and-data-platform/features/public-api)（`POST /api/public/v2/prompts`），如上文 CI/CD 一节所示。

### 同步工作流概述

每次在 Langfuse 中保存新的提示词版本，它都会自动提交到你的 GitHub 仓库。用这套设置，你还可以在提示词变化时触发 CI/CD 工作流。

```mermaid
sequenceDiagram
    participant User as User/Team
    participant LF as Langfuse
    participant FastAPI as FastAPI Server
    participant GitHub as GitHub

    User->>LF: Set up webhooks
    User->>LF: Modify a prompt
    LF->>FastAPI: POST /webhook/prompt (JSON payload)
    FastAPI->>GitHub: GET file SHA (if exists)
    GitHub-->>FastAPI: Return current file SHA
    FastAPI->>GitHub: PUT /repos/:owner/:repo/contents/:path
    GitHub->>GitHub: Create/update commit with prompt
    GitHub-->>FastAPI: ✅ Commit successful
    FastAPI-->>LF: 201 Created response
    Note over User,GitHub: Prompt changes now version-controlled in GitHub
```

### 同步的前提条件

1. **Langfuse 项目：** 已完成[提示词设置](https://langfuse.com/docs/prompts/get-started)，并具备项目所有者权限
2. **GitHub 仓库：** 用于存放提示词的公开或私有仓库
3. **GitHub PAT：** 具备最低所需权限的 Personal Access Token（详见第 2 步）
4. **Python 3.9+（用于下面的示例，可换成任意语言）**，并安装 FastAPI、Uvicorn、httpx、Pydantic
5. **公开的 HTTPS 端点**，供你的 Webhook 服务器使用（Render、Fly.io、Heroku 等）

### 第 1 步：在 Langfuse 中配置提示词 Webhook

1. 在 Langfuse 项目里进入 **Prompts > Webhooks**
2. 点击 **Create Webhook**
3. （可选）筛选事件：选择接收哪些提示词版本事件的 Webhook（默认：`created`、`updated`、`deleted`）
4. 设置端点 URL：`https://<your-domain>/webhook/prompt`
5. 保存并复制 **Signing Secret**

**注意：** 你的端点必须返回 2xx 状态码。Langfuse 会以指数退避重试失败的 Webhook。

#### Webhook 载荷示例

Webhook 载荷示例：

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "timestamp": "2024-07-10T10:30:00Z",
  "type": "prompt-version",
  "action": "created",
  "prompt": {
    "id": "prompt_abc123",
    "name": "movie-critic",
    "version": 3,
    "projectId": "xyz789",
    "labels": ["production", "latest"],
    "prompt": "As a {{criticLevel}} movie critic, rate {{movie}} out of 10.",
    "type": "text",
    "config": { "...": "..." },
    "commitMessage": "Improved critic persona",
    "tags": ["entertainment"],
    "createdAt": "2024-07-10T10:30:00Z",
    "updatedAt": "2024-07-10T10:30:00Z"
  }
}
```

### 第 2 步：为同步准备 GitHub 仓库与 Token

新建 `.env` 文件，写入你的 GitHub 凭据：

```bash
GITHUB_TOKEN=<your_github_pat_here>
GITHUB_REPO_OWNER=<github_username_or_org>
GITHUB_REPO_NAME=<repo_name>
# (Optional) GITHUB_FILE_PATH=langfuse_prompt.json
# (Optional) GITHUB_BRANCH=main
# (Optional) REQUIRED_LABEL=production
```

把占位符换成你的实际值。服务器默认把提示词提交到 `langfuse_prompt.json`，位于 `main` 分支。如果设置了 `REQUIRED_LABEL`，只有带该标签的提示词会同步到 GitHub。

#### 同步所需的 GitHub PAT 权限

要让 Webhook 工作，你的 GitHub Personal Access Token 需要**最小权限**：

| 权限类型         | 所需权限                                              |
| ---------------- | ----------------------------------------------------- |
| 所需权限         | Contents: Read and write, Metadata: Read-only         |
| 旧版 Token scope | 公开仓库：`public_repo` scope；私有仓库：`repo` scope |

### 第 3 步：实现 FastAPI Webhook 服务器

用下面的 FastAPI 服务器创建 `main.py`：

```python
from typing import Any, Dict
from uuid import UUID
import json
import base64

import httpx
from pydantic import BaseModel, Field
from pydantic_settings import BaseSettings, SettingsConfigDict
from fastapi import FastAPI, HTTPException, Body

class GitHubSettings(BaseSettings):
    """GitHub repository configuration."""
    GITHUB_TOKEN: str
    GITHUB_REPO_OWNER: str
    GITHUB_REPO_NAME: str
    GITHUB_FILE_PATH: str = "langfuse_prompt.json"
    GITHUB_BRANCH: str = "main"
    REQUIRED_LABEL: str = ""  # Optional: only sync prompts with this label

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True
    )

config = GitHubSettings()

class LangfuseEvent(BaseModel):
    """Langfuse webhook event structure."""
    id: UUID = Field(description="Event identifier")
    timestamp: str = Field(description="Event timestamp")
    type: str = Field(description="Event type")
    action: str = Field(description="Performed action")
    prompt: Dict[str, Any] = Field(description="Prompt content")

async def sync(event: LangfuseEvent) -> Dict[str, Any]:
    """Synchronize prompt data to GitHub repository."""
    # Check if prompt has required label (if specified)
    if config.REQUIRED_LABEL:
        prompt_labels = event.prompt.get("labels", [])
        if config.REQUIRED_LABEL not in prompt_labels:
            return {"skipped": f"Prompt does not have required label '{config.REQUIRED_LABEL}'"}

    api_endpoint = f"https://api.github.com/repos/{config.GITHUB_REPO_OWNER}/{config.GITHUB_REPO_NAME}/contents/{config.GITHUB_FILE_PATH}"

    request_headers = {
        "Authorization": f"Bearer {config.GITHUB_TOKEN}",
        "Accept": "application/vnd.github.v3+json"
    }

    content_json = json.dumps(event.prompt, indent=2)
    encoded_content = base64.b64encode(content_json.encode("utf-8")).decode("utf-8")

    name = event.prompt.get("name", "unnamed")
    version = event.prompt.get("version", "unknown")
    message = f"{event.action}: {name} v{version}"

    payload = {
        "message": message,
        "content": encoded_content,
        "branch": config.GITHUB_BRANCH
    }

    async with httpx.AsyncClient() as http_client:
        try:
            existing = await http_client.get(api_endpoint, headers=request_headers, params={"ref": config.GITHUB_BRANCH})
            if existing.status_code == 200:
                payload["sha"] = existing.json().get("sha")
        except Exception:
            pass

        try:
            response = await http_client.put(api_endpoint, headers=request_headers, json=payload)
            response.raise_for_status()
            return response.json()
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Repository sync failed: {str(e)}")

app = FastAPI(title="Langfuse GitHub Sync", version="1.0")

@app.post("/webhook/prompt", status_code=201)
async def receive_webhook(event: LangfuseEvent = Body(...)):
    """Process Langfuse webhook and sync to GitHub."""
    result = await sync(event)
    return {
        "status": "synced",
        "commit_info": result.get("commit", {}),
        "file_info": result.get("content", {})
    }

@app.get("/status")
async def health_status():
    """Service health check."""
    return {"healthy": True}
```

服务器会校验 Webhook 载荷，必要时获取现有文件的 SHA，并以带说明的提交信息把提示词改动提交到 GitHub。

#### 依赖

安装依赖：

```bash
pip install fastapi uvicorn pydantic-settings httpx
```

#### 本地运行

本地运行：

```bash
uvicorn main:app --reload --port 8000
```

用 `http://localhost:8000/health` 测试健康检查端点。用 ngrok 或类似工具把本地端口暴露出去，以测试 Webhook。

### 第 4 步：部署并连接服务器

1. **部署：** 使用 Render、Fly.io、Heroku 或类似服务。设置环境变量，并确保启用 HTTPS。

2. **更新 Webhook：** 在 Langfuse 中编辑你的 Webhook，把 URL 设为 `https://your-domain.com/webhook/prompt`。

3. **测试：** 在 Langfuse 中更新一个提示词，确认 GitHub 仓库里出现新的提交。

### 安全注意事项

- **校验签名：** 用签名密钥和 `x-langfuse-signature` 请求头校验请求
- **限制 PAT 范围：** 使用限定到特定仓库的 fine-grained token
- **处理重试：** 该实现是幂等的，重复事件不会产生冲突的提交
