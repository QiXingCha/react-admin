import type { Params } from "react-router";
import type { TabRouteMeta } from "@react-admin/tabs";

export interface RouteMeta extends TabRouteMeta<Params> {
  title: string;
  icon?: React.ReactNode;
  menuGroup?: string;
  hideInMenu?: boolean;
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
