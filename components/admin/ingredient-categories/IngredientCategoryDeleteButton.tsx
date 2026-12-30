/*
path :           components/admin/ingredient-categories/IngredientCategoryDeleteButton.tsx
tag :            ["admin", "ingredient", "category", "delete", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Bouton de suppression dure d'une catégorie, avec
                 confirmation. Appelle deleteIngredientCategory puis
                 redirige vers la liste.

flow :           click → confirm → deleteIngredientCategory → toast →
                 router.push(liste) + refresh.

ecosystem :      Admin = [
                   "@/app/admin/ingredient-categories/page.tsx",
                   "@/app/admin/ingredient-categories/new/page.tsx",
                   "@/app/admin/ingredient-categories/[categoryId]/page.tsx",
                 ]

relatedFiles :   [
                   "@/app/store/actions/ingredient-category-actions.ts",
                 ]

imports :        [
                   "react", "next/navigation", "sonner", "lucide-react",
                   "@/app/store/actions/ingredient-category-actions.ts",
                   "@/components/ui/button.tsx",
                 ]

exports :        [
                   "IngredientCategoryDeleteButton",
                   "IngredientCategoryDeleteButtonProps",
                 ]

useBy :          [
                   "@/app/admin/ingredient-categories/[categoryId]/page.tsx",
                 ]

userStories :    ["*en tant que superadmin je veux gérer les catégories d'ingrédients"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";

import { deleteIngredientCategory } from "@/app/store/actions/ingredient-category-actions";
import { Button } from "@/components/ui/button";

export type IngredientCategoryDeleteButtonProps = {
  readonly category: {
    readonly id: string;
    readonly name: string;
    readonly ingredientCount: number;
  };
};

export function IngredientCategoryDeleteButton({
  category,
}: IngredientCategoryDeleteButtonProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleDelete() {
    const confirmed = window.confirm(
      `Supprimer définitivement la catégorie « ${category.name} » ?` +
        (category.ingredientCount > 0
          ? ` Elle est liée à ${category.ingredientCount} ingrédient${category.ingredientCount > 1 ? "s" : ""} ; les liens seront retirés, les ingrédients ne seront pas supprimés.`
          : ""),
    );
    if (!confirmed) return;

    setPending(true);
    try {
      const result = await deleteIngredientCategory({
        categoryId: category.id,
      });
      if (result.ok) {
        toast.success("Catégorie supprimée");
        router.push("/admin/ingredient-categories");
        router.refresh();
      } else {
        toast.error(result.error);
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex justify-end">
      <Button
        type="button"
        variant="outline"
        onClick={handleDelete}
        disabled={pending}
        className="border-rose-200 text-rose-700 hover:bg-rose-50"
      >
        <Trash2 className="size-4" aria-hidden="true" />
        {pending ? "Suppression…" : "Supprimer la catégorie"}
      </Button>
    </div>
  );
}

export default IngredientCategoryDeleteButton;