# React 后台管理模板

基于 React 19、React Router 7、TypeScript、Vite 和 Ant Design 6，提供中文管理界面、登录与权限控制、多标签页和页面缓存。用户列表、用户详情、角色列表和系统设置可用来体验路由与权限。

## 快速开始

```bash
pnpm install
pnpm dev
```

开发环境默认使用 MSW 模拟接口，登录页预填管理员账号。三个演示账号的密码均为 `123456`。

| 账号 | 可访问的页面与操作 |
| --- | --- |
| `admin` | 工作台、用户列表与详情、角色列表、系统设置及保存 |
| `editor` | 工作台、用户列表及本人详情 |
| `viewer` | 工作台 |

演示设置保存在当前页面的内存中，整页刷新后恢复初始值。

## 添加业务页面

1. 把页面组件放在 `src/pages/`，在 `src/routes/routes.tsx` 的 `AppLayout` 子路由中通过 `lazy()` 注册。
2. 在 `meta` 配置 `title`、`icon` 和可选的 `menuGroup`。侧栏和打开标签页菜单由当前账号可访问的路由生成。动态详情页可通过 `hideInMenu: true` 隐藏菜单入口，访问时仍会打开标签页。
3. 在 `src/config/access.ts` 声明业务权限，并通过路由的 `meta.permissions` 和 `canAccess()` 控制页面与操作入口。权限码要求全部匹配。认证接口省略 `permissions` 时使用 `meta.roles` 判断，角色匹配任意一个即可。
4. 在 `src/config/app.ts` 修改应用名称、默认首页、标签数量和本地会话的存储命名空间。静态文档标题位于 `index.html`。

业务页可以通过 `useRouteNavigate()` 打开页面或切到已有标签，例如 `navigate("/user/1")`。直接访问业务 URL 和浏览器前进、后退也会更新标签栏。

## 多标签页与页面缓存

- 首页固定。标签支持切换、刷新、单独关闭，以及通过右键菜单关闭其他页或全部可关闭页。
- 默认按路径区分标签，例如 `/user/1` 和 `/user/2` 拥有各自的标签。通过 `meta.tabTitle` 可根据路由参数生成标签标题。切回标签时恢复其最近访问的查询参数和锚点。
- `meta.tabBySearch: true` 可按查询参数拆分标签。参数键的顺序变化会匹配同一个标签。设置 `meta.hideInTabs: true` 可让页面直接显示，例如 403 页。
- 缓存页切换时保留组件状态与内容区滚动位置。`meta.cacheable: false` 让页面在离开后释放组件实例，标签仍可继续打开。
- 默认最多打开 20 个标签、保留 8 个页面实例。到达上限会优先淘汰最久未访问的可关闭标签或缓存。整页刷新时根据当前地址重新建立标签栏。
- 页面异常可在当前标签重试。退出登录或收到当前会话的 HTTP 401 后，模板清理标签、页面缓存和 SWR 数据缓存。

## 接入后端

在 `.env.local` 中配置开发代理地址，例如 `API_PROXY_TARGET=http://127.0.0.1:3000`，运行 `pnpm dev --mode backend`。该模式通过 Vite 代理转发同源 `/api` 请求。

| 方法与路径 | 响应 `data` |
| --- | --- |
| `POST /api/login` | 接收 `{ username, password }`，返回 `{ token, user }` |
| `GET /api/me` | 当前会话的用户 |
| `GET /api/users` | 当前账号可读取的用户列表 |
| `GET /api/users/:id` | 一条用户详情 |
| `GET /api/roles` | 角色列表 |
| `GET /api/settings` | `{ siteName, contactEmail }` |
| `PUT /api/settings` | 接收设置对象，返回保存后的设置 |

请求层在已登录时添加 `Authorization: Bearer <token>`。接口使用 `{ success, data, error }` 结构，并用 HTTP 401、403、404 对应会话失效、权限不足和资源不存在。用户至少包含 `id`、`username`、`roles`，可以附带 `permissions`。后端负责校验令牌和业务权限。接口路径或返回结构不同时，可从 `src/api/` 和 `src/utils/api.ts` 调整适配。

生产部署运行 `pnpm build`，托管 `dist/` 并将 `/api` 转发到后端。应用路径需要 SPA 回退到 `index.html`。生产构建使用真实接口。

## 主要文件

| 文件 | 职责 |
| --- | --- |
| `src/routes/routes.tsx` | 路由树及页面元数据 |
| `src/routes/permission.ts` | 权限判断和可访问路由过滤 |
| `src/components/Layout/AppLayout.tsx` | 管理布局、侧栏和页面出口 |
| `src/components/Layout/TabBar.tsx` | 标签栏及操作菜单 |
| `src/stores/tabsStore.ts` | 标签、访问顺序和缓存配额 |
| `src/hooks/useRouteCache.ts` | 页面实例分配与缓存释放 |
| `src/stores/authStore.ts` | 会话恢复和失效清理 |

`pnpm lint` 运行 ESLint，`pnpm build` 执行类型检查和生产构建，`pnpm preview` 可预览构建产物。
