export const projectStatuses = {
  pending: { label: "未开始", color: "#b3a8a0" },
  active: { label: "进行中", color: "#d85b42" },
  complete: { label: "已完成", color: "#50856b" },
} as const;

export type ProjectStatus = keyof typeof projectStatuses;

export const projectBrands = ["MARD", "Perler", "Artkal"] as const;

export interface PinProject {
  id: string;
  name: string;
  ownerId: string;
  ownerName: string;
  brand: (typeof projectBrands)[number];
  size: number;
  width: number;
  height: number;
  beadCount: number;
  completedCount: number;
  updatedAt: number;
  source?: string;
  previewUrl?: string;
}

export interface PinProjectDetail extends PinProject {
  grid?: (string | null)[][];
}

export interface PinPage<T> {
  items: T[];
  total: number;
}

export const pinPageSize = 10;

export interface PinMember {
  id: string;
  username: string;
  createdAt: number;
  projectCount: number;
  ownedColorCount: number;
}

export interface PinOverview {
  memberCount: number;
  projectCount: number;
  statusCounts: Record<ProjectStatus, number>;
  activity: { date: string; updated: number }[];
  recentProjects: PinProject[];
}

export function getProjectStatus(project: PinProject): ProjectStatus {
  if (project.completedCount === 0) return "pending";
  return project.completedCount >= project.beadCount ? "complete" : "active";
}

export const pinNumber = new Intl.NumberFormat("zh-CN");
const pinDateFormatter = new Intl.DateTimeFormat("zh-CN", {
  timeZone: "Asia/Shanghai",
  dateStyle: "medium",
});

export const pinDate = {
  format(timestamp: number) {
    return Math.abs(timestamp) <= 8.64e15 ? pinDateFormatter.format(timestamp) : "—";
  },
};
