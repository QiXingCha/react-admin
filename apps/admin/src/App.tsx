import { useState } from "react";
import { BrowserRouter } from "react-router";
import { ConfigProvider, App as AntApp, Button, type ThemeConfig } from "antd";
import zhCN from "antd/locale/zh_CN";
import { SWRConfig } from "swr";
import { useAuthStore } from "@/stores/authStore";
import { PageStatus } from "@/components/PageStatus";
import { SkinContext } from "@/theme/skinContext";
import { getSkinId, skins, skinStorageKey, type SkinColors, type SkinId } from "@/theme/skins";
import RouterContainer from "./routes";
import "./styles/global.css";

function getTheme(skin: SkinId): ThemeConfig {
  const colors: SkinColors = skins[skin].colors;
  const primaryText = colors["primary-text"];
  const primaryActiveText = colors["primary-active-text"] ?? primaryText;
  const onPrimary = colors["on-primary"];

  return {
    token: {
      colorPrimary: colors.primary,
      colorPrimaryHover: colors["primary-hover"],
      colorPrimaryActive: colors["primary-active"],
      colorLink: primaryText ?? colors.primary,
      ...(primaryText && {
        colorPrimaryText: primaryText,
        colorPrimaryTextHover: primaryActiveText,
        colorPrimaryTextActive: primaryActiveText,
        colorLinkHover: primaryActiveText,
        colorLinkActive: primaryActiveText,
      }),
      colorText: colors["text-primary"],
      colorTextSecondary: colors["text-secondary"],
      colorBorder: colors.border,
      colorBorderSecondary: colors["border-secondary"],
      colorBgLayout: colors["bg-layout"],
      colorBgContainer: colors["bg-container"],
      borderRadius: 8,
      controlHeight: 36,
      fontFamily: "Inter, 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif",
    },
    components: {
      Menu: {
        itemSelectedBg: colors["primary-soft"],
        itemSelectedColor: primaryActiveText ?? colors["primary-active"],
        itemColor: colors["text-secondary"],
        itemHeight: 42,
        iconSize: 17,
        itemBorderRadius: 8,
      },
      Button: {
        ...(onPrimary && { primaryColor: onPrimary }),
        ...(primaryText && {
          defaultHoverColor: primaryText,
          defaultActiveColor: primaryActiveText,
        }),
        primaryShadow: "none",
        defaultShadow: "none",
      },
      Table: {
        headerBg: colors["bg-container"],
        headerColor: colors["text-secondary"],
        headerSplitColor: "transparent",
        borderColor: colors["border-secondary"],
        cellPaddingBlock: 14,
      },
      Tag: {
        defaultBg: colors["primary-soft"],
        defaultColor: primaryActiveText ?? colors["primary-active"],
      },
    },
  };
}

const sessionSWRConfig = { provider: () => new Map() };

function App({ startupFailed = false }: { startupFailed?: boolean }) {
  const [skin, setSkin] = useState(() => getSkinId(document.documentElement.dataset.skin));
  const sessionId = useAuthStore((state) => state.sessionId);

  function selectSkin(next: SkinId) {
    document.documentElement.dataset.skin = next;
    try {
      localStorage.setItem(skinStorageKey, next);
    } catch {
      // 存储不可用时，当前页面仍可切换皮肤。
    }
    setSkin(next);
  }

  return (
    <ConfigProvider locale={zhCN} theme={getTheme(skin)}>
      <AntApp>
        {startupFailed ? (
          <PageStatus
            title="应用启动失败"
            actions={<Button type="primary" onClick={() => window.location.reload()}>重新加载</Button>}
          />
        ) : (
          <SkinContext.Provider value={{ skin, selectSkin }}>
            <BrowserRouter>
              <SWRConfig key={sessionId} value={sessionSWRConfig}>
                <RouterContainer />
              </SWRConfig>
            </BrowserRouter>
          </SkinContext.Provider>
        )}
      </AntApp>
    </ConfigProvider>
  );
}

export default App;
