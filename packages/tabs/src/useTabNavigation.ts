import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useStore } from "zustand";
import type { TabsStore } from "./store";
import type { Tab } from "./types";

export interface TabNavigationOptions {
  currentTab: Tab | undefined;
  currentPath: string;
  visitKey: string;
  navigate: (path: string) => void;
}

export function useTabNavigation(
  store: TabsStore,
  { currentTab, currentPath, visitKey, navigate }: TabNavigationOptions,
) {
  const tabs = useStore(store, (state) => state.tabs);
  const { key: activeTabKey = "", title = "", path = "", closable, cacheable } = currentTab ?? {};
  const navigation = useRef({ activeTabKey, currentPath, navigate });

  useLayoutEffect(() => {
    navigation.current = { activeTabKey, currentPath, navigate };
  }, [activeTabKey, currentPath, navigate]);

  useEffect(() => {
    const { addTab, setActiveTab } = store.getState();
    if (activeTabKey) {
      addTab({ key: activeTabKey, title, path, closable, cacheable });
    } else {
      setActiveTab("");
    }
  }, [store, activeTabKey, title, path, closable, cacheable, visitKey]);

  const actions = useMemo(() => {
    const closeTabs = (keys: string[], preferredPath?: string) => {
      const { activeTabKey, currentPath, navigate } = navigation.current;
      const nextTab = store.getState().removeTabs(keys, activeTabKey);
      const nextPath = preferredPath ?? nextTab?.path;
      if (nextPath && nextPath !== currentPath) navigate(nextPath);
    };

    return {
      selectTab(key: string) {
        const { currentPath, navigate } = navigation.current;
        const tab = store.getState().tabs.find((entry) => entry.key === key);
        if (tab && tab.path !== currentPath) navigate(tab.path);
      },
      openTab(path: string) {
        const { activeTabKey, currentPath, navigate } = navigation.current;
        if (path === activeTabKey) return;

        const existing = store.getState().tabs.find((tab) => tab.key === path);
        const nextPath = existing?.path ?? path;
        if (nextPath !== currentPath) navigate(nextPath);
      },
      closeTab(key = navigation.current.activeTabKey) {
        closeTabs([key]);
      },
      closeTabs,
      closeAllTabs() {
        const { activeTabKey, currentPath, navigate } = navigation.current;
        const { path } = store.getState().removeAllTabs(activeTabKey);
        if (path && path !== currentPath) navigate(path);
      },
    };
  }, [store]);

  return { tabs, activeTabKey, ...actions };
}
