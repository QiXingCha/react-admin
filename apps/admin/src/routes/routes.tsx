/* eslint-disable react-refresh/only-export-components */
import { lazy } from "react";
import {
  AppstoreOutlined,
  UserSwitchOutlined,
  TeamOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import type { RouteConfig } from "@/types";
import AppLayout from "@/components/Layout/AppLayout";
import { accessPolicies } from "@/config/access";
import { appConfig } from "@/config/app";

const Dashboard = lazy(() => import("../pages/Dashboard"));
const UserList = lazy(() => import("../pages/UserList"));
const UserDetail = lazy(() => import("../pages/UserDetail"));
const RoleList = lazy(() => import("../pages/RoleList"));
const SystemSettings = lazy(() => import("../pages/SystemSettings"));
const PermissionDenied = lazy(() => import("../pages/PermissionDenied"));
const NotFound = lazy(() => import("../pages/NotFound"));
const Login = lazy(() => import("../pages/Login"));

export const appRoutes: RouteConfig[] = [
  {
    path: "/login",
    name: "Login",
    component: Login,
    meta: { title: "登录", requiresAuth: false },
  },
  {
    path: "/",
    name: "AppLayout",
    component: AppLayout,
    meta: { title: appConfig.name },
    children: [
      {
        path: appConfig.home.path,
        name: "Dashboard",
        component: Dashboard,
        meta: { title: appConfig.home.title, icon: <AppstoreOutlined aria-hidden="true" />, closable: false },
      },
      {
        path: "/users",
        name: "UserManagement",
        component: UserList,
        meta: { title: "用户管理", icon: <UserSwitchOutlined aria-hidden="true" />, menuGroup: "系统管理", ...accessPolicies.userView },
      },
      {
        path: "/user/:id",
        name: "UserDetail",
        component: UserDetail,
        meta: {
          title: "用户详情",
          tabTitle: ({ id }) => `用户 #${id}`,
          hideInMenu: true,
          ...accessPolicies.userView,
        },
      },
      {
        path: "/roles",
        name: "RoleManagement",
        component: RoleList,
        meta: { title: "角色管理", icon: <TeamOutlined aria-hidden="true" />, menuGroup: "系统管理", ...accessPolicies.roleView },
      },
      {
        path: appConfig.settingsPath,
        name: "SystemSettings",
        component: SystemSettings,
        meta: { title: "系统设置", icon: <SettingOutlined aria-hidden="true" />, menuGroup: "系统管理", ...accessPolicies.systemView },
      },
      {
        path: "/403",
        name: "PermissionDenied",
        component: PermissionDenied,
        meta: { title: "无权限", hideInMenu: true, hideInTabs: true },
      },
    ],
  },
  {
    path: "*",
    name: "NotFound",
    component: NotFound,
    meta: { title: "页面不存在", requiresAuth: false },
  },
];
