import axios, {
  type AxiosError,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from "axios";
import { useAuthStore } from "@/stores/authStore";

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  code?: number;
  message?: string | string[];
  meta?: {
    total: number;
    page: number;
    limit: number;
  };
}

export interface ApiError {
  success: false;
  error: string;
}

export class ApiRequestError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
  }
}

interface RequestOptions extends AxiosRequestConfig {
  anonymous?: boolean;
}

const instance = axios.create({
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

const requestSessions = new WeakMap<InternalAxiosRequestConfig, number>();

instance.interceptors.request.use((config) => {
  const { token, sessionId } = useAuthStore.getState();
  if (token && !(config as RequestOptions).anonymous) {
    config.headers.Authorization = `Bearer ${token}`;
    requestSessions.set(config, sessionId);
  }

  if (import.meta.env.DEV) {
    console.debug(`[API] → ${config.method?.toUpperCase()} ${config.url}`);
  }
  document.dispatchEvent(new CustomEvent("api:request-start"));
  return config;
}, undefined, { synchronous: true });

const statusMessages: Partial<Record<number, string>> = {
  401: "请求未授权",
  403: "没有权限访问该资源",
  404: "请求的资源不存在",
  500: "服务器内部错误",
  502: "服务暂时不可用",
  503: "服务暂时不可用",
};

instance.interceptors.response.use(
  (response) => {
    document.dispatchEvent(new CustomEvent("api:request-end"));
    if (import.meta.env.DEV) {
      console.debug(`[API] ← ${response.config.url} ${response.status}`);
    }
    return response;
  },
  (error: AxiosError<ApiResponse<unknown>>) => {
    document.dispatchEvent(new CustomEvent("api:request-end"));
    const status = error.response?.status;
    const sessionId = error.config && requestSessions.get(error.config);
    if (status === 401 && sessionId !== undefined) {
      useAuthStore.getState().expireSession(sessionId);
      return Promise.reject(new ApiRequestError("登录已过期，请重新登录", status));
    }

    const message = error.response?.data?.error
      || (status !== undefined ? statusMessages[status] : undefined)
      || error.message;
    return Promise.reject(new ApiRequestError(message, status));
  },
);

export const api = {
  get<T>(url: string) {
    return instance.get<ApiResponse<T>>(url).then((res) => res.data);
  },

  post<T>(url: string, data?: unknown, options?: RequestOptions) {
    return instance.post<ApiResponse<T>>(url, data, options).then((res) => res.data);
  },

  put<T>(url: string, data?: unknown) {
    return instance.put<ApiResponse<T>>(url, data).then((res) => res.data);
  },

  delete<T>(url: string) {
    return instance.delete<ApiResponse<T>>(url).then((res) => res.data);
  },
};

export { instance as axios };
