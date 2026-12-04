import { Suspense, useEffect, useMemo } from "react";
import { Button } from "antd";
import { Routes, Route, Navigate } from "react-router";
import { getCurrentUser } from "@/api/auth";
import { AuthGuard } from "@/components/AuthGuard";
import { PageStatus } from "@/components/PageStatus";
import useAuth from "@/hooks/useAuth";
import { appConfig } from "@/config/app";
import type { RouteConfig, UserInfo } from "@/types";
import { appRoutes } from "./routes";
import { filterAccessibleRoutes } from "./permission";

function renderRoutes(routes: RouteConfig[], user: UserInfo | null) {
  return routes.map((route) => {
    const Component = route.component;
    const children = route.children;

    return (
      <Route
        key={route.path}
        path={route.path}
        element={
          <AuthGuard policy={route.meta}>
            <Component routes={children && filterAccessibleRoutes(children, user)} />
          </AuthGuard>
        }
      >
        {route.name === "AppLayout" && (
          <Route index element={<Navigate to={appConfig.home.path} replace />} />
        )}
        {children && renderRoutes(children, user)}
      </Route>
    );
  });
}

function StartupLoading() {
  return (
    <div className="app-startup" role="status" aria-label="正在加载应用">
      <span className="app-startup-spinner" aria-hidden="true" />
    </div>
  );
}

function RouterContainer() {
  const { user, initialized, initializationError, initialize, logout } = useAuth();
  const routeElements = useMemo(() => renderRoutes(appRoutes, user), [user]);

  useEffect(() => {
    void initialize(getCurrentUser);
  }, [initialize]);

  if (initializationError) {
    return (
      <PageStatus
        title="无法验证登录状态"
        description={initializationError}
        actions={[
          <Button key="retry" type="primary" onClick={() => void initialize(getCurrentUser)}>
            重试
          </Button>,
          <Button key="login" onClick={logout}>重新登录</Button>,
        ]}
      />
    );
  }

  if (!initialized) return <StartupLoading />;

  return (
    <Suspense fallback={<StartupLoading />}>
      <Routes>{routeElements}</Routes>
    </Suspense>
  );
}

export default RouterContainer;
