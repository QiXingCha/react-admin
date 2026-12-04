import { Alert, Button, Skeleton } from "antd";
import styles from "./pin.module.css";

export function PinLoadState({ error, onRetry }: { error?: Error; onRetry: () => void }) {
  return error ? (
    <Alert
      title="数据加载失败"
      description={error.message}
      type="error"
      showIcon
      action={<Button onClick={onRetry}>重试</Button>}
    />
  ) : (
    <div className={styles.loading} role="status" aria-label="正在加载数据">
      <Skeleton active paragraph={{ rows: 5 }} />
    </div>
  );
}
