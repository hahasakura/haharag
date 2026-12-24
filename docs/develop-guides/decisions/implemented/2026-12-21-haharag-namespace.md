# hahaRag 项目的运行名称

状态：implemented
类型：architecture
Owner：docker-compose.yml

## 问题

个人项目需要独立的 Python 包、环境变量和存储名称。仅修改界面品牌会让新实例继续使用原项目的默认资源。

## 决策

后端包与 CLI 使用 `haharag`，项目环境变量使用 `HAHARAG_`。开发和生产 Compose 默认项目名、PostgreSQL 和 Milvus 默认库名均为 `haharag`。数据库结构由后端 migrations 管理，前端展示名称保留 `hahaRag`。

## 替代方案

保留旧包名和配置别名可以简化原地升级，但无法满足统一内部名称的要求。

## 后果

使用新配置和空数据目录启动。已有部署需要另行迁移数据库、存储路径和凭据配置。旧版客户端、插件及运行中的任务不能与新版混用。上游链接与许可证保留来源信息。

## 验证

检查 Python 包导入、锁文件、Compose 中各进程的数据库配置和 CLI 打包结果。部署时还需验证空库初始化和真实请求。
