import { useLayoutEffect, useRef, type ReactNode } from "react";
import { useKeepAliveContext } from "keepalive-for-react";

interface TabPageProps {
  children: ReactNode;
  className?: string;
}

export function TabPage({ children, className }: TabPageProps) {
  const { active } = useKeepAliveContext();
  const pageRef = useRef<HTMLDivElement>(null);
  const scrollTop = useRef(0);

  useLayoutEffect(() => {
    const page = pageRef.current;
    if (!active || !page || scrollTop.current === 0) return;

    // KeepAlive 重新接入缓存节点后，再恢复该页的滚动位置。
    queueMicrotask(() => {
      if (page.isConnected) page.scrollTop = scrollTop.current;
    });
  }, [active]);

  return (
    <div
      ref={pageRef}
      className={className}
      onScroll={({ currentTarget }) => {
        if (currentTarget.isConnected) scrollTop.current = currentTarget.scrollTop;
      }}
    >
      {children}
    </div>
  );
}
