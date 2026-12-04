import { createContext, useContext } from "react";
import type { SkinId } from "./skins";

export const SkinContext = createContext<{
  skin: SkinId;
  selectSkin: (skin: SkinId) => void;
} | null>(null);

export function useSkin() {
  const context = useContext(SkinContext);
  if (!context) throw new Error("皮肤选择器需要在主题提供器内使用");
  return context;
}
