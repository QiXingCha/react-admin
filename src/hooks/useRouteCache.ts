import { useLayoutEffect, useRef, useState } from "react";
import { useKeepAliveRef } from "keepalive-for-react";
import useCachedKeys from "./useCachedKeys";

interface RouteCacheState {
  tabKey: string;
  visitKey: string;
  retainedKeys: string[];
  cacheKeys: Map<string, string>;
  activeCacheKey: string;
  activeInvalidated: boolean;
  nextId: number;
}

export function useRouteCache(tabKey: string, visitKey: string) {
  const aliveRef = useKeepAliveRef();
  const retainedKeys = useCachedKeys();
  const [cache, setCache] = useState<RouteCacheState>(() => {
    const activeCacheKey = `${tabKey}#0`;
    const cacheKeys = new Map<string, string>();
    if (retainedKeys.includes(tabKey)) cacheKeys.set(tabKey, activeCacheKey);
    return {
      tabKey,
      visitKey,
      retainedKeys,
      cacheKeys,
      activeCacheKey,
      activeInvalidated: false,
      nextId: 1,
    };
  });

  if (
    cache.tabKey !== tabKey ||
    cache.visitKey !== visitKey ||
    cache.retainedKeys !== retainedKeys
  ) {
    const cacheKeys = new Map(
      [...cache.cacheKeys].filter(([key]) => retainedKeys.includes(key)),
    );
    const retained = retainedKeys.includes(tabKey);
    const invalidated = cache.activeInvalidated ||
      (cache.retainedKeys.includes(tabKey) && !retained);
    // 保留正在离开的实例，重开时即使路径相同也分配新键。
    const sameVisit = cache.tabKey === tabKey &&
      (!invalidated || cache.visitKey === visitKey);
    const activeInvalidated = sameVisit && invalidated;
    const existingKey = sameVisit ? cache.activeCacheKey : cacheKeys.get(tabKey);
    const activeCacheKey = existingKey ?? `${tabKey}#${cache.nextId}`;
    if (retained && !activeInvalidated) cacheKeys.set(tabKey, activeCacheKey);
    setCache({
      tabKey,
      visitKey,
      retainedKeys,
      cacheKeys,
      activeCacheKey,
      activeInvalidated,
      nextId: existingKey === undefined ? cache.nextId + 1 : cache.nextId,
    });
  }

  const previousKeys = useRef<string[]>([]);
  const { cacheKeys, activeCacheKey } = cache;

  useLayoutEffect(() => {
    const keys = new Set([...cacheKeys.values(), activeCacheKey]);
    const removedKeys = previousKeys.current.filter((key) => !keys.has(key));
    if (removedKeys.length > 0) {
      void aliveRef.current?.destroy(removedKeys);
    }
    previousKeys.current = [...keys];
  }, [aliveRef, cacheKeys, activeCacheKey]);

  return { aliveRef, cacheKeys, activeCacheKey };
}
