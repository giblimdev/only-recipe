/*
path :           components/store/recipes/RecipeGalleryTab.tsx
tag :            ["store", "recipe", "gallery", "tab", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           G7 — Onglet Galerie : liste des galeries attachées à la
                 recette (Gallery[]), bouton « Attacher » (sélecteur de
                 galeries du workspace), bouton « Détacher » par galerie.
                 Réordonnancement via up/down sur les items (si
                 applicable — sinon non affiché).

                 ⚠️ Reorder des galleries attachées à la recette n'est
                 pas dans le schéma (Gallery[] est une N-N implicite).
                 Ce composant couvre attach + detach. Reorder ne s'applique
                 qu'aux GalleryItem dans une galerie (hors périmètre ici).

flow :           fetchAvailableGalleriesAction(workspaceId) → select →
                 attachRecipeGallery → refresh ; detach → detachRecipeGallery.

ecosystem :      Recipe = [ ... identique à recipes/page.tsx ... ]

relatedFiles :   [
                   "@/app/store/actions/recipe-actions.ts",
                   "@/lib/server/store/recipes/queries.ts",
                 ]

imports :        [
                   "react",
                   "next/navigation",
                   "sonner",
                   "lucide-react",
                   "@/app/store/actions/recipe-actions",
                   "@/lib/server/store/recipes/queries",
                   "@/components/ui/button",
                 ]

exports :        ["RecipeGalleryTab", "RecipeGalleryTabProps"]

useBy :          ["@/components/store/recipes/RecipeTabs.tsx"]

userStories :    ["*en tant que professionnel je veux associer des galeries à une recette"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Image as ImageIcon, Plus, X } from "lucide-react";

import {
  attachRecipeGallery,
  detachRecipeGallery,
} from "@/app/store/actions/recipe-actions";
import type { RecipeDetail } from "@/lib/server/store/recipes/queries";
import { Button } from "@/components/ui/button";

export type RecipeGalleryTabProps = {
  readonly recipe: RecipeDetail;
  readonly workspaceSlug: string;
};

type AttachedGallery = {
  readonly id: string;
  readonly name: string | null;
  readonly description: string | null;
  readonly _count?: { readonly galleryItems: number };
};

type GalleryOption = {
  readonly id: string;
  readonly name: string | null;
  readonly _count: { readonly galleryItems: number };
};

const FIELD_CLASS =
  "h-10 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

async function fetchAvailableGalleriesAction(
  workspaceId: string,
): Promise<GalleryOption[]> {
  "use server";
  const { prisma } = await import("@/lib/prisma");
  const rows = await prisma.gallery.findMany({
    where: { workspaceId, deletedAt: null },
    select: {
      id: true,
      name: true,
      _count: { select: { galleryItems: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return rows;
}

export function RecipeGalleryTab({
  recipe,
  workspaceSlug: _workspaceSlug,
}: RecipeGalleryTabProps) {
  const router = useRouter();
  const workspaceId = (recipe as unknown as { workspaceId: string })
    .workspaceId;

  const attached = ((recipe as unknown as {
    galleries?: AttachedGallery[];
  }).galleries ?? []).slice();

  const [options, setOptions] = useState<GalleryOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const [selectedId, setSelectedId] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!showPicker) return;
    let cancelled = false;
    setLoading(true);
    fetchAvailableGalleriesAction(workspaceId)
      .then((rows) => {
        if (!cancelled) {
          const attachedIds = new Set(attached.map((g) => g.id));
          setOptions(rows.filter((r) => !attachedIds.has(r.id)));
        }
      })
      .catch(() => {
        if (!cancelled) setOptions([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [showPicker, workspaceId, attached]);

  async function handleAttach() {
    if (!selectedId) {
      toast.error("Sélectionnez une galerie");
      return;
    }
    setPending(true);
    try {
      const result = await attachRecipeGallery({
        recipeId: recipe.id,
        galleryId: selectedId,
      });
      if (result.ok) {
        toast.success("Galerie attachée");
        setSelectedId("");
        setShowPicker(false);
        router.refresh();
      } else {
        toast.error(result.error);
      }
    } finally {
      setPending(false);
    }
  }

  async function handleDetach(galleryId: string) {
    setPending(true);
    try {
      const result = await detachRecipeGallery({
        recipeId: recipe.id,
        galleryId,
      });
      if (result.ok) {
        toast.success("Galerie détachée");
        router.refresh();
      } else {
        toast.error(result.error);
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-foreground">
          Galeries ({attached.length})
        </h2>
        <Button
          type="button"
          size="sm"
          onClick={() => setShowPicker((v) => !v)}
          disabled={pending}
        >
          <Plus className="size-4" aria-hidden="true" />
          Attacher
        </Button>
      </header>

      {showPicker ? (
        <div className="rounded-xl border border-border/60 bg-card p-4">
          <div className="space-y-2">
            <label
              htmlFor="gallery-picker"
              className="text-sm font-medium text-foreground"
            >
              Galerie à attacher
            </label>
            <select
              id="gallery-picker"
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              disabled={pending || loading}
              className={FIELD_CLASS}
            >
              <option value="">
                {loading ? "Chargement…" : "Sélectionner…"}
              </option>
              {options.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name ?? "(sans nom)"} · {o._count.galleryItems} item
                  {o._count.galleryItems > 1 ? "s" : ""}
                </option>
              ))}
            </select>
          </div>
          <div className="mt-3 flex justify-end gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                setShowPicker(false);
                setSelectedId("");
              }}
              disabled={pending}
            >
              Annuler
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleAttach}
              disabled={pending || !selectedId}
            >
              Attacher
            </Button>
          </div>
        </div>
      ) : null}

      {attached.length === 0 ? (
        <div className="rounded-2xl border border-border/60 bg-card p-8 text-center">
          <ImageIcon
            className="mx-auto size-10 text-muted-foreground/50"
            aria-hidden="true"
          />
          <p className="mt-2 text-sm text-muted-foreground">
            Aucune galerie attachée à cette recette.
          </p>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {attached.map((g) => (
            <li
              key={g.id}
              className="flex items-start justify-between gap-2 rounded-xl border border-border/60 bg-card p-4"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">
                  {g.name ?? "(sans nom)"}
                </p>
                {g.description ? (
                  <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                    {g.description}
                  </p>
                ) : null}
                {g._count ? (
                  <p className="mt-1 text-xs text-muted-foreground">
                    {g._count.galleryItems} item
                    {g._count.galleryItems > 1 ? "s" : ""}
                  </p>
                ) : null}
              </div>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                aria-label="Détacher la galerie"
                onClick={() => handleDetach(g.id)}
                disabled={pending}
              >
                <X className="size-4" aria-hidden="true" />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default RecipeGalleryTab;