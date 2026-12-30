/*
path :           components/admin/ingredient-categories/IngredientCategoryForm.tsx
tag :            ["admin", "ingredient", "category", "form", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Formulaire de création/édition d'une catégorie
                 d'ingrédient. Mode create → createIngredientCategory.
                 Mode edit → updateIngredientCategory. Après succès :
                 refresh puis replace vers la liste (navigation fiable).
                 En mode create, le formulaire se réinitialise au montage
                 pour éviter la persistance du state entre deux
                 navigations vers /new (Next.js réutilise le composant).

flow :           submit → action → toast → router.refresh() →
                 router.replace(liste).
                 useEffect([mode]) → reset des champs en create.

ecosystem :      Admin = [
                   "@/app/admin/ingredient-categories/page.tsx",
                   "@/app/admin/ingredient-categories/new/page.tsx",
                   "@/app/admin/ingredient-categories/[categoryId]/page.tsx",
                 ]

relatedFiles :   [
                   "@/app/store/actions/ingredient-category-actions.ts",
                 ]

imports :        [
                   "react", "next/navigation", "sonner",
                   "@/app/store/actions/ingredient-category-actions.ts",
                   "@/components/ui/button.tsx",
                   "@/components/ui/form-field-styles.ts",
                 ]

exports :        ["IngredientCategoryForm", "IngredientCategoryFormProps"]

useBy :          [
                   "@/app/admin/ingredient-categories/new/page.tsx",
                   "@/app/admin/ingredient-categories/[categoryId]/page.tsx",
                 ]

userStories :    ["*en tant que superadmin je veux gérer les catégories d'ingrédients"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import {
  createIngredientCategory,
  updateIngredientCategory,
} from "@/app/store/actions/ingredient-category-actions";
import { Button } from "@/components/ui/button";
import {
  inputClass,
  labelClass,
  textareaClass,
} from "@/components/ui/form-field-styles";

export type IngredientCategoryFormProps =
  | {
      readonly mode: "create";
      readonly workspaceId?: string | null;
    }
  | {
      readonly mode: "edit";
      readonly category: {
        readonly id: string;
        readonly name: string;
        readonly description: string | null;
        readonly displayOrder: number;
        readonly workspaceId: string | null;
      };
    };

export function IngredientCategoryForm(props: IngredientCategoryFormProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  const isEdit = props.mode === "edit";
  const initial = isEdit ? props.category : null;

  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [displayOrder, setDisplayOrder] = useState(
    initial?.displayOrder?.toString() ?? "0",
  );

  // Réinitialise le formulaire au montage en mode create.
  // Next.js réutilise le composant entre deux navigations vers /new,
  // donc sans ça le state persiste.
  useEffect(() => {
    if (props.mode === "create") {
      setName("");
      setDescription("");
      setDisplayOrder("0");
    }
  }, [props.mode]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (!name.trim()) {
      toast.error("Le nom est requis");
      return;
    }

    const orderNum = Number(displayOrder);
    if (!Number.isFinite(orderNum) || orderNum < 0) {
      toast.error("displayOrder doit être un entier positif");
      return;
    }

    setPending(true);
    try {
      const result = isEdit
        ? await updateIngredientCategory({
            categoryId: props.category.id,
            name: name.trim(),
            description: description.trim() || null,
            displayOrder: orderNum,
          })
        : await createIngredientCategory({
            workspaceId: props.workspaceId ?? null,
            name: name.trim(),
            description: description.trim() || undefined,
            displayOrder: orderNum,
          });

      if (result.ok) {
        toast.success(isEdit ? "Catégorie mise à jour" : "Catégorie créée");
        router.refresh();
        router.replace("/admin/ingredient-categories");
      } else {
        toast.error(result.error);
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-[#E8EAF0] bg-white p-5 sm:p-6"
    >
      <div className="space-y-1">
        <label htmlFor="cat-name" className={labelClass}>
          Nom *
        </label>
        <input
          id="cat-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          disabled={pending}
          className={inputClass}
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="cat-description" className={labelClass}>
          Description
        </label>
        <textarea
          id="cat-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          disabled={pending}
          className={textareaClass}
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="cat-order" className={labelClass}>
          Ordre d&apos;affichage
        </label>
        <input
          id="cat-order"
          type="number"
          min={0}
          value={displayOrder}
          onChange={(e) => setDisplayOrder(e.target.value)}
          disabled={pending}
          className={inputClass}
        />
      </div>

      <div className="flex items-center justify-end gap-2 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/admin/ingredient-categories")}
          disabled={pending}
        >
          Annuler
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Enregistrement…" : isEdit ? "Enregistrer" : "Créer"}
        </Button>
      </div>
    </form>
  );
}

export default IngredientCategoryForm;