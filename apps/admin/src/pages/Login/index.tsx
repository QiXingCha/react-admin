import { useState } from "react";
import { Alert, Button, Input } from "antd";
import {
  AppstoreOutlined,
  EyeInvisibleOutlined,
  EyeOutlined,
  InfoCircleOutlined,
  LockOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { appConfig, isDemo } from "@/config/app";
import useAuth from "@/hooks/useAuth";
import { login as loginApi } from "@/api/auth";
import { SkinPicker } from "@/components/SkinPicker";
import styles from "./Login.module.css";

function Login() {
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [username, setUsername] = useState(isDemo ? "admin" : "");
  const [password, setPassword] = useState(isDemo ? "123456" : "");
  const [passwordVisible, setPasswordVisible] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading || !username.trim() || !password) return;

    setLoading(true);
    setError(null);
    try {
      login(await loginApi({ username: username.trim(), password }));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "登录失败，请重试");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className={styles.container}>
      <div className={styles.brandPanel}>
        <div className={styles.brandTop}>
          <div className={styles.brand}>
            <span className={styles.brandMark} aria-hidden="true">
              <AppstoreOutlined />
            </span>
            <span>{appConfig.name}</span>
          </div>
          <SkinPicker className={styles.skinPicker} />
        </div>
        <div className={styles.brandDescription}>
          <p className={styles.brandTitle}>管理工作台</p>
          <p>集中管理用户、角色与系统设置。</p>
        </div>
      </div>

      <section className={styles.loginPanel} aria-labelledby="login-title">
        <header className={styles.heading}>
          <h1 id="login-title">登录管理后台</h1>
          <p>使用你的账号进入工作台。</p>
        </header>
        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.inputGroup}>
            <label htmlFor="login-username">用户名</label>
            <Input
              id="login-username"
              name="username"
              className={styles.control}
              size="large"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="请输入用户名"
              prefix={<UserOutlined aria-hidden="true" />}
              value={username}
              disabled={loading}
              required
              pattern={".*\\S.*"}
              onChange={(event) => setUsername(event.target.value)}
            />
          </div>
          <div className={styles.inputGroup}>
            <label htmlFor="login-password">密码</label>
            <Input
              id="login-password"
              name="password"
              className={styles.control}
              size="large"
              type={passwordVisible ? "text" : "password"}
              autoComplete="current-password"
              placeholder="请输入密码"
              prefix={<LockOutlined aria-hidden="true" />}
              suffix={
                <button
                  className={styles.passwordToggle}
                  type="button"
                  aria-label={passwordVisible ? "隐藏密码" : "显示密码"}
                  aria-controls="login-password"
                  disabled={loading}
                  onClick={(event) => {
                    event.stopPropagation();
                    setPasswordVisible((visible) => !visible);
                  }}
                >
                  {passwordVisible ? (
                    <EyeInvisibleOutlined aria-hidden="true" />
                  ) : (
                    <EyeOutlined aria-hidden="true" />
                  )}
                </button>
              }
              value={password}
              disabled={loading}
              required
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>
          {error && <Alert type="error" showIcon title={error} />}
          <Button
            className={styles.submit}
            type="primary"
            htmlType="submit"
            size="large"
            autoInsertSpace={false}
            loading={loading}
            disabled={loading}
          >
            登录
          </Button>
        </form>
        {isDemo && (
          <div className={styles.demo}>
            <InfoCircleOutlined aria-hidden="true" />
            <div>
              <p className={styles.demoTitle}>演示环境</p>
              <p>已填入演示账号，可直接登录体验。</p>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

export default Login;
