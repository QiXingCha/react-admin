import type { RouteConfig, RouteMeta, UserInfo } from "@/types";

type AccessPolicy = Pick<RouteMeta, "requiresAuth" | "roles" | "permissions">;

export const permissions = {
  pinProjectView: "pin:project:view",
  pinProjectEdit: "pin:project:edit",
  pinMemberView: "pin:member:view",
  userView: "user:view",
  userCreate: "user:create",
  userEdit: "user:edit",
  userDelete: "user:delete",
  roleView: "role:view",
  roleCreate: "role:create",
  roleEdit: "role:edit",
  roleDelete: "role:delete",
  systemView: "system:view",
  systemBasic: "system:basic",
  systemSecurity: "system:security",
  systemNotification: "system:notification",
} as const;

const adminRoles = ["admin"];

export const accessPolicies = {
  pinOverview: { permissions: [permissions.pinProjectView, permissions.pinMemberView], roles: adminRoles },
  pinProjectView: { permissions: [permissions.pinProjectView], roles: adminRoles },
  pinProjectEdit: { permissions: [permissions.pinProjectView, permissions.pinProjectEdit], roles: adminRoles },
  pinMemberView: { permissions: [permissions.pinMemberView], roles: adminRoles },
  userView: { permissions: [permissions.userView], roles: ["admin", "user"] },
  userCreate: { permissions: [permissions.userCreate], roles: adminRoles },
  userEdit: { permissions: [permissions.userEdit], roles: adminRoles },
  userDelete: { permissions: [permissions.userDelete], roles: adminRoles },
  roleView: { permissions: [permissions.roleView], roles: adminRoles },
  roleCreate: { permissions: [permissions.roleCreate], roles: adminRoles },
  roleEdit: { permissions: [permissions.roleEdit], roles: adminRoles },
  roleDelete: { permissions: [permissions.roleDelete], roles: adminRoles },
  systemView: { permissions: [permissions.systemView], roles: adminRoles },
  systemBasic: { permissions: [permissions.systemBasic], roles: adminRoles },
  systemSecurity: { permissions: [permissions.systemSecurity], roles: adminRoles },
  systemNotification: {
    permissions: [permissions.systemNotification],
    roles: adminRoles,
  },
} satisfies Record<string, AccessPolicy>;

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
