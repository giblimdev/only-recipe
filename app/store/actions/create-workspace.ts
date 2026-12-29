/*
path :           app/store/actions/create-workspace.ts
tag :            ["store", "workspace", "create", "action", "onboarding"]
projectId:       <MiamMiamListo>
type :           action
generic:         false

role:            Server Action de création d'un workspace. Transaction
                 atomique : crée Workspace (PENDING_REVIEW) +
                 WorkspaceSettings + JointTableMembership (OWNER, ACTIVE)
                 + met à jour User.platformRole vers STORE_OWNER si ce n'est
                 pas déjà le cas. Vérifie la session, le format du slug et
                 son unicité avant la transaction.

flow:            createWorkspace({ name, slug, description }) →
                 getSession() → validation Zod → check unicité slug →
                 prisma.$transaction([workspace.create, workspaceSettings.create,
                 jointTableMembership.create, user.update]) → retourne
                 { workspaceId, slug } ou { error }.

ecosystem:       Store = [
                   "@/app/store/page.tsx",
                   "@/app/store/layout.tsx",
                   "@/app/store/onboarding/page.tsx",
                   "@/app/store/actions/check-slug.ts",
                   "@/app/store/actions/create-workspace.ts",
                   "@/lib/auth/session.ts",
                   "@/lib/validations/workspace.ts",
                 ]
relatedFiles:    ["@/app/store/onboarding/page.tsx",
                  "@/lib/validations/workspace.ts",
                  "@/lib/auth/session.ts"]
imports:         ["@/lib/auth/session", "@/lib/prisma",
                  "@/lib/validations/workspace"]
exports:         ["createWorkspace", "CreateWorkspaceResult"]
useBy:           ["@/app/store/onboarding/page.tsx"]

userStories:     ["*en tant que professionnel je veux créer un workspace",
                  "*en tant que professionnel je veux devenir propriétaire de mon workspace"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use server";

import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import {
  createWorkspaceSchema,
  type CreateWorkspaceInput,
} from "@/lib/validations/workspace";

export type CreateWorkspaceResult =
  | { ok: true; workspaceId: string; slug: string }
  | { ok: false; error: string };

export async function createWorkspace(
  input: CreateWorkspaceInput,
): Promise<CreateWorkspaceResult> {
  const session = await getSession();
  if (!session) {
    return { ok: false, error: "Vous devez être connecté." };
  }

  const parsed = createWorkspaceSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Données invalides.",
    };
  }

  const { name, slug, description } = parsed.data;
  const normalizedSlug = slug.trim().toLowerCase();

  const existing = await prisma.workspace.findUnique({
    where: { slug: normalizedSlug },
    select: { id: true },
  });

  if (existing) {
    return { ok: false, error: "Ce slug est déjà utilisé." };
  }

  try {
    const workspace = await prisma.$transaction(async (tx) => {
      const ws = await tx.workspace.create({
        data: {
          name: name.trim(),
          slug: normalizedSlug,
          description: description?.trim() || null,
          status: "PENDING_REVIEW",
        },
      });

      await tx.workspaceSettings.create({
        data: { workspaceId: ws.id },
      });

      await tx.jointTableMembership.create({
        data: {
          userId: session.user.id,
          workspaceId: ws.id,
          role: "OWNER",
          status: "ACTIVE",
        },
      });

      const currentRole = session.user.platformRole ?? "PLATFORM_USER";
      if (currentRole !== "STORE_OWNER" && currentRole !== "SUPER_ADMIN") {
        await tx.user.update({
          where: { id: session.user.id },
          data: { platformRole: "STORE_OWNER" },
        });
      }

      return ws;
    });

    return { ok: true, workspaceId: workspace.id, slug: workspace.slug };
  } catch (e) {
    if (
      e instanceof Error &&
      e.message.includes("Unique constraint failed")
    ) {
      return { ok: false, error: "Ce slug est déjà utilisé." };
    }
    return { ok: false, error: "Création impossible. Réessayez." };
  }
}