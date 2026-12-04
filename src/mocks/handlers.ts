import { http, HttpResponse } from "msw";
import type { UserDetailData } from "@/api/user";
import { accessPolicies, canAccess, permissions } from "@/routes/permission";
import { pinEndpoints } from "@/features/pin/runtime";
import { getProjectStatus, pinPageSize } from "@/features/pin/model";
import { getPinOverview, listPinMembers, listPinProjects, updatePinProjectName } from "./pinData";

const mockUsers: UserDetailData[] = [
  {
    id: "1",
    username: "admin",
    nickname: "管理员",
    roles: ["admin"],
    permissions: Object.values(permissions),
    email: "admin@example.com",
    department: "系统管理部",
  },
  {
    id: "2",
    username: "editor",
    nickname: "编辑",
    roles: ["editor"],
    permissions: [permissions.userView],
    email: "editor@example.com",
    department: "内容运营部",
  },
  { id: "3", username: "viewer", nickname: "访客", roles: ["viewer"], permissions: [] },
];

function fail(status: number, error: string) {
  return HttpResponse.json({ success: false, error }, { status });
}

function authorize(
  request: Request,
  policy?: Parameters<typeof canAccess>[1],
): { user: UserDetailData } | { response: ReturnType<typeof fail> } {
  const id = request.headers.get("Authorization")?.match(/^Bearer mock-token-(\d+)-\d+$/)?.[1];
  const user = mockUsers.find((entry) => entry.id === id);
  if (!user) return { response: fail(401, "未授权") };
  if (!canAccess(user, policy)) return { response: fail(403, "没有权限访问该资源") };
  return { user };
}

function canReadUser(user: UserDetailData, id: string) {
  return user.roles.includes("admin") || user.id === id;
}

function paginate<T>(items: T[], params: URLSearchParams) {
  const page = Math.max(1, Number(params.get("page")) || 1);
  const start = (page - 1) * pinPageSize;
  return { items: items.slice(start, start + pinPageSize), total: items.length };
}

export const handlers = [
  http.post(pinEndpoints.login, async ({ request }) => {
    const body = await request.json() as { username: string; password: string };
    const user = mockUsers.find((entry) => entry.username === body.username);

    if (!user || body.password !== "123456") return fail(401, "账号或密码错误");

    return HttpResponse.json({
      success: true,
      data: { token: `mock-token-${user.id}-${Date.now()}`, user },
    });
  }),

  http.get(pinEndpoints.me, ({ request }) => {
    const auth = authorize(request);
    if ("response" in auth) return auth.response;
    return HttpResponse.json({ success: true, data: auth.user });
  }),

  http.get(pinEndpoints.overview, ({ request }) => {
    const auth = authorize(request, accessPolicies.pinOverview);
    if ("response" in auth) return auth.response;
    return HttpResponse.json({ success: true, data: getPinOverview() });
  }),

  http.get(pinEndpoints.projects, ({ request }) => {
    const auth = authorize(request, accessPolicies.pinProjectView);
    if ("response" in auth) return auth.response;
    const params = new URL(request.url).searchParams;
    const keyword = params.get("q")?.toLowerCase() ?? "";
    const owner = params.get("owner");
    const status = params.get("status");
    const brand = params.get("brand");
    const items = listPinProjects().filter((project) =>
      (!owner || project.ownerId === owner) &&
      (!status || getProjectStatus(project) === status) &&
      (!brand || project.brand === brand) &&
      [project.name, project.ownerName].some((text) => text.toLowerCase().includes(keyword)),
    );
    return HttpResponse.json({ success: true, data: paginate(items, params) });
  }),

  http.get(pinEndpoints.members, ({ request }) => {
    const auth = authorize(request, accessPolicies.pinMemberView);
    if ("response" in auth) return auth.response;
    const params = new URL(request.url).searchParams;
    const keyword = params.get("q")?.toLowerCase() ?? "";
    const items = listPinMembers().filter((member) =>
      [member.username, member.id].some((text) => text.toLowerCase().includes(keyword)),
    );
    const sort = params.get("sort");
    if (sort === "projects" || sort === "colors") {
      const field = sort === "projects" ? "projectCount" : "ownedColorCount";
      const direction = params.get("direction") === "asc" ? 1 : -1;
      items.sort((a, b) => direction * (a[field] - b[field]));
    }
    return HttpResponse.json({ success: true, data: paginate(items, params) });
  }),

  http.get(pinEndpoints.projectDetail, ({ request }) => {
    const auth = authorize(request, accessPolicies.pinProjectView);
    if ("response" in auth) return auth.response;
    const params = new URL(request.url).searchParams;
    const project = listPinProjects().find(({ id, ownerId }) =>
      id === params.get("id") && ownerId === params.get("ownerId"),
    );
    if (!project) return fail(404, "作品不存在");
    return HttpResponse.json({ success: true, data: project });
  }),

  http.put(pinEndpoints.projectName, async ({ request }) => {
    const auth = authorize(request, accessPolicies.pinProjectEdit);
    if ("response" in auth) return auth.response;
    const body = await request.json().catch(() => null) as Partial<Record<"ownerId" | "id" | "name", unknown>> | null;
    const { ownerId, id, name: rawName } = body ?? {};
    if (typeof ownerId !== "string" || typeof id !== "string") return fail(400, "作品 ID 无效");
    const name = typeof rawName === "string" ? rawName.trim() : "";
    if (!name || name.length > 100) return fail(400, "作品名称须为 1 至 100 个字符");
    const project = updatePinProjectName(ownerId, id, name);
    if (!project) return fail(404, "作品不存在");
    return HttpResponse.json({ success: true, data: project });
  }),

  http.get("/api/users", ({ request }) => {
    const auth = authorize(request, accessPolicies.userView);
    if ("response" in auth) return auth.response;

    const users = mockUsers.filter((user) => canReadUser(auth.user, user.id));
    return HttpResponse.json({
      success: true,
      data: users,
      meta: { total: users.length, page: 1, limit: 10 },
    });
  }),

  http.get("/api/users/:id", ({ request, params }) => {
    const auth = authorize(request, accessPolicies.userView);
    if ("response" in auth) return auth.response;
    const { id } = params;
    if (typeof id !== "string") return fail(404, "用户不存在");
    if (!canReadUser(auth.user, id)) return fail(403, "没有权限读取此用户");

    const user = mockUsers.find((entry) => entry.id === id);
    if (!user) return fail(404, "用户不存在");
    return HttpResponse.json({ success: true, data: user });
  }),

  http.get("/api/roles", ({ request }) => {
    const auth = authorize(request, accessPolicies.roleView);
    if ("response" in auth) return auth.response;
    return HttpResponse.json({
      success: true,
      data: [
        { id: "admin", name: "管理员", description: "系统管理员" },
        { id: "editor", name: "编辑", description: "可查看本人资料" },
        { id: "viewer", name: "访客", description: "仅可查看首页" },
      ],
    });
  }),

  http.get("/api/settings", ({ request }) => {
    const auth = authorize(request, accessPolicies.systemView);
    if ("response" in auth) return auth.response;
    return HttpResponse.json({
      success: true,
      data: { siteName: "React 管理后台", logo: "/logo.svg", theme: "light" },
    });
  }),

  http.put("/api/settings", async ({ request }) => {
    const auth = authorize(request, accessPolicies.systemBasic);
    if ("response" in auth) return auth.response;
    return HttpResponse.json({ success: true, data: await request.json() });
  }),
];
