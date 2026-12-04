import { BrowserRouter } from "react-router";
import { ConfigProvider, App as AntApp, type ThemeConfig } from "antd";
import zhCN from "antd/locale/zh_CN";
import { SWRConfig } from "swr";
import { useAuthStore } from "@/stores/authStore";
import RouterContainer from "./routes";
import "./styles/global.css";

const theme: ThemeConfig = {
  token: {
    colorPrimary: "#b74733",
    colorLink: "#b74733",
    colorText: "#2d2521",
    colorTextSecondary: "#6f625a",
    colorBorder: "#ddcec3",
    colorBorderSecondary: "#eee3d9",
    colorBgLayout: "#faf6f1",
    borderRadius: 8,
    fontFamily:
      "system-ui, 'PingFang SC', 'Microsoft YaHei', sans-serif",
  },
  components: {
    Menu: {
      itemSelectedBg: "#fce9e1",
      itemSelectedColor: "#a53d2b",
      itemColor: "#554942",
      itemHoverBg: "#faf2eb",
      itemHeight: 42,
      iconSize: 17,
      itemBorderRadius: 9,
    },
    Table: {
      headerBg: "#fbf8f5",
      headerColor: "#6f625a",
      borderColor: "#f0e7df",
      rowHoverBg: "#fdf8f5",
      cellPaddingBlock: 12,
    },
    Tag: {
      defaultBg: "#fce9e1",
      defaultColor: "#963d2d",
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
