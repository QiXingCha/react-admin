import { Suspense, ViewTransition, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Button, Layout, Menu, Spin, Tooltip, type MenuProps } from "antd";
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  ReloadOutlined,
  HomeOutlined,
} from "@ant-design/icons";
import { matchRoutes, useLocation, useOutlet } from "react-router";
import { KeepAlive, useKeepAliveContext } from "keepalive-for-react";
import { RouteErrorBoundary } from "@/components/RouteErrorBoundary";
import { pinAdminDemo } from "@/features/pin/runtime";
import { KeepAliveContext } from "@/contexts/KeepAliveContext";
import { useKeepAliveTabs } from "@/hooks/useKeepAliveTabs";
import { useRouteCache } from "@/hooks/useRouteCache";
import { ROUTE_TRANSITION_TYPE, useRouteNavigate } from "@/hooks/useRouteNavigate";
import { createRouteTab } from "@/routes/tabs";
import { HOME_TAB_PATH, useTabsStore } from "@/stores/tabsStore";
import type { RouteConfig } from "@/types";
import { AppHeader } from "./AppHeader";
import { TabBar } from "./TabBar";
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

function LoadingFallback() {
  return (
    <div className={styles.loadingOverlay} role="status" aria-label="正在加载页面">
      <Spin size="large" />
    </div>
  );
}

function RoutePage({ children }: { children: ReactNode }) {
  const { active } = useKeepAliveContext();
  const pageRef = useRef<HTMLDivElement>(null);
  const scrollTop = useRef(0);

  useLayoutEffect(() => {
    const page = pageRef.current;
    if (!active || !page || scrollTop.current === 0) return;

    // KeepAlive 会重新接入缓存节点，接入后才能恢复该页的滚动位置。
    queueMicrotask(() => {
      if (page.isConnected) page.scrollTop = scrollTop.current;
    });
  }, [active]);

  return (
    <div
      ref={pageRef}
      className={styles.routePage}
      onScroll={({ currentTarget }) => {
        if (currentTarget.isConnected) scrollTop.current = currentTarget.scrollTop;
      }}
    >
      {children}
    </div>
  );
}

function AppLayout({ routes = emptyRoutes }: AppLayoutProps) {
  const [collapsed, setCollapsed] = useState(() => window.matchMedia(compactSidebar).matches);
  const location = useLocation();
  const outlet = useOutlet();
  const removeTabs = useTabsStore((state) => state.removeTabs);
  const menuItems = useMemo(() => buildMenuItems(routes, !collapsed), [routes, collapsed]);
  const tabMenuItems = useMemo(
    () => buildMenuItems(routes.filter((route) => !route.meta?.hideInTabs)),
    [routes],
  );
  const { pathname, search, hash } = location;
  const matches = useMemo(
    () => matchRoutes(routes, pathname),
    [routes, pathname],
  );
  const menuPath = matches?.[0]?.route.path;
  const matchedRoute = matches?.at(-1)?.route;
  const currentTab = useMemo(
    () =>
      matchedRoute && !matchedRoute.meta?.hideInTabs
        ? createRouteTab(location, matchedRoute)
        : undefined,
    [location, matchedRoute],
  );
  const activeTabKey = currentTab?.key ?? "";
  const routeKey = currentTab?.key ?? pathname;
  const { aliveRef, cacheKeys, activeCacheKey } = useRouteCache(routeKey, location.key);
  const transitionCache = { aliveRef, cacheKeys, routes, activeTabKey };
  const navigate = useRouteNavigate(transitionCache);
  const { tabs, handleTabChange } = useKeepAliveTabs(currentTab, navigate);

  const breadcrumbItems = [
    { title: pathname === HOME_TAB_PATH ? "运营概览" : "豆伴管理后台" },
    ...(matches ?? [])
      .filter(({ route }) => route.path !== HOME_TAB_PATH)
      .map(({ route }) => ({ title: route.meta?.title ?? route.name ?? route.path })),
  ];

  const handleTabsClose = (keys: string[], preferredPath?: string) => {
    const nextTab = removeTabs(keys, activeTabKey);
    const nextPath = preferredPath ?? nextTab?.path;
    if (nextPath && nextPath !== pathname + search + hash) navigate(nextPath);
  };

  const handleMenuClick: MenuProps["onClick"] = ({ key }) => {
    navigate(key);
    if (window.matchMedia(compactSidebar).matches) setCollapsed(true);
  };

  const handleOpenTab = (path: string) => {
    if (path === activeTabKey) return;

    const existingTab = tabs.find((tab) => tab.key === path);
    navigate(existingTab?.path ?? path);
  };

  return (
    <KeepAliveContext.Provider value={transitionCache}>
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
          <button type="button" className={styles.logo} onClick={() => navigate(HOME_TAB_PATH)} aria-label="豆伴运营概览">
            <img src="/pin/brand.png" width={40} height={40} alt="" />
            {!collapsed && <span><strong>豆伴</strong><small>管理后台</small></span>}
          </button>
          <Menu
            mode="inline"
            theme="light"
            selectedKeys={menuPath ? [menuPath] : []}
            items={menuItems}
            onClick={handleMenuClick}
            inlineCollapsed={collapsed}
            className={styles.menu}
          />
          <div className={styles.workspace} aria-label={pinAdminDemo ? "演示环境" : "豆伴工作区"}>
            <HomeOutlined className={styles.workspaceIcon} aria-hidden="true" />
            {!collapsed && <span>{pinAdminDemo ? "演示环境" : "豆伴工作区"}</span>}
          </div>
        </Sider>
        <Layout
          className={`${styles.mainLayout} ${collapsed ? styles.mainLayoutCollapsed : ""}`}
        >
          <AppHeader
            breadcrumbItems={breadcrumbItems}
            tabMenuItems={tabMenuItems}
            onOpenTab={handleOpenTab}
          />
          <div className={styles.tabBarWrapper}>
            <TabBar
              tabs={tabs}
              activeTabKey={activeTabKey}
              onTabChange={handleTabChange}
              onTabsClose={handleTabsClose}
            />
            <div className={styles.tabBarActions}>
              <Tooltip title="刷新当前页">
                <Button
                  type="text"
                  size="small"
                  icon={<ReloadOutlined />}
                  aria-label="刷新当前页"
                  onClick={() => aliveRef.current?.refresh()}
                />
              </Tooltip>
              <Button
                type="text"
                size="small"
                icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                aria-label={collapsed ? "展开侧边栏" : "收起侧边栏"}
                aria-controls="app-sidebar"
                aria-expanded={!collapsed}
                onClick={() => setCollapsed((value) => !value)}
              />
            </div>
          </div>
          <Content className={styles.content}>
            <RouteErrorBoundary resetKey={activeCacheKey}>
              <ViewTransition default="none" update={routeTransition}>
                <div className={styles.routeViewport} data-route={routeKey}>
                  {/* 页面缓存的淘汰统一由标签仓库决定。 */}
                  <KeepAlive
                    activeCacheKey={activeCacheKey}
                    max={Infinity}
                    aliveRef={aliveRef}
                  >
                    <Suspense fallback={<LoadingFallback />}>
                      <ViewTransition default="none" enter="route-entry">
                        <RoutePage>
                          <RouteErrorBoundary>{outlet}</RouteErrorBoundary>
                        </RoutePage>
                      </ViewTransition>
                    </Suspense>
                  </KeepAlive>
                </div>
              </ViewTransition>
            </RouteErrorBoundary>
          </Content>
        </Layout>
      </Layout>
    </KeepAliveContext.Provider>
  );
}

export default AppLayout;
