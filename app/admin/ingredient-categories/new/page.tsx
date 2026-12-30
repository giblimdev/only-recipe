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
                 ]

imports :        [
                   "react", "next/link",
                   "@/components/admin/ingredient-categories/IngredientCategoryForm.tsx",
                 ]

exports :        ["default"]

useBy :          ["@/app/admin/ingredient-categories/page.tsx"]

userStories :    ["*en tant que superadmin je veux gérer les catégories d'ingrédients"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import Link from "next/link";

import { IngredientCategoryForm } from "@/components/admin/ingredient-categories/IngredientCategoryForm";

export default function NewIngredientCategoryPage() {
  return (
    <main className="mx-auto w-full max-w-[900px] space-y-6 px-3 py-4 sm:px-5 sm:py-6 lg:px-7">
      <header className="space-y-2">
        <Link
          href="/admin/ingredient-categories"
          className="text-xs font-medium text-[#9299A5] hover:text-[#FF5A36]"
        >
          ← Retour aux catégories
        </Link>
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