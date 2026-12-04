export const pinAdminRoot = "/api/pin-admin";
export const pinAdminDemo = import.meta.env.DEV && import.meta.env.MODE === "demo";

export const pinEndpoints = {
  login: `${pinAdminRoot}/login`,
  me: `${pinAdminRoot}/me`,
  overview: `${pinAdminRoot}/overview`,
  projects: `${pinAdminRoot}/projects`,
  projectDetail: `${pinAdminRoot}/projects/detail`,
  projectName: `${pinAdminRoot}/projects/name`,
  members: `${pinAdminRoot}/members`,
};
