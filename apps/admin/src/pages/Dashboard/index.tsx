import { Avatar, Tag } from "antd";
import {
  ArrowRightOutlined,
  SettingOutlined,
  TeamOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { appConfig } from "@/config/app";
import { accessPolicies } from "@/config/access";
import useAuth from "@/hooks/useAuth";
import { useTabActions } from "@react-admin/tabs";
import { canAccess } from "@/routes/permission";
import page from "@/styles/page.module.css";
import styles from "./Dashboard.module.css";

const shortcuts = [
  {
    path: "/users",
    title: "用户管理",
    description: "查找用户并查看账号资料",
    icon: <UserOutlined />,
    policy: accessPolicies.userView,
  },
  {
    path: "/roles",
    title: "角色管理",
    description: "查看角色标识和职责说明",
    icon: <TeamOutlined />,
    policy: accessPolicies.roleView,
  },
  {
    path: appConfig.settingsPath,
    title: "系统设置",
    description: "查看系统名称和联系邮箱",
    icon: <SettingOutlined />,
    policy: accessPolicies.systemView,
  },
];

function Dashboard() {
  const { user } = useAuth();
  const { openTab } = useTabActions();
  const availableShortcuts = shortcuts.filter(({ policy }) => canAccess(user, policy));

  return (
    <section className={page.page}>
      <header className={`${page.panel} ${styles.hero}`}>
        <div className={styles.heroContent}>
          <h1>{appConfig.home.title}</h1>
          {user && <p>欢迎回来，{user.nickname || user.username}</p>}
        </div>
      </header>
      <div className={styles.overview}>
        {availableShortcuts.length > 0 && (
          <section className={`${page.panel} ${styles.shortcuts}`}>
            <h2>快捷入口</h2>
            <ul>
              {availableShortcuts.map(({ path, title, description, icon }) => (
                <li key={path}>
                  <button type="button" className={styles.shortcut} onClick={() => openTab(path)}>
                    <span className={styles.shortcutIcon} aria-hidden="true">{icon}</span>
                    <span className={styles.shortcutText}>
                      <strong>{title}</strong>
                      <small>{description}</small>
                    </span>
                    <ArrowRightOutlined className={styles.arrow} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
        {user && (
          <section className={`${page.panel} ${styles.account}`}>
            <h2>当前账号</h2>
            <div className={styles.identity}>
              <Avatar size={40} src={user.avatar} icon={<UserOutlined />} aria-hidden="true" />
              <strong>{user.nickname || user.username}</strong>
            </div>
            <dl className={styles.accountDetails}>
              <div>
                <dt>用户名</dt>
                <dd>{user.username}</dd>
              </div>
              <div>
                <dt>角色标识</dt>
                <dd>{user.roles.length ? user.roles.map((role) => <Tag key={role}>{role}</Tag>) : "—"}</dd>
              </div>
            </dl>
          </section>
        )}
      </div>
    </section>
  );
}

export default Dashboard;
