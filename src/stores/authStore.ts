import { create } from "zustand";
import { pinAdminDemo } from "@/features/pin/runtime";
import type { UserInfo } from "@/types";
import { useTabsStore } from "./tabsStore";

const STORAGE_KEY = pinAdminDemo ? "pin-admin:demo:auth" : "pin-admin:auth";

interface StoredAuth {
  token: string;
  user: UserInfo;
}

function readStoredToken(): string | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const { token } = JSON.parse(raw) as { token?: unknown };
    return typeof token === "string" && token.trim() ? token : null;
  } catch {
    return null;
  }
}

function writeStoredAuth(value: StoredAuth | null) {
  try {
    if (value) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // 存储不可用时，当前会话仍可在内存中使用。
  }
}

export type AuthStore = {
  initialized: boolean;
  initializationError: string | null;
  sessionId: number;
  user: UserInfo | null;
  token: string | null;
  initialize: (loadUser: () => Promise<UserInfo>) => Promise<void>;
  login: (payload: StoredAuth) => void;
  logout: () => void;
  expireSession: (sessionId: number) => void;
};

export const useAuthStore = create<AuthStore>((set, get) => {
  const storedToken = readStoredToken();
  let restoringSession: number | undefined;

  return {
    initialized: storedToken === null,
    initializationError: null,
    sessionId: 0,
    user: null,
    token: storedToken,
    initialize: async (loadUser) => {
      const { token, sessionId, initialized } = get();
      if (!token || initialized || restoringSession === sessionId) return;

      restoringSession = sessionId;
      set({ initializationError: null });
      try {
        const user = await loadUser();
        if (get().sessionId !== sessionId) return;
        writeStoredAuth({ token, user });
        set({ user, initialized: true });
      } catch (error) {
        if (get().sessionId !== sessionId) return;
        if (error instanceof Error && "status" in error && error.status === 401) {
          get().expireSession(sessionId);
          return;
        }
        set({ initializationError: error instanceof Error ? error.message : "请稍后重试" });
      } finally {
        if (restoringSession === sessionId) restoringSession = undefined;
      }
    },
    login: ({ token, user }) => {
      writeStoredAuth({ token, user });
      useTabsStore.getState().resetTabs();
      set({
        sessionId: get().sessionId + 1,
        token,
        user,
        initialized: true,
        initializationError: null,
      });
    },
    logout: () => {
      writeStoredAuth(null);
      useTabsStore.getState().resetTabs();
      set({
        sessionId: get().sessionId + 1,
        user: null,
        token: null,
        initialized: true,
        initializationError: null,
      });
    },
    expireSession: (sessionId) => {
      if (get().sessionId === sessionId && get().token) get().logout();
    },
  };
});
