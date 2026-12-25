# 博客管理后台

[若木的小世界](https://xylxf.xyz) 的内容管理后台，与前台仓库 [my-blog-front](https://github.com/Fly-Xu-cmd/my-blog-front) 配对使用。

## 技术栈

- Umi Max / React 18 / Ant Design
- pnpm 管理依赖，CI 自动部署，合并 main 后自动发布

## 功能一览

- 文章、笔记、动态的编辑、预览、发布 / 隐藏 / 删除
- 分类、标签、系列管理，系列支持完整文章顺序重排
- 封面与编辑器图片上传（七牛云）
- 登录鉴权与权限提示，写请求带幂等键防重复提交

## 快速开始

需要 Node 24 和 pnpm 12.3.4；本地默认连接 http://localhost:3000 的前台 API。

```sh
npm install -g pnpm@12.3.4
pnpm install --frozen-lockfile
pnpm run start:dev
```

常用命令：`pnpm run test:unit`（单测）、`pnpm run tsc`（类型检查）、`pnpm run build:prod`（生产构建）。

## 文档

| 文档 | 内容 |
| --- | --- |
| [开发与部署](docs/开发与部署.md) | 环境约定、接口鉴权、依赖构建、发布与 Basic Auth |
| [部署前置检查与发布顺序](docs/部署前置检查与发布顺序.md) | 自动备份、恢复核验、健康回退 |
| [pnpm 迁移验收](docs/pnpm迁移验收.md) | 依赖迁移验收记录 |
| [系列管理交互验收](docs/系列管理交互验收.md) | 系列重排交互 |
| [写作恢复与文章版本验收](docs/写作恢复与文章版本验收.md) | 写作恢复与版本 |

更多迭代与验收记录见 [docs 目录](docs/)。

## 相关仓库

- [my-blog-front](https://github.com/Fly-Xu-cmd/my-blog-front)：博客前台与 API
