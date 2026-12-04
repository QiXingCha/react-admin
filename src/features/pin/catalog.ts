import catalog from "./mardColors.json";

const baseGroups: Record<string, string> = {
  A: "黄色 / 橙色",
  B: "绿色",
  C: "蓝色 / 青色",
  D: "紫色",
  E: "粉色",
  F: "红色 / 橙色",
  G: "肤色 / 棕色",
  H: "黑色 / 白色 / 灰色",
  M: "灰调色",
};

export const mardColors = catalog;
export const mardGroups = [...new Set(catalog.map(({ group }) => group))];

export function getColorGroupLabel(group: string) {
  return baseGroups[group] ?? `${group} 系扩展色`;
}
