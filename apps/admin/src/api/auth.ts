import { api } from "@/utils/api";
import type { UserInfo } from "@/types";

export const authEndpoints = { login: "/api/login", me: "/api/me" };

export interface LoginParams {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: UserInfo;
}

function isUserInfo(value: unknown): value is UserInfo {
  if (!value || typeof value !== "object") return false;
  const user = value as Partial<UserInfo>;
  return typeof user.id === "string" && typeof user.username === "string"
    && Array.isArray(user.roles) && user.roles.every((role) => typeof role === "string")
    && (user.permissions === undefined || (Array.isArray(user.permissions)
      && user.permissions.every((permission) => typeof permission === "string")));
}

export async function login(params: LoginParams): Promise<LoginResponse> {
  const response = await api.post<LoginResponse>(authEndpoints.login, params, { anonymous: true });
  if (!response.success) {
    throw new Error(response.error ?? "登录失败");
  }
  const data = response.data;
  if (typeof data?.token !== "string" || !data.token.trim() || !isUserInfo(data.user)) {
    throw new Error("登录接口返回的会话信息无效");
  }
  return data;
}

export async function getCurrentUser(): Promise<UserInfo> {
  const response = await api.get<UserInfo>(authEndpoints.me);
  if (!response.success || !isUserInfo(response.data)) {
    throw new Error(response.error ?? "当前用户信息无效");
  }
  return response.data;
}
