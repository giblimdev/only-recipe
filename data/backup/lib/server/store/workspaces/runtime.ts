/*
path :           lib/server/store/workspaces/runtime.ts
tag :            ["store", "workspace", "runtime", "cache", "session"]
projectId:       <MiamMiamListo>
type:            helper
generic:         false

role:            Déduplique les lectures communes du layout et des pages
                 pendant un même rendu serveur React via React cache. Expose
                 getStoreSession, getStoreWorkspaceBySlug et getStoreMembership
                 (assertion d'appartenance active).

flow:            getStoreSession = cache(getSession) ;
                 getStoreWorkspaceBySlug = cache(getWorkspaceBySlug) ;
                 getStoreMembership = cache(assertMembershipActive).

ecosystem:       Workspace = [
                   "@/app/store/[workspaceSlug]/brands/page.tsx",
                   "@/app/store/[workspaceSlug]/page.tsx",
                   "@/app/store/[workspaceSlug]/sites/page.tsx",
                   "@/app/store/[workspaceSlug]/teams/page.tsx",
                   "@/lib/server/store/workspaces/dashboard.ts",
                   "@/lib/server/store/workspaces/organization.ts",
                   "@/lib/server/store/workspaces/queries.ts",
                   "@/lib/server/store/workspaces/runtime.ts",
                 ]
relatedFiles:    ["@/lib/auth/session.ts",
                  "@/lib/server/store/workspaces/guards.ts",
                  "@/lib/server/store/workspaces/queries.ts"]
imports:         ["react (cache)",
                  "@/lib/auth/session (getSession)",
                  "@/lib/server/store/workspaces/guards (assertMembershipActive)",
                  "@/lib/server/store/workspaces/queries (getWorkspaceBySlug)"]
exports:         ["getStoreSession", "getStoreWorkspaceBySlug",
                  "getStoreMembership"]

useBy:           ["@/app/store/[workspaceSlug]/page.tsx",
                  "@/app/store/[workspaceSlug]/brands/page.tsx",
                  "@/app/store/[workspaceSlug]/sites/page.tsx",
                  "@/app/store/[workspaceSlug]/teams/page.tsx"]

userStories:     ["*en tant que développeur je veux éviter les lectures dupliquées de session / workspace / membership"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import { cache } from "react";

import { getSession } from "@/lib/auth/session";
import { assertMembershipActive } from "@/lib/server/store/workspaces/guards";
import { getWorkspaceBySlug } from "@/lib/server/store/workspaces/queries";

export const getStoreSession = cache(async () => getSession());

export const getStoreWorkspaceBySlug = cache(async (slug: string) =>
  getWorkspaceBySlug(slug),
);

export const getStoreMembership = cache(
  async (workspaceId: string, userId: string) =>
    assertMembershipActive(workspaceId, userId),
);
