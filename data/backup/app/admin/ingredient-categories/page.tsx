/*
path :           app/admin/ingredient-categories/page.tsx
tag :            ["admin", "ingredient", "category", "page", "server-component"]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Page d'administration des catégories d'ingrédients.
                 Liste toutes les catégories (globales + par workspace),
                 permet création/édition/suppression via dialogs.
                 Contrôle : utilisateur connecté uniquement pour l'instant
                 (guard superadmin à ajouter plus tard).

flow :           GET /admin/ingredient-categories → getSession →
                 listAllIngredientCategories → rendu table + dialogs.

ecosystem :      Ingredient = [ ... identique à ingredient-actions.ts ... ]

relatedFiles :   [
                   "@/app/store/actions/ingredient-category-actions.ts",
                   "@/components/admin/ingredient-categories/IngredientCategoryTable.tsx",
                 ]

imports :        [
                   "react", "next/navigation",
                   "@/lib/auth/session",
                   "@/lib/server/store/ingredients/queries",
                   "@/components/admin/ingredient-categories/IngredientCategoryTable.tsx",
                   "@/components/admin/ingredient-categories/IngredientCategoryDialog.tsx",
                 ]

exports :        ["default"]

useBy :          []

userStories :    ["*en tant que superadmin je veux gérer les catégories d'ingrédients"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { redirect } from "next/navigation";

import { getSession } from "@/lib/auth/session";
import { listAllIngredientCategories } from "@/lib/server/store/ingredients/queries";
import { IngredientCategoryTable } from "@/components/admin/ingredient-categories/IngredientCategoryTable";
import { IngredientCategoryDialog } from "@/components/admin/ingredient-categories/IngredientCategoryDialog";

export default async function IngredientCategoriesAdminPage() {
  const session = await getSession();
  if (!session?.user) redirect("/auth/login");

  const categories = await listAllIngredientCategories();

  return (
    <main className="mx-auto w-full max-w-[1200px] space-y-6 px-3 py-4 sm:px-5 sm:py-6 lg:px-7">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#FF5A36]">
            Administration
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#20242D] sm:text-3xl">
            Catégories d&apos;ingrédients
          </h1>
          <p className="mt-1 text-xs text-[#9299A5]">
            {categories.length} catégorie{categories.length > 1 ? "s" : ""}
          </p>
        </div>

        <IngredientCategoryDialog mode="create" />
      </header>

      <IngredientCategoryTable categories={categories} />
    </main>
  );
}