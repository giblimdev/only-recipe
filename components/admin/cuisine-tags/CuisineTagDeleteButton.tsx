/*
path :           components/admin/cuisine-tags/CuisineTagDeleteButton.tsx
tag :            ["admin", "cuisine-tag", "delete", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Bouton de suppression dure d'un tag de cuisine, avec
                 confirmation. Redirige vers la liste après succès.

flow :           click → confirm → deleteCuisineTag → toast → replace(liste).

ecosystem :      Admin = [
                   "@/app/admin/cuisine-tags/[tagId]/page.tsx",
                 ]

relatedFiles :   ["@/app/store/actions/cuisine-tag-actions.ts"]

imports :        [
                   "react", "next/navigation", "sonner", "lucide-react",
                   "@/app/store/actions/cuisine-tag-actions.ts",
                   "@/components/ui/button.tsx",
                 ]

exports :        ["CuisineTagDeleteButton", "CuisineTagDeleteButtonProps"]

useBy :          ["@/app/admin/cuisine-tags/[tagId]/page.tsx"]

userStories :    ["*en tant que superadmin je veux gérer les tags de cuisine"]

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

import { deleteCuisineTag } from "@/app/store/actions/cuisine-tag-actions";
import { Button } from "@/components/ui/button";

export type CuisineTagDeleteButtonProps = {
  readonly tag: {
    readonly id: string;
    readonly name: string;
    readonly brandCount: number;
  };
};

export function CuisineTagDeleteButton({ tag }: CuisineTagDeleteButtonProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleDelete() {
    const confirmed = window.confirm(
      `Supprimer définitivement le tag « ${tag.name} » ?` +
        (tag.brandCount > 0
          ? ` Il est lié à ${tag.brandCount} marque${tag.brandCount > 1 ? "s" : ""} ; les liens seront retirés, les marques ne seront pas supprimées.`
          : ""),
    );
    if (!confirmed) return;

    setPending(true);
    try {
      const result = await deleteCuisineTag({ cuisineTagId: tag.id });
      if (result.ok) {
        toast.success("Tag supprimé");
        router.refresh();
        router.replace("/admin/cuisine-tags");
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
        {pending ? "Suppression…" : "Supprimer le tag"}
      </Button>
    </div>
  );
}

export default CuisineTagDeleteButton;