/*
path :           lib/auth/session.ts
tag :            ["auth", "session", "server", "rbac", "debug"]
projectId:       <MiamMiamListo>
type:            helper
generic:         true

role:            Point d'entrée unique pour lire la session côté serveur.
                 Aligné sur modules/rbac/platform-role.ts (source de vérité
                 pour SessionUser). Instrumenté pour debugger la présence
                 du cookie et la validité de la session en production
                 (Vercel) sans créer de fichier supplémentaire.

                 Le debug est actif si NODE_ENV !== "production" ou si
                 STORE_ENTRY_DEBUG=1. Les logs sont préfixés [session].

flow:            getSession() → headers() → auth.api.getSession({ headers })
                   → si null : return null
                   → sinon : construit SessionUser minimal
                   → getCurrentPlatformRole() → getSession() → platformRole
                     ?? "USER".

ecosystem:       Auth = [
                   "@/lib/auth/auth.ts",
                   "@/lib/auth/session.ts",
                   "@/modules/rbac/platform-role.ts",
                 ]

relatedFiles:    ["@/lib/auth/auth.ts",
                  "@/modules/rbac/platform-role.ts",
                  "@/app/store/page.tsx",
                  "@/app/store/layout.tsx"]

imports:         ["next/headers",
                  "@/lib/auth/auth",
                  "@/modules/rbac/platform-role"]

exports:         ["getSession", "getCurrentPlatformRole", "Session"]

useBy:           ["@/app/store/page.tsx",
                  "@/app/store/layout.tsx",
                  "@/app/store/[workspaceSlug]/layout.tsx"]

userStories:     ["*en tant que développeur je veux diagnostiquer la session en production"]

status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/

import { headers } from "next/headers";
import { auth } from "@/lib/auth/auth";
import type { SessionUser } from "@/modules/rbac/platform-role";

export type Session = { user: SessionUser } | null;

/** Actif en dev, ou en prod si STORE_ENTRY_DEBUG=1 */
const DEBUG =
  process.env.NODE_ENV !== "production" ||
  process.env.STORE_ENTRY_DEBUG === "1";

function dbg(step: string, ok: boolean, detail?: unknown): void {
  if (!DEBUG) return;
  const line = `[session] ${ok ? "✅" : "❌"} ${step}`;
  if (detail === undefined) {
    console.log(line);
    return;
  }
  console.log(line, detail);
}

export async function getSession(): Promise<Session> {
  dbg("getSession:start", true, {
    NODE_ENV: process.env.NODE_ENV,
    BETTER_AUTH_URL: process.env.BETTER_AUTH_URL ?? "(missing)",
    hasSecret: Boolean(process.env.BETTER_AUTH_SECRET),
  });

  let hdrs: Headers;
  try {
    hdrs = await headers();
    dbg("headers()", true, {
      cookie: hdrs.get("cookie") ? "present" : "ABSENT",
      host: hdrs.get("host"),
      proto: hdrs.get("x-forwarded-proto"),
    });
  } catch (e) {
    dbg("headers()", false, e instanceof Error ? e.message : String(e));
    throw e;
  }

  let session: Awaited<ReturnType<typeof auth.api.getSession>>;
  try {
    session = await auth.api.getSession({ headers: hdrs });
    dbg(
      "auth.api.getSession",
      Boolean(session),
      session
        ? { userId: session.user.id, email: session.user.email }
        : "session=null → cookie absent/invalide ou BETTER_AUTH_URL incorrect",
    );
  } catch (e) {
    dbg(
      "auth.api.getSession",
      false,
      e instanceof Error ? `${e.name}: ${e.message}` : String(e),
    );
    throw e;
  }

  if (!session) return null;

  const user: SessionUser = {
    id: session.user.id,
    email: session.user.email,
    name: session.user.name ?? null,
    platformRole:
      (session.user as { platformRole?: string | null }).platformRole ?? null,
    // ⚠️ À brancher quand tu auras les requêtes DB correspondantes :
    // isCustomer, isCourier, isRestaurantMember.
    // Tant qu'ils sont undefined, resolveNavRoles ne les attribuera pas.
  };

  dbg("session:built", true, {
    id: user.id,
    platformRole: user.platformRole,
  });

  return { user };
}

export async function getCurrentPlatformRole(): Promise<string> {
  const session = await getSession();
  const role = session?.user.platformRole ?? "USER";
  dbg("getCurrentPlatformRole", true, { role });
  return role;
}
