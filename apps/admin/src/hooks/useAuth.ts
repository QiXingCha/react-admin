import { useShallow } from "zustand/react/shallow";
import { useAuthStore } from "@/stores/authStore";

export default function useAuth() {
  return useAuthStore(
    useShallow((state) => ({
      isLoggedIn: !!state.user && !!state.token,
      initialized: state.initialized,
      initializationError: state.initializationError,
      user: state.user,
      token: state.token,
      initialize: state.initialize,
      login: state.login,
      logout: state.logout,
    })),
  );
}
