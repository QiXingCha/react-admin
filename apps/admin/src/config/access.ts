import type { AccessPolicy } from "@/routes/permission";

export const permissions = {
  userView: "user:view",
  roleView: "role:view",
  systemView: "system:view",
  systemBasic: "system:basic",
} as const;

const adminRoles = ["admin"];

export const accessPolicies = {
  userView: { permissions: [permissions.userView], roles: ["admin", "editor", "user"] },
  roleView: { permissions: [permissions.roleView], roles: adminRoles },
  systemView: { permissions: [permissions.systemView], roles: adminRoles },
  systemBasic: { permissions: [permissions.systemBasic], roles: adminRoles },
} satisfies Record<string, AccessPolicy>;
