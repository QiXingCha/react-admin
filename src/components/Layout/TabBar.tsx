import { useState } from "react";
import { Dropdown, type MenuProps } from "antd";
import { BorderOutlined, CloseOutlined, SwapOutlined } from "@ant-design/icons";
import { appConfig } from "@/config/app";
import type { Tab } from "@/types";
import styles from "./TabBar.module.css";

interface TabBarProps {
  tabs: Tab[];
  activeTabKey: string;
  onTabChange: (key: string) => void;
  onTabsClose: (keys: string[], preferredPath?: string) => void;
}

const bulkCloseItems: MenuProps["items"] = [
  { key: "closeOthers", icon: <SwapOutlined />, label: "关闭其他页" },
  { key: "closeAll", icon: <BorderOutlined />, label: "关闭所有页" },
];

const closableTabItems: MenuProps["items"] = [
  { key: "remove", icon: <CloseOutlined />, label: "关闭当前页" },
  { type: "divider" },
  ...bulkCloseItems,
];

export function TabBar({ tabs, activeTabKey, onTabChange, onTabsClose }: TabBarProps) {
  const [contextMenu, setContextMenu] = useState<{
    key: string;
    keyboardTrigger?: HTMLButtonElement;
  } | null>(null);

  const handleMenuClick = (action: string, tab: Tab) => {
    switch (action) {
      case "remove":
        onTabsClose([tab.key]);
        break;
      case "closeOthers":
        onTabsClose(
          tabs.filter(({ key }) => key !== tab.key).map(({ key }) => key),
          tab.key === activeTabKey ? undefined : tab.path,
        );
        break;
      case "closeAll":
        onTabsClose(
          tabs.map(({ key }) => key),
          tabs.find(({ key }) => key === appConfig.home.path)?.path ?? appConfig.home.path,
        );
        break;
    }
  };

  return (
    <nav className={styles.tabBar} aria-label="已打开的页面">
      <div className={styles.tabList}>
        {tabs.map((tab) => {
          const isActive = tab.key === activeTabKey;
          const closable = tab.closable !== false;
          const menuOpen = contextMenu?.key === tab.key;
          const keyboardTrigger = menuOpen ? contextMenu.keyboardTrigger : undefined;

          return (
            <div
              key={tab.key}
              className={styles.tabItem}
              data-active={isActive || undefined}
              data-closable={closable || undefined}
              onKeyDownCapture={(event) => {
                if (event.key !== "Escape" || !keyboardTrigger) return;
                event.stopPropagation();
                setContextMenu(null);
                keyboardTrigger.focus();
              }}
            >
              <Dropdown
                menu={{
                  items: closable ? closableTabItems : bulkCloseItems,
                  onClick: ({ key }) => handleMenuClick(key, tab),
                }}
                trigger={keyboardTrigger ? ["click"] : ["contextMenu"]}
                open={menuOpen}
                onOpenChange={(open) =>
                  setContextMenu((current) => {
                    if (open) return { key: tab.key };
                    return current?.key === tab.key ? null : current;
                  })
                }
                autoFocus
              >
                <button
                  type="button"
                  className={styles.tabSelect}
                  aria-current={isActive ? "page" : undefined}
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  title={tab.title}
                  onClick={() => onTabChange(tab.key)}
                  onKeyDown={(event) => {
                    if (
                      event.key === "ContextMenu" ||
                      (event.shiftKey && event.key === "F10")
                    ) {
                      event.preventDefault();
                      setContextMenu({ key: tab.key, keyboardTrigger: event.currentTarget });
                    }
                  }}
                >
                  <span className={styles.tabTitle}>{tab.title}</span>
                </button>
              </Dropdown>
              {closable && (
                <button
                  type="button"
                  className={styles.closeBtn}
                  aria-label={`关闭${tab.title}`}
                  onClick={() => onTabsClose([tab.key])}
                >
                  <CloseOutlined aria-hidden="true" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </nav>
  );
}
