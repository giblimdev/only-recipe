/*
path :           components/admin/allergens/AllergenForm.tsx
tag :            ["admin", "allergen", "form", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Formulaire de création/édition d'un allergène.
                 En mode create, le formulaire se réinitialise au montage
                 pour éviter la persistance du state entre deux
                 navigations vers /new (Next.js réutilise le composant).

flow :           submit → action → toast → refresh + replace(liste).
                 useEffect([mode]) → reset des champs en create.

ecosystem :      Admin = [
                   "@/app/admin/allergens/new/page.tsx",
                   "@/app/admin/allergens/[allergenId]/page.tsx",
                 ]

relatedFiles :   ["@/app/store/actions/allergen-actions.ts"]

imports :        [
                   "react", "next/navigation", "sonner",
                   "@/app/store/actions/allergen-actions.ts",
                   "@/components/ui/button.tsx",
                   "@/components/ui/form-field-styles.ts",
                 ]

exports :        ["AllergenForm", "AllergenFormProps"]

useBy :          [
                   "@/app/admin/allergens/new/page.tsx",
                   "@/app/admin/allergens/[allergenId]/page.tsx",
                 ]

userStories :    ["*en tant que superadmin je veux gérer les allergènes"]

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
  createAllergen,
  updateAllergen,
} from "@/app/store/actions/allergen-actions";
import { Button } from "@/components/ui/button";
import {
  inputClass,
  labelClass,
  textareaClass,
} from "@/components/ui/form-field-styles";

export type AllergenFormProps =
  | { readonly mode: "create" }
  | {
      readonly mode: "edit";
      readonly allergen: {
        readonly id: string;
        readonly name: string;
        readonly description: string | null;
        readonly displayOrder: number;
      };
    };

export function AllergenForm(props: AllergenFormProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  const isEdit = props.mode === "edit";
  const initial = isEdit ? props.allergen : null;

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
        ? await updateAllergen({
            allergenId: props.allergen.id,
            name: name.trim(),
            description: description.trim() || null,
            displayOrder: orderNum,
          })
        : await createAllergen({
            name: name.trim(),
            description: description.trim() || undefined,
            displayOrder: orderNum,
          });

      if (result.ok) {
        toast.success(isEdit ? "Allergène mis à jour" : "Allergène créé");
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
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-[#E8EAF0] bg-white p-5 sm:p-6"
    >
      <div className="space-y-1">
        <label htmlFor="allergen-name" className={labelClass}>
          Nom *
        </label>
        <input
          id="allergen-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          disabled={pending}
          className={inputClass}
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="allergen-description" className={labelClass}>
          Description
        </label>
        <textarea
          id="allergen-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          disabled={pending}
          className={textareaClass}
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="allergen-order" className={labelClass}>
          Ordre d&apos;affichage
        </label>
        <input
          id="allergen-order"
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
          onClick={() => router.push("/admin/allergens")}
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

export default AllergenForm;