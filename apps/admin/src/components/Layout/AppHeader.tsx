import { useId, useState } from "react";
import {
  App,
  Avatar,
  Breadcrumb,
  Button,
  Dropdown,
  Layout,
  type MenuProps,
} from "antd";
import {
  PlusOutlined,
  UserOutlined,
  LogoutOutlined,
  SettingOutlined,
  DownOutlined,
} from "@ant-design/icons";
import { useTabActions } from "@react-admin/tabs";
import type { RouteConfig } from "@/types";
import { useAuthStore } from "@/stores/authStore";
import { SkinPicker } from "@/components/SkinPicker";
import styles from "./AppHeader.module.css";

const { Header } = Layout;
const logoutMenuItems: NonNullable<MenuProps["items"]> = [
  {
    key: "logout",
    icon: <LogoutOutlined />,
    label: "退出登录",
    danger: true,
  },
];

interface AppHeaderProps {
  breadcrumbItems: { title: string }[];
  tabMenuItems: NonNullable<MenuProps["items"]>;
  settingsRoute?: RouteConfig;
}

export function AppHeader({
  breadcrumbItems,
  tabMenuItems,
  settingsRoute,
}: AppHeaderProps) {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [menuOpen, setMenuOpen] = useState(false);
  const [tabMenuOpen, setTabMenuOpen] = useState(false);
  const tabMenuId = useId();
  const { modal } = App.useApp();
  const { openTab } = useTabActions();
  const userMenuItems: MenuProps["items"] = settingsRoute
    ? [
        { key: "settings", icon: <SettingOutlined />, label: settingsRoute.meta?.title ?? "系统设置" },
        { type: "divider" },
        ...logoutMenuItems,
      ]
    : logoutMenuItems;

  const handleMenuClick: MenuProps["onClick"] = ({ key }) => {
    if (key === "logout") {
      modal.confirm({
        title: "确认退出登录？",
        content: "退出后需要重新登录才能继续访问系统。",
        okText: "退出",
        cancelText: "取消",
        okButtonProps: { danger: true },
        onOk: logout,
      });
    } else if (key === "settings" && settingsRoute) {
      openTab(settingsRoute.path);
    }
  };

  return (
    <Header className={styles.header}>
      <Breadcrumb className={styles.breadcrumb} items={breadcrumbItems} />
      <div className={styles.headerActions}>
        <SkinPicker className={styles.skinPicker} />
        {tabMenuItems.length > 0 && (
          <Dropdown
            menu={{
              id: tabMenuId,
              items: tabMenuItems,
              onClick: ({ key }) => openTab(key),
            }}
            placement="bottomRight"
            trigger={["click"]}
            autoFocus
            open={tabMenuOpen}
            onOpenChange={setTabMenuOpen}
          >
            <Button
              type="text"
              icon={<PlusOutlined aria-hidden="true" />}
              aria-label="打开标签页"
              aria-haspopup="menu"
              aria-expanded={tabMenuOpen}
              aria-controls={tabMenuOpen ? tabMenuId : undefined}
            >
              <span className={styles.tabLabel}>打开标签页</span>
            </Button>
          </Dropdown>
        )}
        <Dropdown
          menu={{ items: userMenuItems, onClick: handleMenuClick }}
          placement="bottomRight"
          trigger={["click"]}
          autoFocus
          open={menuOpen}
          onOpenChange={setMenuOpen}
        >
          <button
            type="button"
            className={styles.userInfo}
            aria-label={`账号菜单 · ${user?.nickname || user?.username || "访客"}`}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
          >
            <Avatar size={30} className={styles.avatar} src={user?.avatar} icon={<UserOutlined />} aria-hidden="true" />
            <span>{user?.nickname || user?.username || "访客"}</span>
            <DownOutlined className={styles.chevron} aria-hidden="true" />
          </button>
        </Dropdown>
      </div>
    </Header>
  );
}
