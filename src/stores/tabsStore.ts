import { create } from "zustand";
import type { Tab, TabContextActions, TabContextState } from "@/types";

export const HOME_TAB_PATH = "/dashboard";
const MAX_OPEN_TABS = 20;
const MAX_CACHED_TABS = 8;

interface TabItem extends Tab {
  lastTime: number;
}

interface TabsState extends TabContextState {
  tabs: TabItem[];
  cachedKeys: string[];
}

export type TabsStore = TabsState & TabContextActions;

function createInitialState(): TabsState {
  return {
    tabs: [
      {
        key: HOME_TAB_PATH,
        title: "运营概览",
        path: HOME_TAB_PATH,
        closable: false,
        lastTime: Date.now(),
      },
    ],
    activeTabKey: HOME_TAB_PATH,
    cachedKeys: [HOME_TAB_PATH],
  };
}

function getOldestClosableTab(tabs: TabItem[]) {
  return tabs.reduce<TabItem | undefined>((oldest, tab) => {
    if (tab.closable !== false && (!oldest || tab.lastTime < oldest.lastTime)) {
      return tab;
    }
    return oldest;
  }, undefined);
}

function retainTab(cachedKeys: string[], tabs: TabItem[], tab: TabItem) {
  if (tab.cacheable === false) {
    return cachedKeys.includes(tab.key)
      ? cachedKeys.filter((key) => key !== tab.key)
      : cachedKeys;
  }

  if (cachedKeys.at(-1) === tab.key) return cachedKeys;

  const nextKeys = cachedKeys.filter((key) => key !== tab.key);
  if (nextKeys.length >= MAX_CACHED_TABS) {
    const victim = nextKeys.findIndex((key) =>
      tabs.some((entry) => entry.key === key && entry.closable !== false),
    );
    if (victim === -1) return cachedKeys;
    nextKeys.splice(victim, 1);
  }
  return [...nextKeys, tab.key];
}

function visitTab(state: TabsState, tab: Tab): TabsState {
  const existing = state.tabs.find((entry) => entry.key === tab.key);
  let { tabs, cachedKeys } = state;

  if (!existing && tabs.length >= MAX_OPEN_TABS) {
    const victim = getOldestClosableTab(tabs);
    if (!victim) return { ...state, activeTabKey: tab.key };
    tabs = tabs.filter((entry) => entry.key !== victim.key);
    cachedKeys = cachedKeys.filter((key) => key !== victim.key);
  }

  const nextTab = {
    ...existing,
    ...tab,
    lastTime: Math.max(Date.now(), ...tabs.map((entry) => entry.lastTime + 1)),
  };
  tabs = existing
    ? tabs.map((entry) => (entry.key === nextTab.key ? nextTab : entry))
    : [...tabs, nextTab];

  return {
    tabs,
    activeTabKey: nextTab.key,
    cachedKeys: retainTab(cachedKeys, tabs, nextTab),
  };
}

export const useTabsStore = create<TabsStore>((set, get) => ({
  ...createInitialState(),
  addTab: (tab) => set((state) => visitTab(state, tab)),
  setActiveTab: (key) =>
    set((state) => {
      const tab = state.tabs.find((entry) => entry.key === key);
      return tab ? visitTab(state, tab) : { activeTabKey: key };
    }),
  removeTab: (key) => {
    get().removeTabs([key]);
  },
  removeTabs: (keys, activeTabKey = get().activeTabKey) => {
    const state = get();
    const removed = new Set(
      state.tabs.filter((tab) => tab.closable !== false && keys.includes(tab.key))
        .map((tab) => tab.key),
    );
    if (removed.size === 0) return;

    const tabs = state.tabs.filter((tab) => !removed.has(tab.key));
    let nextTab: Tab | undefined;
    if (removed.has(activeTabKey)) {
      const index = state.tabs.findIndex((tab) => tab.key === activeTabKey);
      const survives = (tab: Tab) => !removed.has(tab.key);
      nextTab = state.tabs.slice(index + 1).find(survives)
        ?? state.tabs.slice(0, index).reverse().find(survives);
    }

    set({
      tabs,
      activeTabKey: nextTab?.key ?? activeTabKey,
      cachedKeys: state.cachedKeys.filter((key) => !removed.has(key)),
    });
    return nextTab;
  },
  clearCache: (key) =>
    set((state) => ({ cachedKeys: state.cachedKeys.filter((entry) => entry !== key) })),
  clearAllCache: () =>
    set((state) => ({
      cachedKeys: state.cachedKeys.filter((key) =>
        state.tabs.some((tab) => tab.key === key && tab.closable === false),
      ),
    })),
  resetTabs: () => set(createInitialState()),
}));
