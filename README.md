# 若木的小世界 · 管理后台

[![后台检查](https://github.com/Fly-Xu-cmd/my-blog-admin/actions/workflows/checks.yml/badge.svg?branch=main)](https://github.com/Fly-Xu-cmd/my-blog-admin/actions/workflows/checks.yml)
[![后台部署](https://github.com/Fly-Xu-cmd/my-blog-admin/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/Fly-Xu-cmd/my-blog-admin/actions/workflows/deploy.yml)

我用这个后台写文章、整理系列、处理读者反馈，也用它了解读者从哪里来、哪些文章有人读。界面采用 Umi Max、React 18、TypeScript 和 Ant Design，API 由[博客前台仓库](https://github.com/Fly-Xu-cmd/my-blog-front)提供。

**[访问博客](https://xylxf.xyz)** · [写作与版本恢复](#写作与版本恢复) · [数据分析](#数据分析) · [本地运行](#本地运行)

![后台总览，按内容类型显示公开与草稿数量，下方是待处理事项、首页入口和最近编辑的内容](docs/images/overview.jpg)

*截图来自本地运行的后台。文章、反馈数量和访问统计均为演示数据。*

## 写作与版本恢复

写文章时可以左右对照 Markdown 和渲染结果，设置封面、分类和标签。编辑器在当前浏览器保留草稿，点击「保存草稿」才会把草稿提交到服务端。

| 遇到的情况 | 后台如何处理 |
| --- | --- |
| 刷新页面后想找回刚写的内容 | [本地草稿](src/components/WritingDraft.tsx)按 API 地址、账号和编辑窗口区分，作者可以选择恢复或丢弃。 |
| 创建文章后网络中断 | 手动重试同一次创建时复用 `Idempotency-Key`。修改提交内容后换键，避免重复创建。 |
| 另一窗口已修改文章 | 保存时校验 `revision`，版本冲突时保留当前输入，供作者比对。 |
| 想用旧版正文 | [预览历史版本](src/components/PostHistory.tsx)，载入编辑器后再确认保存。文章链接和发布状态保持不变。 |

<details>
<summary>查看 Markdown 编辑器和历史版本预览</summary>

![新建文章，左侧为 Markdown 和实时预览，右侧为封面与分类标签](docs/images/editor.jpg)

![先预览历史快照，再决定是否载入编辑器](docs/images/history.jpg)

</details>

## 内容与站点管理

- **文章与动态**　编辑、预览、发布或隐藏内容。用[分类和标签](docs/images/taxonomy.jpg)组织文章，也可以在[系列管理](docs/系列管理交互验收.md)里调整阅读顺序。
- **同步笔记**　正文、分类和标签在本地维护并同步。后台提供只读预览，可调整笔记类型和发布状态，也可删除笔记。
- **首页与站点**　配置主推文章、入门文章和推荐系列。编辑站点介绍时可以切换桌面与手机视图，对照明暗模式预览。
- **私有反馈**　从反馈定位原文，查看读者指出的问题并更新处理状态。

## 数据分析

按日期查看访问量、独立访客估算值、热门页面和访问来源。结合无结果搜索比例、搜索结果点击量和首页入口点击量，判断哪些内容还不容易被找到。

![演示数据，按日期筛选访问量和独立访客趋势](docs/images/analytics.jpg)

独立访客按浏览器标识估算。搜索与阅读入口按日汇总事件次数，不保存搜索词。订阅入口点击量只表示点击次数。

## 本地运行

先按[前台与 API 的启动说明](https://github.com/Fly-Xu-cmd/my-blog-front#本地运行)启动服务，默认地址为 `http://localhost:3000`。管理员账号和密码只在 API 服务端配置。

在后台仓库根目录使用 Node.js 24 和 pnpm 12.3.4。

```sh
npm install -g pnpm@12.3.4
pnpm install --frozen-lockfile
pnpm run start:dev
```

按终端提示打开后台。单元测试、类型检查和生产构建分别使用 `pnpm run test:unit`、`pnpm run tsc` 和 `pnpm run build:prod`。

## 开发与验证

- [开发与部署](docs/开发与部署.md) · [依赖与构建](docs/pnpm迁移验收.md) · [API 兼容检查与发布回退](docs/部署前置检查与发布顺序.md)
- [写作恢复与文章版本](docs/写作恢复与文章版本验收.md) · [站点配置](docs/站点配置验收.md) · [首页阅读入口](docs/首页阅读入口验收.md) · [私有反馈](docs/私有反馈验收.md) · [全部文档](docs/)
