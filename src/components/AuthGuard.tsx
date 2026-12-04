import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { canAccess } from "@/routes/permission";
import { useAuthStore } from "@/stores/authStore";
import { HOME_TAB_PATH } from "@/stores/tabsStore";
import type { RouteMeta } from "@/types";

interface AuthGuardProps {
  policy?: RouteMeta;
  children: ReactNode;
}

const loginPath = /^\/login\/*$/i;

function getLoginReturnPath(from: unknown) {
  if (typeof from !== "string" || !from.startsWith("/")) return HOME_TAB_PATH;

  try {
    const { origin } = window.location;
    const target = new URL(from, origin);
    if (target.origin !== origin || loginPath.test(target.pathname)) {
      return HOME_TAB_PATH;
    }
    if (target.pathname.startsWith("//")) return HOME_TAB_PATH;
    return target.pathname + target.search + target.hash;
  } catch {
    return HOME_TAB_PATH;
  }
}

export function AuthGuard({ policy, children }: AuthGuardProps) {
  const user = useAuthStore((state) => (state.token ? state.user : null));
  const location = useLocation();
  if (user && loginPath.test(location.pathname)) {
    return <Navigate to={getLoginReturnPath(location.state?.from)} replace />;
  }

  if (canAccess(user, policy)) return children;

  if (user) return <Navigate to="/403" replace />;

  return (
    <Navigate
      to="/login"
      replace
      state={{ from: location.pathname + location.search + location.hash }}
    />
  );
}
