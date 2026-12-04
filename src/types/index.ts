import type { Params } from "react-router";

export interface Tab {
  key: string;
  title: string;
  path: string;
  closable?: boolean;
  cacheable?: boolean;
  lastTime?: number;
}

export interface TabContextState {
  tabs: Tab[];
  activeTabKey: string;
}

export interface TabContextActions {
  addTab: (tab: Tab) => void;
  removeTab: (key: string) => void;
  removeTabs: (keys: string[], activeTabKey?: string) => Tab | undefined;
  setActiveTab: (key: string) => void;
  clearCache: (key: string) => void;
  clearAllCache: () => void;
  /** 将标签栏与缓存 key 恢复为初始状态（仅保留不可关闭的标签，如首页） */
  resetTabs: () => void;
}

export interface RouteMeta {
  title: string;
  icon?: React.ReactNode;
  menuGroup?: string;
  /** 可根据路由参数生成独立的标签标题 */
  tabTitle?: (params: Params) => string;
  closable?: boolean;
  hideInMenu?: boolean;
  hideInTabs?: boolean;
  /** 页面离开后是否保留组件状态，默认 true */
  cacheable?: boolean;
  /** 是否按查询参数区分同一路径的标签，默认 false */
  tabBySearch?: boolean;
  /** 角色规则，兼容尚未返回 permissions 的认证服务，任一角色即可 */
  roles?: string[];
  /** 权限码规则，必须具备全部列出的权限 */
  permissions?: string[];
  /** 标记是否为登录后才可访问的页面，默认 true */
  requiresAuth?: boolean;
}

export interface RouteConfig {
  path: string;
  name?: string;
  /** 布局路由会传入 `routes`；页面组件可忽略该 prop */
  component: React.ComponentType<{ routes?: RouteConfig[] }>;
  meta?: RouteMeta;
  children?: RouteConfig[];
}

export interface UserInfo {
  id: string;
  username: string;
  nickname?: string;
  avatar?: string;
  roles: string[];
  permissions?: string[];
}
