/*
path :           app/store/[workspaceSlug]/ingredient/new/page.tsx
tag :            ["store", "ingredient", "create", "page", "server-component"]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Page de création d'un ingrédient. Server Component qui
                 résout le workspace, vérifie session + membership, charge
                 les catégories disponibles (globales + workspace), puis
                 rend IngredientCreateForm (client).

flow :           GET /store/[ws]/ingredient/new → resolve workspace →
                 getSession → assertMembershipActive → load catégories →
                 rendu form → submit → createIngredient → redirect.

ecosystem :      Ingredient = [ ... identique à IngredientDialog.tsx ... ]

relatedFiles :   [
                   "@/app/store/[workspaceSlug]/ingredients/page.tsx",
                   "@/app/store/actions/ingredient-actions.ts",
                   "@/lib/validations/store/ingredient.ts",
                 ]

imports :        [
                   "react",
                   "next/navigation",
                   "@/lib/auth/session",
                   "@/lib/server/store/workspaces/guards",
                   "@/lib/server/store/ingredients/queries",
                   "@/components/store/ingredients/IngredientCreateForm",
                 ]

exports :        ["default"]

useBy :          ["@/components/store/ingredients/IngredientToolbar.tsx"]

userStories :    ["*en tant que professionnel je veux créer un ingrédient"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { notFound, redirect } from "next/navigation";

import { getSession } from "@/lib/auth/session";
import {
  assertMembershipActive,
  getWorkspaceBySlug,
  WorkspaceGuardError,
} from "@/lib/server/store/workspaces/guards";
import { listIngredientCategoriesForWorkspace } from "@/lib/server/store/ingredients/queries";

import { IngredientCreateForm } from "@/components/store/ingredients/IngredientCreateForm";

type PageProps = {
  params: Promise<{ workspaceSlug: string }>;
};

export default async function NewIngredientPage({ params }: PageProps) {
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

  const categories = await listIngredientCategoriesForWorkspace(workspace.id);

  return (
    <main className="mx-auto w-full max-w-[900px] space-y-6 px-3 py-4 sm:px-5 sm:py-6 lg:px-7">
      <header>
        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#FF5A36]">
          Référentiel
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#20242D] sm:text-3xl">
          Nouvel ingrédient
        </h1>
        <p className="mt-1 text-xs text-[#9299A5]">
          Créez un ingrédient dans le référentiel de votre établissement.
        </p>
      </header>

      <IngredientCreateForm
        workspaceId={workspace.id}
        workspaceSlug={workspaceSlug}
        categories={categories}
      />
    </main>
  );
}