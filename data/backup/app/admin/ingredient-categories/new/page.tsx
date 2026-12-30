/*
path :           app/admin/ingredient-categories/new/page.tsx
tag :            ["admin", "ingredient", "category", "page", "server-component"]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Page de création d'une catégorie d'ingrédient.

flow :           GET /admin/ingredient-categories/new → shell →
                 IngredientCategoryForm mode create.

ecosystem :      Admin = [
                   "@/app/admin/ingredient-categories/page.tsx",
                   "@/app/admin/ingredient-categories/new/page.tsx",
                   "@/app/admin/ingredient-categories/[categoryId]/page.tsx",
                 ]

relatedFiles :   [
                   "@/components/admin/ingredient-categories/IngredientCategoryForm.tsx",
                   "@/components/ui/BackButton.tsx",
                 ]

imports :        [
                   "react",
                   "@/components/admin/ingredient-categories/IngredientCategoryForm.tsx",
                   "@/components/ui/BackButton.tsx",
                 ]

exports :        ["default"]

useBy :          ["@/app/admin/ingredient-categories/page.tsx"]

userStories :    ["*en tant que superadmin je veux gérer les catégories d'ingrédients"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { IngredientCategoryForm } from "@/components/admin/ingredient-categories/IngredientCategoryForm";
import { BackButton } from "@/components/ui/BackButton";

export default function NewIngredientCategoryPage() {
  return (
    <main className="mx-auto w-full max-w-[900px] space-y-6 px-3 py-4 sm:px-5 sm:py-6 lg:px-7">
      <header className="space-y-3">
        <BackButton
          href="/admin/ingredient-categories"
          label="Retour aux catégories"
        />
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#FF5A36]">
            Administration
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#20242D] sm:text-3xl">
            Nouvelle catégorie
          </h1>
        </div>
      </header>

      <IngredientCategoryForm mode="create" />
    </main>
  );
}
