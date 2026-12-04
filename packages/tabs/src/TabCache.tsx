import type { ReactNode } from "react";
import { KeepAlive } from "keepalive-for-react";
import type { useTabCache } from "./useTabCache";

type TabCacheProps = Pick<ReturnType<typeof useTabCache>, "activeCacheKey" | "aliveRef"> & {
  children: ReactNode;
};

export function TabCache({ activeCacheKey, aliveRef, children }: TabCacheProps) {
  // 缓存实例的淘汰统一由标签状态决定。
  return (
    <KeepAlive activeCacheKey={activeCacheKey} aliveRef={aliveRef} max={Infinity}>
      {children}
    </KeepAlive>
  );
}
