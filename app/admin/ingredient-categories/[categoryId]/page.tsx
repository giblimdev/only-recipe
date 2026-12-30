/*
path :           app/admin/ingredient-categories/[categoryId]/page.tsx
tag :            ["admin", "ingredient", "category", "page", "server-component"]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Page d'édition d'une catégorie d'ingrédient + suppression.
                 Charge la catégorie, rend le formulaire et le bouton de
                 suppression. Lecture des données isolée dans <Suspense>.

flow :           GET /admin/ingredient-categories/[id] → shell →
                 <Suspense> → CategoryContent → form + delete.

ecosystem :      Admin = [
                   "@/app/admin/ingredient-categories/page.tsx",
                   "@/app/admin/ingredient-categories/new/page.tsx",
                   "@/app/admin/ingredient-categories/[categoryId]/page.tsx",
                 ]

relatedFiles :   [
                   "@/components/admin/ingredient-categories/IngredientCategoryForm.tsx",
                   "@/components/admin/ingredient-categories/IngredientCategoryDeleteButton.tsx",
                 ]

imports :        [
                   "react", "next/link", "next/navigation",
                   "@/lib/server/store/ingredients/queries",
                   "@/components/admin/ingredient-categories/IngredientCategoryForm.tsx",
                   "@/components/admin/ingredient-categories/IngredientCategoryDeleteButton.tsx",
                 ]

exports :        ["default"]

useBy :          ["@/app/admin/ingredient-categories/page.tsx"]

userStories :    ["*en tant que superadmin je veux gérer les catégories d'ingrédients"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getIngredientCategoryById } from "@/lib/server/store/ingredients/queries";
import { IngredientCategoryForm } from "@/components/admin/ingredient-categories/IngredientCategoryForm";
import { IngredientCategoryDeleteButton } from "@/components/admin/ingredient-categories/IngredientCategoryDeleteButton";

type PageProps = {
  params: Promise<{ categoryId: string }>;
};

export default function EditIngredientCategoryPage({ params }: PageProps) {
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
            Modifier la catégorie
          </h1>
        </div>
      </header>

      <Suspense fallback={<CategorySkeleton />}>
        <CategoryContent params={params} />
      </Suspense>
    </main>
  );
}

async function CategoryContent({ params }: PageProps) {
  const { categoryId } = await params;

  const category = await getIngredientCategoryById(categoryId);
  if (!category) notFound();

  return (
    <div className="space-y-4">
      <IngredientCategoryForm mode="edit" category={category} />
      <IngredientCategoryDeleteButton
        category={{
          id: category.id,
          name: category.name,
          ingredientCount: category.ingredientCount,
        }}
      />
    </div>
  );
}

function CategorySkeleton() {
  return (
    <div aria-busy="true" className="animate-pulse space-y-4">
      <div className="h-32 rounded-2xl bg-[#E9EBEF]" />
      <div className="h-10 w-40 rounded-lg bg-[#E9EBEF]" />
    </div>
  );
}