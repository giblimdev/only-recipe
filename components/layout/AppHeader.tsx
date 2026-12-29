/*
path :           components/layout/AppHeader.tsx
tag :            ["layout", "navigation", "header", "navbar", "responsive",
                  "mobile-nav", "logo", "user-menu", "sticky", "rbac"]
projectId :      <UltimateBaseApp>
type :           component
generic :        true

role :           Header global. Récupère le rôle de l'utilisateur via
                 useSession (ou un hook custom), filtre les items via
                 getNavItemsForRole, et passe le résultat à Nav et MobileNav.
                 Par défaut (non connecté), seul "public" est actif.
*/
"use client";

import * as React from "react";
import { Logo } from "@/components/layout/Logo";
import { Nav } from "@/components/layout/NavHeader";
import { MobileNav } from "@/components/layout/MobileNav";
import { UserMenu } from "@/components/layout/header/UserMenu";
import { getNavItemsForRole, type NavRole } from "@/data/nav";
import { useSession } from "@/lib/auth/auth-client";
import { resolveNavRoles } from "@/modules/rbac/platform-role";

export function AppHeader() {
  const { data: session, isPending } = useSession();

  // Rôles effectifs de l'utilisateur.
  // Non connecté → ["public"].
  // Connecté → ["public", "user", ...rôles spécifiques].
  const roles: NavRole[] = React.useMemo(() => {
    if (isPending) return ["public"];
    if (!session?.user) return ["public"];
    return ["public", ...resolveNavRoles(session.user)];
  }, [session, isPending]);

  const items = React.useMemo(() => getNavItemsForRole(roles), [roles]);

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav className="hidden flex-1 items-center justify-center sm:flex">
          <Nav items={items} />
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:ml-0">
          <UserMenu />
          <MobileNav items={items} />
        </div>
      </div>
    </header>
  );
}