import { useEffect } from "react";
import { useTabsStore } from "@/stores/tabsStore";
import type { Tab } from "@/types";

export function useKeepAliveTabs(
  currentTab: Tab | undefined,
  navigate: (path: string) => void,
) {
  const tabs = useTabsStore((state) => state.tabs);
  const addTab = useTabsStore((state) => state.addTab);
  const setActiveTab = useTabsStore((state) => state.setActiveTab);

  useEffect(() => {
    if (currentTab) {
      addTab(currentTab);
    } else {
      setActiveTab("");
    }
  }, [currentTab, addTab, setActiveTab]);

  const handleTabChange = (key: string) => {
    const tab = tabs.find((entry) => entry.key === key);
    if (tab) navigate(tab.path);
  };

  return { tabs, handleTabChange };
}
