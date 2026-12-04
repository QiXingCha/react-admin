import type { ReactNode } from "react";
import { ExclamationCircleOutlined, FileSearchOutlined, LockOutlined } from "@ant-design/icons";
import page from "@/styles/page.module.css";
import styles from "./PageStatus.module.css";

interface PageStatusProps {
  status?: "403" | "404";
  title: string;
  description?: string;
  actions: ReactNode;
}

export function PageStatus({ status, title, description, actions }: PageStatusProps) {
  const Icon = status === "403"
    ? LockOutlined
    : status === "404" ? FileSearchOutlined : ExclamationCircleOutlined;

  return (
    <div className={styles.viewport}>
      <section className={`${page.panel} ${styles.panel}`}>
        <span className={styles.icon} aria-hidden="true"><Icon /></span>
        {status && <p className={styles.code}>{status}</p>}
        <h1>{title}</h1>
        {description && <p className={styles.description}>{description}</p>}
        <div className={styles.actions}>{actions}</div>
      </section>
    </div>
  );
}
