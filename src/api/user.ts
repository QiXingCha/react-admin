import useSWR from "swr";
import { pinEndpoints } from "@/features/pin/runtime";
import { getCurrentUser } from "./auth";
import type { ApiRequestError } from "@/utils/api";
import { fetcher } from "@/utils/swr";
import type { UserInfo } from "@/types";

export function useCurrentUser() {
  return useSWR<UserInfo>(pinEndpoints.me, getCurrentUser);
}

function getUserList() {
  return fetcher<UserInfo[]>("/api/users");
}

export function useUserList() {
  return useSWR<UserInfo[]>("/api/users", getUserList);
}

export interface UserDetailData extends UserInfo {
  email?: string;
  phone?: string;
  department?: string;
}

export function useUserDetail(id: string | undefined) {
  const path = id ? `/api/users/${encodeURIComponent(id)}` : null;
  return useSWR<UserDetailData, ApiRequestError>(path, fetcher, {
    shouldRetryOnError: (error) => !error.status || error.status >= 500,
  });
}
