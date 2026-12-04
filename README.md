# 豆伴管理后台

豆伴拼豆项目的 Web 运营工作台，沿用 React 19 + Vite + TypeScript、Ant Design 和后台角色权限。

- 运营概览展示同步作品、用户、跟拼状态和 7 天 / 14 天的作品更新趋势。
- 作品库支持检索、筛选、图纸预览与作品重命名。豆伴用户页可按账号查看关联作品。
- MARD 色卡使用豆伴移动端的 291 个参考色，支持检索、色系筛选和复制 HEX。授权文件位于 `public/pin/MARD-LICENSE.txt`。

## 技术栈

| 类别 | 技术 |
|------|------|
| 框架 | React 19.3 + React Router 7 |
| 构建 | Vite |
| UI 库 | Ant Design 6 |
| 状态管理 | Zustand |
| 数据请求 | Axios + SWR |
| 标签页缓存 | keepalive-for-react 6 |

## 快速开始

运行 `pnpm dev` 并用已授权的豆伴账号登录。Vite 默认将 `/api/pin-admin/*` 代理到 `https://www.satomiishihara.cn/`。

联调本地后端时，按以下步骤配置。

1. 在 `pin/apps/server/.env.local` 配置 `DATABASE_URL`、`JWT_SECRET` 和 `PIN_ADMIN_USER_IDS`。管理员名单填写已存在的豆伴用户 UUID，多个用逗号分隔。可使用移动端 access token 调用 `GET /api/auth/me` 查询该账号的 UUID。
2. 在 `pin` 仓库运行 `pnpm server:dev`。新数据库先执行该项目原有的 `pnpm server:migrate`。
3. 在本仓库的 `.env.local` 设置 `PIN_API_TARGET=http://127.0.0.1:3000`，然后运行 `pnpm dev`。

### 演示环境

运行 `pnpm dev --mode demo` 使用 MSW。演示管理员为 `admin`，密码为 `123456`。刷新浏览器会重置演示数据。

### 部署与业务接口

生产环境运行 `pnpm build`，将 `dist` 作为静态文件部署。反向代理需把同源的 `/api/pin-admin/*` 转发到 Pin 服务端，并为应用页面启用 SPA 回退。后台登录使用独立令牌，过期后需要重新登录。

业务接口沿用 Pin 的 `{ code, success, data, message }` 响应约定。列表每页 10 条，返回 `{ items, total }`。完整接口见 [Pin 服务端 API](../pin/apps/server/docs/API.md#豆伴管理后台)。

| 方法与路径 | 用途 |
|------|------|
| `POST /api/pin-admin/login` | 用已授权的豆伴账号获取后台令牌 |
| `GET /api/pin-admin/me` | 校验后台会话并读取权限 |
| `GET /api/pin-admin/overview` | 用户、作品、跟拼状态和每日更新量 |
| `GET /api/pin-admin/projects` | 分页查询作品 |
| `GET /api/pin-admin/projects/detail` | 按账号和作品 ID 读取图纸 |
| `PUT /api/pin-admin/projects/name` | 按账号和作品 ID 重命名 |
| `GET /api/pin-admin/members` | 分页查询豆伴用户及其同步作品、已有色数量 |

## 功能特性

- **路由权限**：完整注册路由，菜单、标签页和操作入口共用权限判断
- **标签页缓存**：切换时保留已缓存页面的组件状态，可单独刷新当前标签页
- **页面切换过渡**：使用 React `<ViewTransition>` 为内容区添加动效，跟随系统的减少动态效果设置
- **中文本地化**：开箱即用的中文界面

## 项目结构

```
src/
├── components/
│   └── Layout/         # 主布局组件
├── hooks/             # 自定义 Hooks
├── routes/             # 路由配置与权限过滤
├── stores/             # Zustand 状态管理
├── App.tsx             # 根组件
└── main.tsx           # 入口文件
```

## 常用命令

| 命令 | 说明 |
|------|------|
| `pnpm dev` | 启动开发服务器 |
| `pnpm build` | 生产构建（类型检查 + Vite 构建）|
| `pnpm lint` | 运行 ESLint |
| `pnpm preview` | 预览生产构建 |

## 路由架构

`appRoutes` 在 `src/routes/routes.tsx` 中集中定义。已知页面在匹配后由 `AuthGuard` 判断访问权限，权限不足显示 403，未知地址显示 404。菜单和标签页使用同一策略派生可访问路由。

`meta.permissions` 支持声明页面所需的权限码，例如 `user:view`。操作按钮通过 `canAccess()` 判断对应权限，例如 `user:edit`。认证服务省略 `permissions` 字段时沿用 `meta.roles`，显式返回空数组时表示该会话没有权限码。

## 认证流程

1. 启动时读取本地 token，通过 `GET /api/pin-admin/me` 校验会话并获取最新用户权限。
2. `POST /api/pin-admin/login` 返回 `{ token, user }`。登录完成后恢复原地址的路径、查询参数和锚点。
3. 当前会话过期或被撤销时，清除本地会话、标签页和 SWR 缓存。受保护页面会回到登录入口。

MSW 演示包含管理员 `admin`、仅可读取本人资料的 `editor` 和仅可访问首页的 `viewer`，演示密码均为 `123456`。生产环境由 Pin 服务端校验后台令牌及管理员名单。

## 标签页缓存

- 默认按路径区分标签，例如 `/user/1` 和 `/user/2` 各自拥有标签。切回时还原该标签上次访问的查询参数和锚点。
- 设置 `meta.tabBySearch: true` 可让不同查询参数拥有独立标签。设置 `meta.cacheable: false` 时，离开页面会释放组件实例。
- 标签最多打开 20 个，组件缓存最多保留 8 个。超过上限时优先淘汰最久未访问的可关闭标签或组件缓存，固定首页优先保留。
- 主动清理缓存会保留标签，下次访问会按路由规则重新建立缓存。页面渲染错误和重试限定在当前标签内。
