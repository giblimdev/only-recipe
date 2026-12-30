/*
path :           app/store/[workspaceSlug]/modifier-groups/page.tsx
tag :            ["store", "modifier", "list", "page", "server-component"]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Référentiel des groupes d'options et de leurs modifiers.
                 Server Component. Résout workspace + session + membership,
                 charge listModifierGroups (avec modifiers et _count
                 menuItems), rend une grille de cartes (groupe + règles
                 min/max + liste des modifiers + usage).

flow :           GET /store/[ws]/modifier-groups → page sync → Content
                 async → getWorkspaceBySlug → getSession →
                 assertMembershipActive → listModifierGroups → rendu.

ecosystem :      ModifierGroup = [
                   "@/app/store/[workspaceSlug]/modifier-groups/page.tsx",
                   "@/app/store/actions/modifier-actions.ts",
                   "@/components/store/modifiers/ModifierDialog.tsx",
                   "@/components/store/modifiers/ModifierGroupDialog.tsx",
                   "@/components/store/modifiers/ModifierGroupTable.tsx",
                   "@/components/store/modifiers/ModifierIngredientPicker.tsx",
                   "@/components/store/modifiers/ModifierRulesEditor.tsx",
                   "@/lib/server/store/modifiers/queries.ts",
                   "@/lib/validations/store/modifier.ts",
                 ]

relatedFiles :   [
                   "@/lib/server/store/modifiers/queries.ts",
                   "@/lib/server/store/workspaces/guards.ts",
                 ]

imports :        [
                   "react",
                   "next/navigation",
                   "@/lib/auth/session",
                   "@/lib/server/store/workspaces/guards",
                   "@/lib/server/store/modifiers/queries",
                 ]

exports :        ["default"]

useBy :          []

userStories :    ["*en tant que professionnel je veux parcourir les groupes d'options"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";

import { getSession } from "@/lib/auth/session";
import {
  assertMembershipActive,
  getWorkspaceBySlug,
  WorkspaceGuardError,
} from "@/lib/server/store/workspaces/guards";
import { listModifierGroups } from "@/lib/server/store/modifiers/queries";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type PageProps = {
  params: Promise<{ workspaceSlug: string }>;
};

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function ModifierGroupsPage({ params }: PageProps) {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <Suspense fallback={<ModifierGroupsSkeleton />}>
        <ModifierGroupsContent params={params} />
      </Suspense>
    </main>
  );
}

async function ModifierGroupsContent({ params }: PageProps) {
  const { workspaceSlug } = await params;

  const workspace = await getWorkspaceBySlug(workspaceSlug);
  if (!workspace) notFound();

  const session = await getSession();
  if (!session?.user) redirect("/auth/login");

  try {
    await assertMembershipActive(workspace.id, session.user.id);
  } catch (error) {
    if (error instanceof WorkspaceGuardError) notFound();
    throw error;
  }

  const groups = await listModifierGroups(workspace.id);

  return (
    <>
      <header className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Groupes d&apos;options
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {groups.length} groupe{groups.length > 1 ? "s" : ""}
          </p>
        </div>
      </header>

      {groups.length === 0 ? (
        <section className="rounded-2xl border border-border/60 bg-card p-10 text-center">
          <p className="text-sm text-muted-foreground">
            Aucun groupe d&apos;options pour le moment.
          </p>
        </section>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((group) => (
            <li key={group.id}>
              <article className="flex h-full flex-col rounded-2xl border border-border/60 bg-card p-5 shadow-sm">
                <header className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="truncate text-base font-semibold text-foreground">
                      {group.name}
                    </h2>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {group.minSelect}–{group.maxSelect} sélection
                      {group.maxSelect > 1 ? "s" : ""}
                    </p>
                  </div>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                    {group.modifiers.length} option
                    {group.modifiers.length > 1 ? "s" : ""}
                  </span>
                </header>

                {group.modifiers.length > 0 ? (
                  <ul className="mt-4 space-y-1.5">
                    {group.modifiers.slice(0, 5).map((m) => (
                      <li
                        key={m.id}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="truncate text-foreground">
                          {m.name}
                        </span>
                        <span className="ml-2 shrink-0 tabular-nums text-muted-foreground">
                          {Number(m.priceDelta) > 0
                            ? `+${Number(m.priceDelta).toFixed(2)} €`
                            : "—"}
                        </span>
                      </li>
                    ))}
                    {group.modifiers.length > 5 ? (
                      <li className="text-xs text-muted-foreground">
                        + {group.modifiers.length - 5} autre
                        {group.modifiers.length - 5 > 1 ? "s" : ""}
                      </li>
                    ) : null}
                  </ul>
                ) : (
                  <p className="mt-4 text-xs italic text-muted-foreground">
                    Aucune option
                  </p>
                )}

                <footer className="mt-5 flex items-center justify-between border-t border-border/60 pt-3 text-xs text-muted-foreground">
                  <span>
                    {group._count.menuItems} article
                    {group._count.menuItems > 1 ? "s" : ""}
                  </span>
                </footer>
              </article>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function ModifierGroupsSkeleton() {
  return (
    <div aria-busy="true" className="space-y-6">
      <div className="space-y-2">
        <div className="h-9 w-56 animate-pulse rounded-lg bg-muted" />
        <div className="h-4 w-24 animate-pulse rounded bg-muted" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div
            key={i}
            className="h-48 animate-pulse rounded-2xl border border-border/60 bg-muted/40"
          />
        ))}
      </div>
    </div>
  );
}