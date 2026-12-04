import useSWR, { useSWRConfig } from "swr";
import { fetcher } from "@/utils/swr";
import { api } from "@/utils/api";

export interface Settings {
  siteName: string;
  contactEmail: string;
}

const settingsPath = "/api/settings";

export function useSettings() {
  return useSWR<Settings>(settingsPath, fetcher);
}

export function useUpdateSettings() {
  const { mutate } = useSWRConfig();

  return async (data: Settings) => {
    const response = await api.put<Settings>(settingsPath, data);
    if (!response.success || !response.data) {
      throw new Error(response.error ?? "保存设置失败");
    }
    await mutate(settingsPath, response.data, { revalidate: false });
  };
}
