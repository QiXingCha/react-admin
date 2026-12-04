import { useState } from "react";
import { Alert, Button, Input } from "antd";
import { ArrowRightOutlined, LockOutlined, UserOutlined } from "@ant-design/icons";
import { pinAdminDemo } from "@/features/pin/runtime";
import useAuth from "@/hooks/useAuth";
import { login as loginApi } from "@/api/auth";
import styles from "./Login.module.css";

function Login() {
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [username, setUsername] = useState(pinAdminDemo ? "admin" : "");
  const [password, setPassword] = useState(pinAdminDemo ? "123456" : "");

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
      <section className={styles.brand} aria-label="豆伴管理后台">
        <div className={styles.wordmark}>
          <img src="/pin/brand.png" alt="" width={52} height={52} />
          <span>豆伴</span>
        </div>
        <div className={styles.art} aria-hidden="true">
          <div className={styles.board} />
          <img className={styles.cat} src="/pin/cat.png" alt="" />
          <img className={styles.heart} src="/pin/heart.png" alt="" />
          <img className={styles.strawberry} src="/pin/strawberry.png" alt="" />
        </div>
      </section>
      <section className={styles.signIn} aria-labelledby="pin-login-title">
        <div className={styles.loginCard}>
          <h1 id="pin-login-title">登录豆伴管理后台</h1>
          <p>使用已获授权的豆伴账号登录。</p>
          <form className={styles.form} onSubmit={handleSubmit}>
            {error && <Alert type="error" showIcon title={error} />}
            <div className={styles.inputGroup}>
              <label htmlFor="pin-username">用户名</label>
              <Input
                id="pin-username"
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
              <label htmlFor="pin-password">密码</label>
              <Input.Password
                id="pin-password"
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
              icon={<ArrowRightOutlined aria-hidden="true" />}
              iconPlacement="end"
            >
              登录
            </Button>
          </form>
          {pinAdminDemo && <p className={styles.demo}>当前为演示环境，已填入演示账号。</p>}
        </div>
      </section>
    </main>
  );
}

export default Login;
