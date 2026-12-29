// lib/auth/session.ts
//
// Point d'entrée unique pour lire la session côté serveur.
// Aligné sur modules/rbac/platform-role.ts (source de vérité pour SessionUser).

import { headers } from "next/headers";
import { auth } from "@/lib/auth/auth";
import type { SessionUser } from "@/modules/rbac/platform-role";

export type Session = { user: SessionUser } | null;

export async function getSession(): Promise<Session> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return null;

  return {
    user: {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name ?? null,
      platformRole:
        (session.user as { platformRole?: string | null }).platformRole ?? null,
      // ⚠️ À brancher quand tu auras les requêtes DB correspondantes :
      // isCustomer, isCourier, isRestaurantMember.
      // Tant qu'ils sont undefined, resolveNavRoles ne les attribuera pas.
    },
  };
}

export async function getCurrentPlatformRole(): Promise<string> {
  const session = await getSession();
  return session?.user.platformRole ?? "USER";
}