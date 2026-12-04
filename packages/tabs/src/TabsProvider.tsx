import { useMemo, type ReactNode } from "react";
import { TabActionsContext, TabsStateContext } from "./TabsContext";
import type { TabsStore } from "./store";
import type { useTabCache } from "./useTabCache";
import { useTabNavigation, type TabNavigationOptions } from "./useTabNavigation";

interface TabsProviderProps extends TabNavigationOptions {
  store: TabsStore;
  aliveRef: ReturnType<typeof useTabCache>["aliveRef"];
  children: ReactNode;
}

export function TabsProvider({ store, aliveRef, children, ...navigationOptions }: TabsProviderProps) {
  const { tabs, activeTabKey, selectTab, openTab, closeTab, closeTabs, closeAllTabs } =
    useTabNavigation(store, navigationOptions);
  const state = useMemo(() => ({ tabs, activeTabKey }), [tabs, activeTabKey]);
  const actions = useMemo(() => ({
    selectTab,
    openTab,
    closeTab,
    closeTabs,
    closeAllTabs,
    refreshTab: () => aliveRef.current?.refresh(),
  }), [selectTab, openTab, closeTab, closeTabs, closeAllTabs, aliveRef]);

  return (
    <TabActionsContext.Provider value={actions}>
      <TabsStateContext.Provider value={state}>{children}</TabsStateContext.Provider>
    </TabActionsContext.Provider>
  );
}
