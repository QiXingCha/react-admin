import { theme } from "antd";

export const defaultSkin = "tech";
export const skinStorageKey = "react-admin-template:skin";

const surfaceColors = {
  "bg-layout": "#ffffff",
  "bg-container": "#ffffff",
};

const techColors = {
  ...surfaceColors,
  primary: "#2157c7",
  "primary-hover": "#2d66d9",
  "primary-active": "#1945a1",
  "primary-soft": "#e9f0ff",
  "text-primary": "#17243a",
  "text-secondary": "#505e74",
  "text-tertiary": "#64738b",
  border: "#c9d3e4",
  "border-secondary": "#dee5ef",
};

export type SkinColors = Record<keyof typeof techColors, string> & {
  "primary-text"?: string;
  "primary-active-text"?: string;
  "on-primary"?: string;
};

type Skin = {
  label: string;
  colors: SkinColors;
};

const antdTokens = theme.getDesignToken();

export const skins = {
  tech: { label: "科技蓝", colors: techColors },
  antd: {
    label: "Ant Design 默认蓝",
    colors: {
      ...surfaceColors,
      primary: antdTokens.colorPrimary,
      "primary-hover": antdTokens.colorPrimaryHover,
      "primary-active": antdTokens.colorPrimaryActive,
      "primary-soft": antdTokens.colorPrimaryBg,
      "text-primary": antdTokens.colorText,
      "text-secondary": antdTokens.colorTextSecondary,
      "text-tertiary": antdTokens.colorTextTertiary,
      border: antdTokens.colorBorder,
      "border-secondary": antdTokens.colorBorderSecondary,
    },
  },
  "polar-green": {
    label: "极光绿",
    colors: {
      ...surfaceColors,
      primary: antdTokens.green6,
      "primary-hover": antdTokens.green5,
      "primary-active": antdTokens.green7,
      "primary-soft": antdTokens.green1,
      "primary-text": antdTokens.green8,
      "primary-active-text": antdTokens.green9,
      "on-primary": "#061a00",
      "text-primary": "#1e2b19",
      "text-secondary": "#4f5f48",
      "text-tertiary": "#5f7058",
      border: "#cad8c4",
      "border-secondary": "#e0e9dc",
    },
  },
  jade: {
    label: "松石绿",
    colors: {
      ...surfaceColors,
      primary: "#176754",
      "primary-hover": "#217a64",
      "primary-active": "#105142",
      "primary-soft": "#e5f2ed",
      "text-primary": "#182a24",
      "text-secondary": "#4e6359",
      "text-tertiary": "#62756b",
      border: "#c7d6cd",
      "border-secondary": "#dce7df",
    },
  },
  amber: {
    label: "琥珀金",
    colors: {
      ...surfaceColors,
      primary: "#805200",
      "primary-hover": "#956000",
      "primary-active": "#693f00",
      "primary-soft": "#f8ecd1",
      "text-primary": "#34291a",
      "text-secondary": "#65543a",
      "text-tertiary": "#756249",
      border: "#ded0b6",
      "border-secondary": "#ece2cf",
    },
  },
  orange: {
    label: "柑橘橙",
    colors: {
      ...surfaceColors,
      primary: "#b54708",
      "primary-hover": "#c14d00",
      "primary-active": "#943807",
      "primary-soft": "#ffeddc",
      "text-primary": "#35271e",
      "text-secondary": "#685447",
      "text-tertiary": "#765f50",
      border: "#e5d1bf",
      "border-secondary": "#f0e2d4",
    },
  },
  terracotta: {
    label: "赤陶橙",
    colors: {
      ...surfaceColors,
      primary: "#a34227",
      "primary-hover": "#b54b2e",
      "primary-active": "#87351f",
      "primary-soft": "#f9e8e0",
      "text-primary": "#362620",
      "text-secondary": "#69534a",
      "text-tertiary": "#795f54",
      border: "#e4cfc4",
      "border-secondary": "#f0e1d9",
    },
  },
  rose: {
    label: "蔷薇红",
    colors: {
      ...surfaceColors,
      primary: "#9a3854",
      "primary-hover": "#ad4261",
      "primary-active": "#802b45",
      "primary-soft": "#fae8ee",
      "text-primary": "#36242c",
      "text-secondary": "#69515c",
      "text-tertiary": "#795e6a",
      border: "#e5cdd7",
      "border-secondary": "#f0e0e7",
    },
  },
} satisfies Record<string, Skin>;

export type SkinId = keyof typeof skins;

export function getSkinId(value: string | null | undefined): SkinId {
  return value && Object.hasOwn(skins, value) ? value as SkinId : defaultSkin;
}
