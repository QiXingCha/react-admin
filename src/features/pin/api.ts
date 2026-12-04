import useSWR from "swr";
import { api, type ApiRequestError } from "@/utils/api";
import { pinEndpoints } from "./runtime";
import type { PinMember, PinOverview, PinPage, PinProject, PinProjectDetail } from "./model";

const retryOptions = {
  shouldRetryOnError: (error: ApiRequestError) => !error.status || error.status >= 500,
};

function withQuery(path: string, values: Record<string, string | number | undefined>) {
  const parameters = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined && value !== "") parameters.set(key, String(value));
  }
  const query = parameters.toString();
  return query ? `${path}?${query}` : path;
}

async function load<T>(url: string): Promise<T> {
  const response = await api.get<T>(url);
  if (!response.success || response.data == null) {
    throw new Error(response.error ?? "加载豆伴数据失败");
  }
  return response.data;
}

export function usePinOverview(enabled: boolean) {
  return useSWR<PinOverview, ApiRequestError>(enabled ? pinEndpoints.overview : null, load, {
    ...retryOptions,
    revalidateOnFocus: false,
  });
}

export interface ProjectFilters {
  page: number;
  q?: string;
  brand?: string;
  status?: string;
  owner?: string;
}

export function usePinProjects(filters: ProjectFilters) {
  return useSWR<PinPage<PinProject>, ApiRequestError>(
    withQuery(pinEndpoints.projects, { ...filters }),
    load,
    retryOptions,
  );
}

export function usePinProjectDetail(project: Pick<PinProject, "id" | "ownerId">, enabled: boolean) {
  return useSWR<PinProjectDetail, ApiRequestError>(
    enabled ? withQuery(pinEndpoints.projectDetail, { id: project.id, ownerId: project.ownerId }) : null,
    load,
    retryOptions,
  );
}

export interface MemberFilters {
  page: number;
  q?: string;
  sort?: "projects" | "colors";
  direction?: "asc" | "desc";
}

export function usePinMembers(filters: MemberFilters) {
  return useSWR<PinPage<PinMember>, ApiRequestError>(
    withQuery(pinEndpoints.members, { ...filters }),
    load,
    retryOptions,
  );
}

export async function renamePinProject(project: PinProject, name: string) {
  const { ownerId, id } = project;
  const response = await api.put<PinProject>(pinEndpoints.projectName, { ownerId, id, name });
  if (!response.success || !response.data) {
    throw new Error(response.error ?? "修改作品名称失败");
  }
  return response.data;
}
