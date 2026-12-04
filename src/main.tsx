import { createRoot } from "react-dom/client";
import { Button, Result } from "antd";
import App from "./App";
import { isDemo } from "@/config/app";

async function enableMocking() {
  if (import.meta.env.DEV && isDemo) {
    const { worker } = await import("./mocks");
    return worker.start({
      onUnhandledRequest: "bypass",
    });
  }
}

const root = createRoot(document.getElementById("root")!);

enableMocking().then(
  () => root.render(<App />),
  (error: unknown) => {
    console.error("[启动] 模拟接口初始化失败", error);
    root.render(
      <Result
        status="error"
        title="应用启动失败"
        extra={<Button onClick={() => window.location.reload()}>重新加载</Button>}
      />,
    );
  },
);
