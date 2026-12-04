import { createContext, useContext, useMemo } from "react";
import type { useTabNavigation } from "./useTabNavigation";

type TabNavigation = ReturnType<typeof useTabNavigation>;
type TabsState = Pick<TabNavigation, "tabs" | "activeTabKey">;
type TabActions = Omit<TabNavigation, keyof TabsState> & {
  refreshTab: () => void;
};

export const TabsStateContext = createContext<TabsState | null>(null);
export const TabActionsContext = createContext<TabActions | null>(null);

export function useTabActions() {
  const actions = useContext(TabActionsContext);
  if (!actions) {
    throw new Error("useTabActions() 必须在 TabsProvider 下调用");
  }
  return actions;
}

export function useTabs() {
  const state = useContext(TabsStateContext);
  const actions = useContext(TabActionsContext);
  const tabs = useMemo(() => state && actions && { ...state, ...actions }, [state, actions]);
  if (!tabs) {
    throw new Error("useTabs() 必须在 TabsProvider 下调用");
  }
  return tabs;
}
