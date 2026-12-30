/*
path :           components/admin/allergens/AllergenDeleteButton.tsx
tag :            ["admin", "allergen", "delete", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Bouton de suppression dure d'un allergène, avec
                 confirmation. Redirige vers la liste après succès.

flow :           click → confirm → deleteAllergen → toast → replace(liste).

ecosystem :      Admin = [
                   "@/app/admin/allergens/[allergenId]/page.tsx",
                 ]

relatedFiles :   ["@/app/store/actions/allergen-actions.ts"]

imports :        [
                   "react", "next/navigation", "sonner", "lucide-react",
                   "@/app/store/actions/allergen-actions.ts",
                   "@/components/ui/button.tsx",
                 ]

exports :        ["AllergenDeleteButton", "AllergenDeleteButtonProps"]

useBy :          ["@/app/admin/allergens/[allergenId]/page.tsx"]

userStories :    ["*en tant que superadmin je veux gérer les allergènes"]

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

import { deleteAllergen } from "@/app/store/actions/allergen-actions";
import { Button } from "@/components/ui/button";

export type AllergenDeleteButtonProps = {
  readonly allergen: {
    readonly id: string;
    readonly name: string;
    readonly ingredientCount: number;
  };
};

export function AllergenDeleteButton({
  allergen,
}: AllergenDeleteButtonProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleDelete() {
    const confirmed = window.confirm(
      `Supprimer définitivement l'allergène « ${allergen.name} » ?` +
        (allergen.ingredientCount > 0
          ? ` Il est lié à ${allergen.ingredientCount} ingrédient${allergen.ingredientCount > 1 ? "s" : ""} ; les liens seront retirés, les ingrédients ne seront pas supprimés.`
          : ""),
    );
    if (!confirmed) return;

    setPending(true);
    try {
      const result = await deleteAllergen({ allergenId: allergen.id });
      if (result.ok) {
        toast.success("Allergène supprimé");
        router.refresh();
        router.replace("/admin/allergens");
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
        {pending ? "Suppression…" : "Supprimer l'allergène"}
      </Button>
    </div>
  );
}

export default AllergenDeleteButton;