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

---

以下为开发与部署文档。

Umi Max / React 18 / Ant Design。后台与前台 API 在独立仓库；两仓使用 pnpm 12.3.4，各自保留 pnpm-lock.yaml，CI 和部署使用 Node 24。

```sh
npm install -g pnpm@12.3.4
pnpm install --frozen-lockfile
pnpm run start:dev
pnpm run test:unit
pnpm run tsc
pnpm run build:prod
```

BLOG_API_BASE_URL 指定 API 地址：本地默认为 http://localhost:3000，生产默认为 https://admin.xylxf.xyz。构建使用明确的 process.env.BASE_API_URL 定义，避免旧 .env 配置覆盖。只在服务器 API 配置管理员凭据，不在浏览器源码或构建 define 中放密码。

管理列表读取摘要，通过 scope=admin 获取完整详情后才允许编辑。笔记正文/分类/标签由本地同步维护，后台支持预览、类型设置、发布/隐藏和删除。系列管理支持完整文章顺序重排；序号冲突由数据库拒绝。封面与编辑器上传统一使用 header token。

创建文章的每个逻辑请求有 UUID Idempotency-Key：网络失败重试保留键，修改内容或成功后换键；没有自动重试写请求。401 清理登录状态，403 保留状态并提示权限。

依赖安装使用 pnpm install --frozen-lockfile，postinstall 会运行 max setup 生成匹配依赖版本的 .umi 类型。pnpm 通过 node-linker=hoisted 保持 Umi 所需的扁平依赖布局；不混用旧 node_modules 或 .umi 生成物。构建脚本批准在 pnpm-workspace.yaml，版本不符会失败，不自动下载替换。Jest 与 jest-environment-jsdom 使用同一主版本。依赖迁移验收见 [docs/pnpm迁移验收.md](docs/pnpm迁移验收.md)。

发布顺序为前台/API → 后台。production 发布先通过 CI，自动检查正式 API 所需能力，再切换静态产物并核验页面和资源；失败恢复上一版。首次切换后核对管理操作，安全鉴权保持启用。

自动备份、恢复核验、API 能力检测和健康回退见 [docs/部署前置检查与发布顺序.md](docs/部署前置检查与发布顺序.md)。日常更新合并 main 后通过 CI 自动部署，不再手填就绪标志；手动 Run workflow → main 可重跑当前版本。

后台域名若启用 Nginx Basic Auth，在本仓库 Repository secrets 配置 BLOG_ADMIN_HTTP_USERNAME、BLOG_ADMIN_HTTP_PASSWORD，使用网页弹窗的用户名/密码，与应用 JWT 登录相互独立。凭据只供 CI 与远端探活使用，不写入前端构建、运行包、URL 或日志。CI 上传前和服务器切换前检查 HTTP 访问权限，401 显示具体阶段及配置提示；发布标识、页面、JS/CSS 和 API 能力检查仍须全部通过。未启用 Basic Auth 的站点可不配置这两项。
