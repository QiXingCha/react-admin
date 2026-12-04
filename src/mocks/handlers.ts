import { http, HttpResponse } from "msw";
import type { Settings } from "@/api/settings";
import { appConfig } from "@/config/app";
import type { UserDetailData } from "@/api/user";
import { authEndpoints } from "@/api/auth";
import { accessPolicies, permissions } from "@/config/access";
import { canAccess } from "@/routes/permission";

let settings: Settings = { siteName: appConfig.name, contactEmail: "admin@example.com" };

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

export const handlers = [
  http.post(authEndpoints.login, async ({ request }) => {
    const body = await request.json() as { username: string; password: string };
    const user = mockUsers.find((entry) => entry.username === body.username);

    if (!user || body.password !== "123456") return fail(401, "账号或密码错误");

    return HttpResponse.json({
      success: true,
      data: { token: `mock-token-${user.id}-${Date.now()}`, user },
    });
  }),

  http.get(authEndpoints.me, ({ request }) => {
    const auth = authorize(request);
    if ("response" in auth) return auth.response;
    return HttpResponse.json({ success: true, data: auth.user });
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
      data: settings,
    });
  }),

  http.put("/api/settings", async ({ request }) => {
    const auth = authorize(request, accessPolicies.systemBasic);
    if ("response" in auth) return auth.response;
    const body = await request.json().catch(() => null) as Partial<Settings> | null;
    const siteName = typeof body?.siteName === "string" ? body.siteName.trim() : "";
    const contactEmail = typeof body?.contactEmail === "string" ? body.contactEmail.trim() : "";
    if (!siteName || siteName.length > 60 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
      return fail(400, "请输入有效的系统名称和联系邮箱");
    }
    settings = { siteName, contactEmail };
    return HttpResponse.json({ success: true, data: settings });
  }),
];
