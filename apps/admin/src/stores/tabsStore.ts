import { createTabsStore } from "@react-admin/tabs";
import { appConfig } from "@/config/app";

export const tabsStore = createTabsStore({
  homeTab: { key: appConfig.home.path, ...appConfig.home },
  maxOpenTabs: appConfig.maxOpenTabs,
  maxCachedTabs: appConfig.maxCachedTabs,
});
