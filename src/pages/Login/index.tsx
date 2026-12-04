import { useState } from "react";
import { Alert, Button, Input } from "antd";
import { AppstoreOutlined, LockOutlined, UserOutlined } from "@ant-design/icons";
import { appConfig, isDemo } from "@/config/app";
import useAuth from "@/hooks/useAuth";
import { login as loginApi } from "@/api/auth";
import styles from "./Login.module.css";

function Login() {
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [username, setUsername] = useState(isDemo ? "admin" : "");
  const [password, setPassword] = useState(isDemo ? "123456" : "");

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
      <section className={styles.loginCard} aria-labelledby="login-title">
        <div className={styles.brand}>
          <AppstoreOutlined aria-hidden="true" />
          <span>{appConfig.name}</span>
        </div>
        <h1 id="login-title">账号登录</h1>
        <form className={styles.form} onSubmit={handleSubmit}>
          {error && <Alert type="error" showIcon title={error} />}
          <div className={styles.inputGroup}>
            <label htmlFor="login-username">用户名</label>
            <Input
              id="login-username"
              size="large"
              autoComplete="username"
              placeholder="请输入用户名"
              prefix={<UserOutlined />}
              value={username}
              disabled={loading}
              required
              onChange={(event) => setUsername(event.target.value)}
            />
          </div>
          <div className={styles.inputGroup}>
            <label htmlFor="login-password">密码</label>
            <Input.Password
              id="login-password"
              size="large"
              autoComplete="current-password"
              placeholder="请输入密码"
              prefix={<LockOutlined />}
              value={password}
              disabled={loading}
              required
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>
          <Button
            type="primary"
            htmlType="submit"
            size="large"
            autoInsertSpace={false}
            loading={loading}
          >
            登录
          </Button>
        </form>
        {isDemo && <p className={styles.demo}>当前为演示环境，已填入演示账号。</p>}
      </section>
    </main>
  );
}

export default Login;
