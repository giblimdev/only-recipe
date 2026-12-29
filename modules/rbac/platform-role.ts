// modules/rbac/platform-role.ts
//
// Rôles plateforme + helper de résolution des rôles de navigation.
// Source de vérité pour SessionUser (utilisé par lib/auth/session.ts).

import type { NavRole } from "@/data/nav";

/** Sous-ensemble de l'utilisateur session utile au RBAC / à la nav. */
export type SessionUser = {
  id: string;
  email: string;
  name?: string | null;
  platformRole?: string | null;
  isCustomer?: boolean;
  isCourier?: boolean;
  isRestaurantMember?: boolean;
};

/**
 * Convertit un SessionUser en liste de NavRole.
 * À adapter selon ta logique métier :
 * - platformRole (SUPPORT, FINANCE, SUPER_ADMIN) → "platform" / "admin"
 * - Customer → "customer"
 * - Courier → "courier"
 * - Membership (OWNER, ADMIN, MEMBER) → "restaurant"
 * - sinon → "user"
 */
export function resolveNavRoles(user: SessionUser): NavRole[] {
  const roles: NavRole[] = ["user"];

  if (user.platformRole === "SUPER_ADMIN") {
    roles.push("admin", "platform");
  } else if (
    user.platformRole === "SUPPORT" ||
    user.platformRole === "FINANCE"
  ) {
    roles.push("platform");
  }

  if (user.isCustomer) roles.push("customer");
  if (user.isCourier) roles.push("courier");
  if (user.isRestaurantMember) roles.push("restaurant");

  return roles;
}