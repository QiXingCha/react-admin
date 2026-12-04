export const appConfig = {
  name: "后台管理模板",
  home: { path: "/dashboard", title: "工作台" },
  settingsPath: "/settings",
  maxOpenTabs: 20,
  maxCachedTabs: 8,
  storageNamespace: "react-admin-template",
};

export const isDemo = import.meta.env.DEV && import.meta.env.MODE !== "backend";
