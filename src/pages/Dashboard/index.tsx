import { Button, Card, Space } from "antd";
import { SettingOutlined, TeamOutlined, UserOutlined } from "@ant-design/icons";
import { appConfig } from "@/config/app";
import { accessPolicies } from "@/config/access";
import useAuth from "@/hooks/useAuth";
import { useRouteNavigate } from "@/hooks/useRouteNavigate";
import { canAccess } from "@/routes/permission";
import styles from "./Dashboard.module.css";

const shortcuts = [
  { path: "/users", title: "用户管理", icon: <UserOutlined />, policy: accessPolicies.userView },
  { path: "/roles", title: "角色管理", icon: <TeamOutlined />, policy: accessPolicies.roleView },
  { path: appConfig.settingsPath, title: "系统设置", icon: <SettingOutlined />, policy: accessPolicies.systemView },
];

function Dashboard() {
  const { user } = useAuth();
  const navigate = useRouteNavigate();
  const availableShortcuts = shortcuts.filter(({ policy }) => canAccess(user, policy));

  return (
    <section className={styles.dashboard}>
      <header className={styles.header}>
        <h1>{appConfig.home.title}</h1>
        {user && <p>欢迎回来，{user.nickname || user.username}。</p>}
      </header>
      {availableShortcuts.length > 0 && (
        <Card title="快捷入口">
          <Space wrap>
            {availableShortcuts.map(({ path, title, icon }) => (
              <Button key={path} icon={icon} onClick={() => navigate(path)}>
                {title}
              </Button>
            ))}
          </Space>
        </Card>
      )}
    </section>
  );
}

export default Dashboard;
