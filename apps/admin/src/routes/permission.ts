import type { RouteConfig, RouteMeta, UserInfo } from "@/types";

export type AccessPolicy = Pick<RouteMeta, "requiresAuth" | "roles" | "permissions">;

export function canAccess(
  user: UserInfo | null | undefined,
  policy?: AccessPolicy,
): boolean {
  if (policy?.requiresAuth === false) return true;
  if (!user) return false;

  const requiredPermissions = policy?.permissions ?? [];
  const userPermissions = user.permissions;
  if (requiredPermissions.length > 0 && userPermissions !== undefined) {
    return requiredPermissions.every((permission) => userPermissions.includes(permission));
  }
  if (policy?.roles?.length) {
    return policy.roles.some((role) => user.roles.includes(role));
  }
  return requiredPermissions.length === 0;
}

export function filterAccessibleRoutes(
  routes: RouteConfig[],
  user: UserInfo | null,
): RouteConfig[] {
  const accessible: RouteConfig[] = [];
  for (const route of routes) {
    if (!canAccess(user, route.meta)) continue;
    if (route.children?.length) {
      const children = filterAccessibleRoutes(route.children, user);
      if (children.length > 0) accessible.push({ ...route, children });
    } else {
      accessible.push(route);
    }
  }
  return accessible;
}
