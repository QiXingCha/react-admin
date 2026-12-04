import { Suspense, ViewTransition, useMemo, useState } from "react";
import { Button, Layout, Menu, Spin, Tooltip, type MenuProps } from "antd";
import {
  ReloadOutlined,
  AppstoreOutlined,
  ExperimentOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from "@ant-design/icons";
import { createPath, matchRoutes, useLocation, useOutlet } from "react-router";
import {
  createRouteTab,
  TabCache,
  TabPage,
  TabsProvider,
  useTabCache,
  useTabActions,
} from "@react-admin/tabs";
import { TabBar } from "@react-admin/tabs-antd";
import { PageLoading } from "@/components/PageLoading";
import { RouteErrorBoundary } from "@/components/RouteErrorBoundary";
import { appConfig, isDemo } from "@/config/app";
import { ROUTE_TRANSITION_TYPE, useRouteNavigate } from "@/hooks/useRouteNavigate";
import { tabsStore } from "@/stores/tabsStore";
import type { RouteConfig } from "@/types";
import { AppHeader } from "./AppHeader";
import styles from "./AppLayout.module.css";
import "./AppLayout.transition.css";

const { Sider, Content } = Layout;
const compactSidebar = "(max-width: 767.98px)";
const emptyRoutes: RouteConfig[] = [];
const routeTransition = {
  [ROUTE_TRANSITION_TYPE]: "route-change",
  default: "none",
};

interface AppLayoutProps {
  routes?: RouteConfig[];
}

function buildMenuItems(routes: RouteConfig[], grouped = false): NonNullable<MenuProps["items"]> {
  const groups = new Map<string, NonNullable<MenuProps["items"]>>();
  const items: NonNullable<MenuProps["items"]> = [];
  for (const route of routes) {
    if (route.path === "*" || route.path === "/403" || route.meta?.hideInMenu) continue;
    const item = {
      key: route.path,
      icon: route.meta?.icon,
      label: route.meta?.title || route.name,
    };
    const group = grouped && route.meta?.menuGroup;
    if (!group) {
      items.push(item);
      continue;
    }
    const existing = groups.get(group);
    if (existing) existing.push(item);
    else {
      const children = [item];
      groups.set(group, children);
      items.push({ type: "group", key: group, label: group, children });
    }
  }
  return items;
}

function TabsToolbar({ collapsed, onToggleSidebar }: {
  collapsed: boolean;
  onToggleSidebar: () => void;
}) {
  const { refreshTab } = useTabActions();
  const sidebarAction = collapsed ? "展开侧边栏" : "收起侧边栏";

  return (
    <div className={styles.tabBarWrapper}>
      <TabBar />
      <div className={styles.tabBarActions}>
        <Tooltip title="刷新当前页">
          <Button
            type="text"
            size="small"
            icon={<ReloadOutlined />}
            aria-label="刷新当前页"
            onClick={refreshTab}
          />
        </Tooltip>
        <Tooltip title={sidebarAction}>
          <Button
            type="text"
            size="small"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            aria-label={sidebarAction}
            aria-controls="app-sidebar"
            aria-expanded={!collapsed}
            onClick={onToggleSidebar}
          />
        </Tooltip>
      </div>
    </div>
  );
}

function AppLayout({ routes = emptyRoutes }: AppLayoutProps) {
  const [collapsed, setCollapsed] = useState(() => window.matchMedia(compactSidebar).matches);
  const location = useLocation();
  const outlet = useOutlet();
  const menuItems = useMemo(() => buildMenuItems(routes, !collapsed), [routes, collapsed]);
  const tabMenuItems = useMemo(
    () => buildMenuItems(routes.filter((route) => !route.meta?.hideInTabs)),
    [routes],
  );
  const { pathname, key: visitKey } = location;
  const currentPath = createPath(location);
  const matches = useMemo(
    () => matchRoutes(routes, pathname),
    [routes, pathname],
  );
  const menuPath = matches?.[0]?.route.path;
  const match = matches?.at(-1);
  const currentTab = match && createRouteTab(location, match.route, match.params);
  const routeKey = currentTab?.key ?? pathname;
  const { aliveRef, cacheKeys, activeCacheKey } = useTabCache(tabsStore, routeKey, visitKey);
  const navigate = useRouteNavigate({
    aliveRef,
    cacheKeys,
    routes,
    activeTabKey: currentTab?.key ?? "",
    currentPath,
  });
  const breadcrumbItems = [
    { title: menuPath === appConfig.home.path ? appConfig.home.title : appConfig.name },
    ...(matches ?? [])
      .filter(({ route }) => route.path !== appConfig.home.path)
      .map(({ route }) => ({ title: route.meta?.title ?? route.name ?? route.path })),
  ];

  const handleMenuClick: MenuProps["onClick"] = ({ key }) => {
    navigate(key);
    if (window.matchMedia(compactSidebar).matches) setCollapsed(true);
  };

  return (
    <TabsProvider
      store={tabsStore}
      currentTab={currentTab}
      currentPath={currentPath}
      visitKey={visitKey}
      navigate={navigate}
      aliveRef={aliveRef}
    >
      <Layout className={styles.layout}>
        <Sider
          trigger={null}
          collapsible
          collapsed={collapsed}
          width={218}
          collapsedWidth={64}
          breakpoint="md"
          onBreakpoint={setCollapsed}
          className={styles.sider}
          id="app-sidebar"
        >
          <button type="button" className={styles.logo} onClick={() => navigate(appConfig.home.path)} aria-label={appConfig.home.title}>
            <span className={styles.logoMark} aria-hidden="true"><AppstoreOutlined /></span>
            {!collapsed && <strong>{appConfig.name}</strong>}
          </button>
          <Menu
            mode="inline"
            theme="light"
            selectedKeys={menuPath ? [menuPath] : []}
            items={menuItems}
            onClick={handleMenuClick}
            inlineCollapsed={collapsed}
            inlineIndent={14}
            className={styles.menu}
          />
          {isDemo && (
            <div className={styles.workspace} aria-label="演示环境">
              <ExperimentOutlined className={styles.workspaceIcon} aria-hidden="true" />
              {!collapsed && <span>演示环境</span>}
            </div>
          )}
        </Sider>
        <Layout
          className={`${styles.mainLayout} ${collapsed ? styles.mainLayoutCollapsed : ""}`}
        >
          <AppHeader
            breadcrumbItems={breadcrumbItems}
            tabMenuItems={tabMenuItems}
            settingsRoute={routes.find(({ path }) => path === appConfig.settingsPath)}
          />
          <TabsToolbar
            collapsed={collapsed}
            onToggleSidebar={() => setCollapsed((value) => !value)}
          />
          <Content className={styles.content}>
            <RouteErrorBoundary resetKey={activeCacheKey}>
              <ViewTransition default="none" update={routeTransition}>
                <div className={styles.routeViewport} data-route={routeKey}>
                  <TabCache activeCacheKey={activeCacheKey} aliveRef={aliveRef}>
                    <Suspense fallback={<PageLoading />}>
                      <ViewTransition default="none" enter="route-entry">
                        <TabPage className={styles.routePage}>
                          <RouteErrorBoundary>{outlet}</RouteErrorBoundary>
                        </TabPage>
                      </ViewTransition>
                    </Suspense>
                  </TabCache>
                  <div className={styles.loadingOverlay} role="status" aria-label="正在加载页面">
                    <Spin size="large" />
                  </div>
                </div>
              </ViewTransition>
            </RouteErrorBoundary>
          </Content>
        </Layout>
      </Layout>
    </TabsProvider>
  );
}

export default AppLayout;
