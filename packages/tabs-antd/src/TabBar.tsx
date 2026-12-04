import { useState } from "react";
import { Dropdown, type MenuProps } from "antd";
import { BorderOutlined, CloseOutlined, SwapOutlined } from "@ant-design/icons";
import { useTabs, type Tab } from "@react-admin/tabs";
import styles from "./TabBar.module.css";

const bulkCloseItems: MenuProps["items"] = [
  { key: "closeOthers", icon: <SwapOutlined />, label: "关闭其他页" },
  { key: "closeAll", icon: <BorderOutlined />, label: "关闭所有页" },
];

const closableTabItems: MenuProps["items"] = [
  { key: "remove", icon: <CloseOutlined />, label: "关闭当前页" },
  { type: "divider" },
  ...bulkCloseItems,
];

export function TabBar() {
  const { tabs, activeTabKey, selectTab, closeTab, closeTabs, closeAllTabs } = useTabs();
  const [contextMenu, setContextMenu] = useState<{
    key: string;
    keyboardTrigger?: HTMLButtonElement;
  } | null>(null);

  const handleMenuClick = (action: string, tab: Tab) => {
    switch (action) {
      case "remove":
        closeTab(tab.key);
        break;
      case "closeOthers":
        closeTabs(
          tabs.filter(({ key }) => key !== tab.key).map(({ key }) => key),
          tab.key === activeTabKey ? undefined : tab.path,
        );
        break;
      case "closeAll":
        closeAllTabs();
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
                  onClick={() => selectTab(tab.key)}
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
                  onClick={() => closeTab(tab.key)}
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
