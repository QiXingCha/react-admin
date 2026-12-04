/* eslint-disable react-refresh/only-export-components */
import { lazy } from "react";
import {
  AppstoreOutlined,
  BgColorsOutlined,
  IdcardOutlined,
  PictureOutlined,
  UserSwitchOutlined,
  TeamOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import type { RouteConfig } from "@/types";
import AppLayout from "@/components/Layout/AppLayout";
import { accessPolicies } from "./permission";

const Dashboard = lazy(() => import("../pages/Dashboard"));
const PinProjects = lazy(() => import("../pages/PinProjects"));
const PinMembers = lazy(() => import("../pages/PinMembers"));
const PinColors = lazy(() => import("../pages/PinColors"));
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
    meta: { title: "豆伴管理后台" },
    children: [
      {
        path: "/dashboard",
        name: "Dashboard",
        component: Dashboard,
        meta: { title: "运营概览", icon: <AppstoreOutlined />, closable: false, menuGroup: "运营管理" },
      },
      {
        path: "/projects",
        name: "PinProjects",
        component: PinProjects,
        meta: { title: "作品库", icon: <PictureOutlined />, menuGroup: "运营管理", ...accessPolicies.pinProjectView },
      },
      {
        path: "/members",
        name: "PinMembers",
        component: PinMembers,
        meta: { title: "豆伴用户", icon: <IdcardOutlined />, menuGroup: "运营管理", ...accessPolicies.pinMemberView },
      },
      {
        path: "/colors",
        name: "PinColors",
        component: PinColors,
        meta: { title: "MARD 色卡", icon: <BgColorsOutlined />, menuGroup: "运营管理" },
      },
      {
        path: "/users",
        name: "UserManagement",
        component: UserList,
        meta: { title: "后台账号", icon: <UserSwitchOutlined />, menuGroup: "系统管理", ...accessPolicies.userView },
      },
      {
        path: "/user/:id",
        name: "UserDetail",
        component: UserDetail,
        meta: { title: "用户详情", hideInMenu: true, ...accessPolicies.userView },
      },
      {
        path: "/roles",
        name: "RoleManagement",
        component: RoleList,
        meta: { title: "角色管理", icon: <TeamOutlined />, menuGroup: "系统管理", ...accessPolicies.roleView },
      },
      {
        path: "/settings",
        name: "SystemSettings",
        component: SystemSettings,
        meta: { title: "系统设置", icon: <SettingOutlined />, menuGroup: "系统管理", ...accessPolicies.systemView },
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
