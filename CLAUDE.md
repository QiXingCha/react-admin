# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

React 19 + Vite + TypeScript 后台管理系统，包含基于角色的路由、多标签页导航和中文本地化。使用 Ant Design 6 作为 UI 库，`keepalive-for-react` 实现标签页缓存。

## 常用命令

```bash
pnpm dev      # 启动开发服务器
pnpm build    # 生产构建（类型检查 + vite build）
pnpm lint     # 运行 ESLint
pnpm preview  # 预览生产构建
```

## 架构

### 路由系统

`appRoutes`（`src/routes/routes.tsx`）集中注册完整路由树。React Router 先匹配 URL，`AuthGuard` 再通过 `canAccess()` 判断访问权限。`AppLayout` 接收 `filterAccessibleRoutes()` 派生的可访问路由，用于菜单和标签页。

### 认证流程

1. `authStore` 读取本地 token，路由入口调用 `/api/me` 校验会话并加载权限。
2. `login()` 持久化 `{ token, user }`，登录后恢复原目标地址。
3. 登出或当前会话收到 401 时重置认证状态、标签页和 SWR 缓存。
4. `canAccess()` 优先检查权限码，对尚未返回权限码的认证服务兼容角色规则。

### 多标签页与缓存

`tabsStore` 通过 `keepalive-for-react` 管理带缓存的标签栏：
- 默认最多 20 个标签、8 个缓存实例，达到上限时按最近访问顺序淘汰
- 不可关闭的标签（如 Dashboard）不会被淘汰
- `KeepAliveContext` 提供 `aliveRef` 用于刷新操作

**注意**：`keepalive-for-react` 不支持 React StrictMode。`main.tsx` 中已刻意省略 StrictMode。

### 核心文件

| 文件 | 职责 |
|------|------|
| `src/App.tsx` | 根组件（ConfigProvider + BrowserRouter + 路由） |
| `src/routes/routes.tsx` | 完整路由定义与权限策略 |
| `src/config/app.ts` | 应用名称、首页、缓存上限和存储命名空间 |
| `src/config/access.ts` | 示例权限码和权限规则 |
| `src/routes/permission.ts` | 权限判定和路由过滤 |
| `src/routes/index.tsx` | 路由渲染（含懒加载和 AuthGuard） |
| `src/stores/authStore.ts` | 会话校验、持久化和过期清理 |
| `src/stores/tabsStore.ts` | 标签页状态与缓存 key |
| `src/components/Layout/AppLayout.tsx` | 主布局（侧边栏、标签栏、内容区） |
| `src/hooks/useAuth.ts` | `authStore` 的 React 选择器封装 |
| `src/hooks/useKeepAliveTabs.ts` | 标签页切换逻辑 |

### 路径别名

`@` 指向 `src/`，在 `src/` 任意位置均可使用 `@/` 开头的导入路径。
