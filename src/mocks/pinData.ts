import {
  getProjectStatus,
  projectBrands,
  type PinMember,
  type PinOverview,
  type PinProject,
} from "@/features/pin/model";
import samples from "./pinSamples.json";

const day = 24 * 60 * 60 * 1000;
const hour = 60 * 60 * 1000;
const chinaDate = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Shanghai",
  dateStyle: "short",
});
const demoStart = Date.now();
const names = [
  "糯米团子", "小岛手作", "向日葵", "阿栗", "泡泡汽水", "猫猫工坊",
  "杏仁饼", "一颗橙子", "晴空", "棉花小兔", "橘子海", "三月桃",
  "乌龙茶", "奶油小熊", "海盐饼干", "小松果", "山间风", "梅子糖",
  "芋泥", "浅浅蓝", "可可豆", "麦田", "晴山", "酸奶星球",
];
const projectNames = [
  ["橘猫挂件", "打盹的小橘", "橘猫冰箱贴", "橘猫桌面摆件"],
  ["爱心钥匙扣", "桃心小挂件", "给朋友的红心", "双面爱心"],
  ["草莓杯垫", "草莓小徽章", "草莓冰箱贴", "草莓桌面摆件"],
];
const sources = ["示例图纸", "手绘新建", "图片转换", "AI 创作"];
const roster = names.map((username, index) => ({
  id: `pin-member-${index + 1}`,
  username,
  createdAt: demoStart - (index + 4) * 32 * hour,
  ownedColorCount: (index * 17 + 28) % 143,
}));
const dailyCounts = [4, 9, 6, 13, 8, 15, 11, 5, 7, 4, 6, 5, 8, 3];
const projects: PinProject[] = dailyCounts.flatMap((total, dateIndex) =>
  Array.from({ length: total }, (_, index) => {
    const seed = dateIndex * 13 + index;
    const sampleIndex = seed % samples.length;
    const sample = samples[sampleIndex];
    const member = roster[seed % roster.length];
    const progress = seed % 8;
    const completedCount =
      progress < 2 ? 0 : progress < 5 ? Math.round(sample.beadCount * progress / 5) : sample.beadCount;
    return {
      id: `pin-project-${dateIndex}-${index}`,
      name: projectNames[sampleIndex][Math.floor(seed / 3) % projectNames[sampleIndex].length],
      ownerId: member.id,
      ownerName: member.username,
      brand: projectBrands[Math.floor(seed / 3) % projectBrands.length],
      size: seed % 5 === 0 ? 5 : 2.6,
      width: sample.width,
      height: sample.height,
      beadCount: sample.beadCount,
      completedCount,
      updatedAt: demoStart - dateIndex * day - index * 12 * 60 * 1000,
      source: sources[seed % sources.length],
      previewUrl: `/pin/${sample.key}.png`,
    };
  }),
);

export function listPinProjects() {
  return projects.toSorted((a, b) => b.updatedAt - a.updatedAt);
}

export function listPinMembers(): PinMember[] {
  const counts = new Map<string, number>();
  for (const { ownerId } of projects) counts.set(ownerId, (counts.get(ownerId) ?? 0) + 1);
  return roster.map((member) => ({ ...member, projectCount: counts.get(member.id) ?? 0 }));
}

export function getPinOverview(): PinOverview {
  const statusCounts = { pending: 0, active: 0, complete: 0 };
  const byDay = new Map<string, number>();
  for (const project of projects) {
    statusCounts[getProjectStatus(project)] += 1;
    const date = chinaDate.format(project.updatedAt);
    byDay.set(date, (byDay.get(date) ?? 0) + 1);
  }

  return {
    memberCount: roster.length,
    projectCount: projects.length,
    statusCounts,
    activity: Array.from({ length: 14 }, (_, index) => {
      const date = chinaDate.format(Date.now() - (13 - index) * day);
      return { date, updated: byDay.get(date) ?? 0 };
    }),
    recentProjects: listPinProjects().slice(0, 5),
  };
}

export function updatePinProjectName(ownerId: string, id: string, name: string) {
  const project = projects.find((item) => item.ownerId === ownerId && item.id === id);
  if (!project) return undefined;
  project.name = name;
  project.updatedAt = Date.now();
  return project;
}
