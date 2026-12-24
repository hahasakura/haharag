# hahaRag

hahaRag 是一个可自托管的知识库与多智能体平台。你可以把团队文档建成可检索的知识库，让智能体根据原文回答问题，再用评估集检查更换模型或调整检索参数后的效果。

[快速开始](docs/intro/quick-start.md) · [知识库教程](docs/intro/knowledge-base.md) · [智能体 API](docs/intro/agents-api-quickstart.md) · [生产部署](docs/advanced/deployment.md)

## 主要功能

| 任务 | 使用方式 |
| --- | --- |
| 接入资料 | 上传文档并建立 Milvus 索引，或连接已有的 Dify 数据集、Notion 数据源 |
| 核对答案 | 在检索测试中查看命中片段和来源，再对照智能体的回答 |
| 协作执行 | 让多个智能体协作处理任务，在沙盒中运行命令并生成文件 |
| 接入应用 | 通过 [API](docs/intro/agents-api-quickstart.md) 或 [CLI](docs/intro/cli.md) 调用智能体 |
| 比较效果 | 使用[评估集](docs/intro/evaluation.md)重复测试同一批问题 |

## 本地启动

准备 Git、Docker 和 Docker Compose v2。打开包含 [docker-compose.yml](docker-compose.yml) 的项目根目录。Windows 用户请将 Docker Desktop 切换到 Linux 容器模式。

以下步骤使用默认的 Container 沙盒，适合本地运行可信代码。它与宿主机共享内核。需要虚拟机隔离时，请按[快速开始](docs/intro/quick-start.md)配置 Cube。

> 从旧版本试用 0.8 时，请使用独立的数据目录并保留旧环境。0.8 不会自动升级旧数据库和索引。

### 1. 初始化环境

按系统选择一条命令。脚本会提示填写 `SILICONFLOW_API_KEY`，并生成应用密钥。已有 `.env` 时请保留原有密钥，并确认 `SANDBOX_BACKEND=container`。

**Windows PowerShell**

```powershell
.\scripts\init.ps1
```

**Linux / macOS**

```bash
./scripts/init.sh
```

### 2. 启动并检查服务

```sh
docker compose --profile container config --quiet
docker compose --profile container up --build -d
docker compose --profile container ps
```

首次构建和初始化需要一些时间。打开[就绪检查](http://localhost:5050/api/system/ready)，确认服务已就绪。若持续未就绪，运行以下命令查看日志。

```sh
docker compose --profile container logs --tail=100 api worker sandbox-runner
```

### 3. 完成第一次知识库问答

1. 打开 [Web 控制台](http://localhost:5173)，按提示创建超级管理员。在「智能体 → 模型供应商」中[配置对话模型和嵌入模型](docs/intro/model-config.md)。
2. 创建 Milvus 知识库，上传一个只包含下方示例内容的 Markdown 文件，完成解析和索引，确认文件状态为 `indexed`。

   > 青苔项目每周四下午三点在白鹭会议室复盘。

3. 在知识库的检索测试中输入「青苔项目在哪里复盘？」。检查返回片段是否包含「白鹭会议室」，并核对来源文件。
4. 为智能体启用该知识库。如果已手动指定 Skills 列表，请勾选 `knowledge-base`。在对话中选中该知识库，发送「请根据知识库回答，青苔项目何时、在哪里复盘？」。答案应同时包含「每周四下午三点」和「白鹭会议室」。

如果检索没有命中，先检查文件索引和嵌入模型。如果检索命中但回答缺少信息，再检查智能体配置、当前会话选择和账号的知识库访问权限。

## 开发与贡献

前端使用 Vue，后端使用 FastAPI 和 LangGraph。PostgreSQL 保存业务数据与执行检查点，Redis 负责任务投递和短期事件。开发环境中的服务及依赖关系见 [Docker Compose 配置](docker-compose.yml)。

- [架构说明](ARCHITECTURE.md)介绍模块边界和请求处理流程。
- [贡献指南](CONTRIBUTING.md)说明如何提交修改，[测试规范](docs/develop-guides/testing-guidelines.md)列出各类改动的验证方法。

项目采用 [MIT 许可证](LICENSE)。
