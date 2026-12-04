import { defineConfig, loadEnv, type Plugin } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import { visualizer } from "rollup-plugin-visualizer";
import path from "path";
import { defaultSkin, skins, skinStorageKey } from "./src/theme/skins";

function skinBootstrap(): Plugin {
  const entries = Object.entries(skins);
  const skinIds = Object.keys(skins);
  const css = entries.map(([id, { colors }]) => {
    const selector = id === defaultSkin ? ":root" : `:root[data-skin="${id}"]`;
    const variables = Object.entries(colors).map(([name, color]) => `--color-${name}:${color}`);
    return `${selector}{${variables.join(";")}}`;
  }).join("\n");

  return {
    name: "admin-skin-bootstrap",
    transformIndexHtml: () => [
      { tag: "meta", attrs: { name: "theme-color", content: skins[defaultSkin].colors["bg-layout"] }, injectTo: "head" },
      { tag: "style", children: css, injectTo: "head" },
      {
        tag: "script",
        injectTo: "head",
        children: `(() => {
          const skinIds = ${JSON.stringify(skinIds)};
          let skin = ${JSON.stringify(defaultSkin)};
          try {
            const saved = localStorage.getItem(${JSON.stringify(skinStorageKey)});
            if (skinIds.includes(saved)) skin = saved;
          } catch {}
          document.documentElement.dataset.skin = skin;
        })();`,
      },
    ],
  };
}

/** 
 * 仅对框架类依赖做稳定拆包；antd/rc-* 不手动打成一个 chunk，
 * 否则会强制合并整棵组件树，容易出现单个 vendor-antd 极大。
 * 其余交给 Rollup 按共享依赖与路由懒加载自动切块。
 */
function manualChunks(id: string): string | undefined {
  if (!id.includes("node_modules")) {
    return undefined;
  }

  if (
    id.includes("node_modules/react/") ||
    id.includes("node_modules/react-dom/") ||
    id.includes("node_modules/scheduler/") ||
    id.includes("use-sync-external-store")
  ) {
    return "vendor-react";
  }

  if (id.includes("react-router")) {
    return "vendor-router";
  }

  if (id.includes("@ant-design/icons")) {
    return "vendor-antd-icons";
  }

  if (id.includes("axios") || id.includes("/swr/")) {
    return "vendor-data";
  }

  if (id.includes("keepalive-for-react")) {
    return "vendor-keepalive";
  }

  if (id.includes("zustand")) {
    return "vendor-utils";
  }

  return undefined;
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const envDir = path.resolve(__dirname, "../..");
  const { API_PROXY_TARGET } = loadEnv(mode, envDir, "API_PROXY_");
  const proxy = API_PROXY_TARGET
    ? { "/api": { target: API_PROXY_TARGET, changeOrigin: true } }
    : undefined;

  return {
    envDir,
    server: { proxy },
    preview: { proxy },
    plugins: [
      skinBootstrap(),
      react(),
      babel({ presets: [reactCompilerPreset()] }),
      mode === "analyze" &&
        visualizer({
          filename: path.resolve(__dirname, "dist/stats.html"),
          open: true,
          gzipSize: true,
          brotliSize: true,
          template: "treemap",
        }),
    ].filter(Boolean),
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks,
        },
      },
    },
  };
});
