import type { Tab, TabRouteMeta } from "./types";

interface TabLocation {
  pathname: string;
  search: string;
  hash: string;
}

interface TabRoute<Params> {
  path: string;
  name?: string;
  meta?: TabRouteMeta<Params>;
}

export function getRouteTabKey(location: Partial<TabLocation>, tabBySearch = false) {
  const pathname = location.pathname ?? "/";
  if (!tabBySearch || !location.search) return pathname;

  const search = new URLSearchParams(location.search);
  search.sort();
  const normalized = search.toString();
  return normalized ? `${pathname}?${normalized}` : pathname;
}

export function createRouteTab<Params>(
  location: TabLocation,
  route: TabRoute<Params>,
  params: Params,
): Tab | undefined {
  if (route.meta?.hideInTabs) return undefined;

  return {
    key: getRouteTabKey(location, route.meta?.tabBySearch),
    title: route.meta?.tabTitle?.(params) ?? route.meta?.title ?? route.name ?? route.path,
    path: location.pathname + location.search + location.hash,
    closable: route.meta?.closable !== false,
    cacheable: route.meta?.cacheable !== false,
  };
}
