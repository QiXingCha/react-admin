import { addTransitionType, startTransition, useContext } from "react";
import { matchRoutes, parsePath, useNavigate } from "react-router";
import {
  KeepAliveContext,
  type KeepAliveContextValue,
} from "@/contexts/KeepAliveContext";
import { getRouteTabKey } from "@/routes/tabs";

export const ROUTE_TRANSITION_TYPE = "route-navigation";

export function useRouteNavigate(layoutCache?: KeepAliveContextValue) {
  const navigate = useNavigate();
  const context = useContext(KeepAliveContext);
  const cache = layoutCache ?? context;

  return (path: string) => {
    // 已挂载页面能参与前后快照，首次打开的页面会在懒加载完成后入场。
    const location = parsePath(path);
    const route = cache && matchRoutes(cache.routes, location)?.at(-1)?.route;
    const tabKey = getRouteTabKey(location, route ?? undefined);
    const targetKey = cache?.cacheKeys.get(tabKey);
    const hasCachedPage = cache?.aliveRef.current?.getCacheNodes().some(
      ({ cacheKey }) => cacheKey === targetKey,
    );
    if (
      !hasCachedPage ||
      tabKey === cache?.activeTabKey ||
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
