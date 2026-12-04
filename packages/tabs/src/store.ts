import { createStore } from "zustand/vanilla";
import type { Tab } from "./types";

interface TabItem extends Tab {
  lastTime: number;
}

interface TabsState {
  tabs: TabItem[];
  activeTabKey: string;
  cachedKeys: string[];
}

interface TabsActions {
  addTab: (tab: Tab) => void;
  removeTab: (key: string) => void;
  removeTabs: (keys: string[], activeTabKey?: string) => Tab | undefined;
  removeAllTabs: (activeTabKey?: string) => Tab;
  setActiveTab: (key: string) => void;
  clearCache: (key: string) => void;
  clearAllCache: () => void;
  resetTabs: () => void;
}

export interface TabsOptions {
  homeTab: Omit<Tab, "closable">;
  maxOpenTabs?: number;
  maxCachedTabs?: number;
}

export type TabsStore = ReturnType<typeof createTabsStore>;

function createInitialState(homeTab: TabsOptions["homeTab"], maxCachedTabs: number): TabsState {
  return {
    tabs: [{ ...homeTab, closable: false, lastTime: Date.now() }],
    activeTabKey: homeTab.key,
    cachedKeys: maxCachedTabs > 0 && homeTab.cacheable !== false ? [homeTab.key] : [],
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

function retainTab(cachedKeys: string[], tabs: TabItem[], tab: TabItem, maxCachedTabs: number) {
  if (maxCachedTabs === 0 || tab.cacheable === false) {
    return cachedKeys.includes(tab.key)
      ? cachedKeys.filter((key) => key !== tab.key)
      : cachedKeys;
  }

  if (cachedKeys.at(-1) === tab.key) return cachedKeys;

  const nextKeys = cachedKeys.filter((key) => key !== tab.key);
  if (nextKeys.length >= maxCachedTabs) {
    const victim = nextKeys.findIndex((key) =>
      tabs.some((entry) => entry.key === key && entry.closable !== false),
    );
    if (victim === -1) return cachedKeys;
    nextKeys.splice(victim, 1);
  }
  return [...nextKeys, tab.key];
}

function visitTab(
  state: TabsState,
  tab: Tab,
  { homeTab, maxOpenTabs, maxCachedTabs }: Required<TabsOptions>,
): TabsState {
  const existing = state.tabs.find((entry) => entry.key === tab.key);
  let { tabs, cachedKeys } = state;

  if (!existing && tabs.length >= maxOpenTabs) {
    const victim = getOldestClosableTab(tabs);
    if (!victim) return { ...state, activeTabKey: tab.key };
    tabs = tabs.filter((entry) => entry.key !== victim.key);
    cachedKeys = cachedKeys.filter((key) => key !== victim.key);
  }

  const nextTab = {
    ...existing,
    ...tab,
    closable: tab.key === homeTab.key ? false : tab.closable ?? existing?.closable,
    lastTime: Math.max(Date.now(), ...tabs.map((entry) => entry.lastTime + 1)),
  };
  tabs = existing
    ? tabs.map((entry) => (entry.key === nextTab.key ? nextTab : entry))
    : [...tabs, nextTab];

  return {
    tabs,
    activeTabKey: nextTab.key,
    cachedKeys: retainTab(cachedKeys, tabs, nextTab, maxCachedTabs),
  };
}

export function createTabsStore({ homeTab, maxOpenTabs = 20, maxCachedTabs = 8 }: TabsOptions) {
  const options = { homeTab, maxOpenTabs, maxCachedTabs };

  return createStore<TabsState & TabsActions>((set, get) => ({
    ...createInitialState(homeTab, maxCachedTabs),
    addTab: (tab) => set((state) => visitTab(state, tab, options)),
    setActiveTab: (key) =>
      set((state) => {
        const tab = state.tabs.find((entry) => entry.key === key);
        return tab ? visitTab(state, tab, options) : { activeTabKey: key };
      }),
    removeTab: (key) => {
      get().removeTabs([key]);
    },
    removeTabs: (keys, activeTabKey = get().activeTabKey) => {
      const state = get();
      const removed = new Set(
        state.tabs
          .filter((tab) => tab.closable !== false && keys.includes(tab.key))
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
    removeAllTabs: (activeTabKey) => {
      const { tabs, removeTabs } = get();
      removeTabs(tabs.map(({ key }) => key), activeTabKey);
      return tabs.find(({ key }) => key === homeTab.key) ?? homeTab;
    },
    clearCache: (key) =>
      set((state) => ({ cachedKeys: state.cachedKeys.filter((entry) => entry !== key) })),
    clearAllCache: () =>
      set((state) => ({
        cachedKeys: state.cachedKeys.filter((key) =>
          state.tabs.some((tab) => tab.key === key && tab.closable === false),
        ),
      })),
    resetTabs: () => set(createInitialState(homeTab, maxCachedTabs)),
  }));
}
