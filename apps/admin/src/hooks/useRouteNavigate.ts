import { addTransitionType, startTransition } from "react";
import { matchRoutes, parsePath, useNavigate } from "react-router";
import { getRouteTabKey, type useTabCache } from "@react-admin/tabs";
import type { RouteConfig } from "@/types";

export const ROUTE_TRANSITION_TYPE = "route-navigation";

type RouteNavigationCache = Pick<ReturnType<typeof useTabCache>, "aliveRef" | "cacheKeys"> & {
  routes: RouteConfig[];
  activeTabKey: string;
  currentPath: string;
};

export function useRouteNavigate({
  aliveRef,
  cacheKeys,
  routes,
  activeTabKey,
  currentPath,
}: RouteNavigationCache) {
  const navigate = useNavigate();

  return (path: string) => {
    if (path === currentPath) return;

    // 已挂载页面能参与前后快照，首次打开的页面会在懒加载完成后入场。
    const location = parsePath(path);
    const route = matchRoutes(routes, location)?.at(-1)?.route;
    const tabKey = getRouteTabKey(location, route?.meta?.tabBySearch);
    const targetKey = cacheKeys.get(tabKey);
    const hasCachedPage = aliveRef.current?.getCacheNodes().some(
      ({ cacheKey }) => cacheKey === targetKey,
    );
    if (
      !hasCachedPage ||
      tabKey === activeTabKey ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      navigate(path);
      return;
    }

    startTransition(() => {
      addTransitionType(ROUTE_TRANSITION_TYPE);
      navigate(path);
    });
  };
}
