import type { Path } from "react-router";
import type { RouteConfig, Tab } from "@/types";

export function getRouteTabKey(location: Partial<Path>, route?: RouteConfig) {
  const pathname = location.pathname ?? "/";
  if (!route?.meta?.tabBySearch || !location.search) return pathname;

  const search = new URLSearchParams(location.search);
  search.sort();
  const normalized = search.toString();
  return normalized ? `${pathname}?${normalized}` : pathname;
}

export function createRouteTab(location: Path, route: RouteConfig): Tab {
  return {
    key: getRouteTabKey(location, route),
    title: route.meta?.title ?? route.name ?? route.path,
    path: location.pathname + location.search + location.hash,
    closable: route.meta?.closable !== false,
    cacheable: route.meta?.cacheable !== false,
  };
}
