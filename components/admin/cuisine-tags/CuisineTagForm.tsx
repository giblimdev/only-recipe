/*
path :           components/admin/cuisine-tags/CuisineTagForm.tsx
tag :            ["admin", "cuisine-tag", "form", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Formulaire de création/édition d'un tag de cuisine.
                 Le slug est généré automatiquement à partir du nom
                 tant que l'utilisateur ne l'a pas modifié manuellement.
                 En mode create, le formulaire se réinitialise au montage
                 pour éviter la persistance du state entre deux
                 navigations vers /new (Next.js réutilise le composant).

flow :           submit → action → toast → refresh + replace(liste).
                 onChange(name) → slugify → setSlug (si slug pas édité).
                 useEffect([mode]) → reset des champs en create.

ecosystem :      Admin = [
                   "@/app/admin/cuisine-tags/new/page.tsx",
                   "@/app/admin/cuisine-tags/[tagId]/page.tsx",
                 ]

relatedFiles :   ["@/app/store/actions/cuisine-tag-actions.ts"]

imports :        [
                   "react", "next/navigation", "sonner",
                   "@/app/store/actions/cuisine-tag-actions.ts",
                   "@/components/ui/button.tsx",
                   "@/components/ui/form-field-styles.ts",
                 ]

exports :        ["CuisineTagForm", "CuisineTagFormProps"]

useBy :          [
                   "@/app/admin/cuisine-tags/new/page.tsx",
                   "@/app/admin/cuisine-tags/[tagId]/page.tsx",
                 ]

userStories :    ["*en tant que superadmin je veux gérer les tags de cuisine"]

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
  createCuisineTag,
  updateCuisineTag,
} from "@/app/store/actions/cuisine-tag-actions";
import { Button } from "@/components/ui/button";
import {
  inputClass,
  labelClass,
} from "@/components/ui/form-field-styles";

export type CuisineTagFormProps =
  | { readonly mode: "create" }
  | {
      readonly mode: "edit";
      readonly tag: {
        readonly id: string;
        readonly name: string;
        readonly slug: string;
        readonly iconUrl: string | null;
        readonly displayOrder: number;
      };
    };

/** Slugifie une chaîne : minuscules, accents retirés, espaces → tirets. */
function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function CuisineTagForm(props: CuisineTagFormProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  const isEdit = props.mode === "edit";
  const initial = isEdit ? props.tag : null;

  const [name, setName] = useState(initial?.name ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(isEdit);
  const [iconUrl, setIconUrl] = useState(initial?.iconUrl ?? "");
  const [displayOrder, setDisplayOrder] = useState(
    initial?.displayOrder?.toString() ?? "0",
  );

  // Réinitialise le formulaire au montage en mode create.
  // Next.js réutilise le composant entre deux navigations vers /new,
  // donc sans ça le state persiste.
  useEffect(() => {
    if (props.mode === "create") {
      setName("");
      setSlug("");
      setSlugEdited(false);
      setIconUrl("");
      setDisplayOrder("0");
    }
  }, [props.mode]);

  function handleNameChange(value: string) {
    setName(value);
    if (!slugEdited) {
      setSlug(slugify(value));
    }
  }

  function handleSlugChange(value: string) {
    setSlug(value);
    setSlugEdited(true);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim()) {
      toast.error("Le nom est requis");
      return;
    }
    if (!slug.trim()) {
      toast.error("Le slug est requis");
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
        ? await updateCuisineTag({
            cuisineTagId: props.tag.id,
            name: name.trim(),
            slug: slug.trim(),
            iconUrl: iconUrl.trim() || null,
            displayOrder: orderNum,
          })
        : await createCuisineTag({
            name: name.trim(),
            slug: slug.trim(),
            iconUrl: iconUrl.trim() || undefined,
            displayOrder: orderNum,
          });

      if (result.ok) {
        toast.success(isEdit ? "Tag mis à jour" : "Tag créé");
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
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-[#E8EAF0] bg-white p-5 sm:p-6"
    >
      <div className="space-y-1">
        <label htmlFor="tag-name" className={labelClass}>
          Nom *
        </label>
        <input
          id="tag-name"
          type="text"
          value={name}
          onChange={(e) => handleNameChange(e.target.value)}
          required
          disabled={pending}
          className={inputClass}
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="tag-slug" className={labelClass}>
          Slug *
        </label>
        <input
          id="tag-slug"
          type="text"
          value={slug}
          onChange={(e) => handleSlugChange(e.target.value)}
          required
          disabled={pending}
          className={inputClass}
        />
        <p className="text-xs text-[#9299A5]">
          Généré automatiquement à partir du nom. Modifiable manuellement.
        </p>
      </div>

      <div className="space-y-1">
        <label htmlFor="tag-icon" className={labelClass}>
          URL d&apos;icône
        </label>
        <input
          id="tag-icon"
          type="url"
          value={iconUrl}
          onChange={(e) => setIconUrl(e.target.value)}
          disabled={pending}
          placeholder="https://…"
          className={inputClass}
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="tag-order" className={labelClass}>
          Ordre d&apos;affichage
        </label>
        <input
          id="tag-order"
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
          onClick={() => router.push("/admin/cuisine-tags")}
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

export default CuisineTagForm;