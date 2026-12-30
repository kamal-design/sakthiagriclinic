export type AppRole =
  | "FARMER"
  | "SUPER_ADMIN"
  | "LAB_TECH"
  | "AGRONOMIST"
  | "DISPATCHER";

export const STAFF_ROLES: AppRole[] = [
  "SUPER_ADMIN",
  "LAB_TECH",
  "AGRONOMIST",
  "DISPATCHER",
];

export interface SessionUser {
  userId: string;
  role: AppRole;
  fullName: string;
  phoneWhatsapp: string;
  exp: number;
}

export const SESSION_COOKIE_NAME = "sac_session";

export function isStaffRole(role: AppRole): boolean {
  return STAFF_ROLES.includes(role);
}

export const ROLE_ALLOWED_ROUTES: Record<AppRole, string[]> = {
  FARMER: ["/my-farm"],
  SUPER_ADMIN: [
    "/admin",
    "/admin/sales",
    "/admin/products",
    "/admin/farmers",
    "/admin/soil-reports",
    "/admin/farm-visits",
    "/admin/nursery-rfqs",
    "/admin/ai-escalations",
  ],
  LAB_TECH: ["/admin", "/admin/soil-reports", "/admin/farmers"],
  AGRONOMIST: [
    "/admin",
    "/admin/farm-visits",
    "/admin/ai-escalations",
    "/admin/farmers",
    "/admin/soil-reports",
  ],
  DISPATCHER: ["/admin", "/admin/sales", "/admin/nursery-rfqs", "/admin/farmers"],
};

export function canRoleAccessAdminPath(role: AppRole, pathname: string): boolean {
  if (!isStaffRole(role)) return false;
  if (role === "SUPER_ADMIN") return true;
  if (pathname === "/admin" || pathname === "/admin/login") return true;
  const allowed = ROLE_ALLOWED_ROUTES[role] ?? [];
  return allowed.some(
    (prefix) => prefix !== "/admin" && (pathname === prefix || pathname.startsWith(`${prefix}/`))
  );
}
