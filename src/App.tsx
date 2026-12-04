import { BrowserRouter } from "react-router";
import { ConfigProvider, App as AntApp, type ThemeConfig } from "antd";
import zhCN from "antd/locale/zh_CN";
import { SWRConfig } from "swr";
import { useAuthStore } from "@/stores/authStore";
import RouterContainer from "./routes";
import "./styles/global.css";

const theme: ThemeConfig = {
  token: {
    colorPrimary: "#2658c5",
    colorLink: "#2658c5",
    colorText: "#17243b",
    colorTextSecondary: "#52617a",
    colorBorder: "#cfd8e6",
    borderRadius: 8,
    fontFamily:
      "system-ui, 'PingFang SC', 'Microsoft YaHei', sans-serif",
  },
  components: {
    Menu: {
      itemSelectedBg: "#e8effd",
      itemSelectedColor: "#1d469f",
      itemColor: "#3c4b61",
      itemHoverBg: "#f1f5fb",
      itemHeight: 42,
      iconSize: 17,
      itemBorderRadius: 9,
    },
    Table: {
      headerBg: "#f4f7fb",
      headerColor: "#52617a",
      borderColor: "#e3e9f2",
      rowHoverBg: "#f5f8ff",
      cellPaddingBlock: 12,
    },
  },
};

const sessionSWRConfig = { provider: () => new Map() };

function App() {
  const sessionId = useAuthStore((state) => state.sessionId);

  return (
    <ConfigProvider locale={zhCN} theme={theme}>
      <AntApp>
        <BrowserRouter>
          <SWRConfig key={sessionId} value={sessionSWRConfig}>
            <RouterContainer />
          </SWRConfig>
        </BrowserRouter>
      </AntApp>
    </ConfigProvider>
  );
}

export default App;
