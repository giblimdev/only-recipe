/*
path :           components/store/recipes/RecipeDialog.tsx
tag :            ["store", "recipe", "dialog", "form", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Dialog de création/édition de recette. Mode "create"
                 sélectionne une enseigne (parmi `brands`), appelle
                 createRecipe. Mode "edit" (recipe fourni) appelle
                 updateRecipe. Client Component justifié par le form
                 contrôlé et les Server Actions.

                 [FIX] DialogTrigger utilise la prop `render` (Base UI /
                 shadcn base) au lieu de `asChild` (Radix, déprécié).

flow :           open → form → submit → createRecipe|updateRecipe →
                 toast → close → router.refresh() (create : push sur
                 la fiche de la nouvelle recette).

ecosystem :      Recipe = [ ... identique à recipes/page.tsx ... ]

relatedFiles :   [
                   "@/app/store/actions/recipe-actions.ts",
                   "@/lib/server/store/brands/queries.ts",
                 ]

imports :        [
                   "react",
                   "next/navigation",
                   "sonner",
                   "lucide-react",
                   "@/app/store/actions/recipe-actions",
                   "@/lib/server/store/recipes/queries",
                   "@/components/ui/button",
                   "@/components/ui/dialog",
                 ]

exports :        ["RecipeDialog"]

useBy :          [
                   "@/components/store/recipes/RecipeToolbar.tsx",
                   "@/components/store/recipes/RecipeHeader.tsx",
                 ]

userStories :    [
                   "*en tant que professionnel je veux créer une recette",
                   "*en tant que professionnel je veux modifier les métadonnées d'une recette",
                 ]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Pencil } from "lucide-react";

import {
  createRecipe,
  updateRecipe,
} from "@/app/store/actions/recipe-actions";
import type { RecipeDetail } from "@/lib/server/store/recipes/queries";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type BrandOption = {
  readonly id: string;
  readonly name: string;
};

type UnitValue =
  | "G"
  | "KG"
  | "MG"
  | "ML"
  | "CL"
  | "L"
  | "PIECE"
  | "CUILLERE_A_CAFE"
  | "CUILLERE_A_SOUPE"
  | "PINCEE"
  | "PORTION"
  | "BOTTLE"
  | "PACK";

const UNITS: readonly UnitValue[] = [
  "G",
  "KG",
  "MG",
  "ML",
  "CL",
  "L",
  "PIECE",
  "CUILLERE_A_CAFE",
  "CUILLERE_A_SOUPE",
  "PINCEE",
  "PORTION",
  "BOTTLE",
  "PACK",
];

const DIFFICULTIES = [
  { value: "EASY", label: "Facile" },
  { value: "MEDIUM", label: "Moyen" },
  { value: "HARD", label: "Difficile" },
] as const;

type Difficulty = (typeof DIFFICULTIES)[number]["value"];

export type RecipeDialogProps =
  | {
      readonly mode: "create";
      readonly workspaceId: string;
      readonly workspaceSlug: string;
      readonly brands: readonly BrandOption[];
      readonly variant?: "default" | "menu";
    }
  | {
      readonly mode: "edit";
      readonly workspaceSlug: string;
      readonly recipe: RecipeDetail;
      readonly variant?: "default" | "menu";
    };

/* ------------------------------------------------------------------ */
/* Composant                                                           */
/* ------------------------------------------------------------------ */

export function RecipeDialog(props: RecipeDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  const isEdit = props.mode === "edit";
  const initial = isEdit ? props.recipe : null;

  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [category, setCategory] = useState(initial?.category ?? "");
  const [cuisine, setCuisine] = useState(initial?.cuisine ?? "");
  const [difficulty, setDifficulty] = useState<Difficulty>(
    (initial?.difficulty as Difficulty) ?? "MEDIUM",
  );
  const [servings, setServings] = useState<string>(
    initial?.servings?.toString() ?? "",
  );
  const [yieldQuantity, setYieldQuantity] = useState<string>(
    initial?.yieldQuantity?.toString() ?? "",
  );
  const [yieldUnit, setYieldUnit] = useState<UnitValue | "">(
    (initial?.yieldUnit as UnitValue | undefined) ?? "",
  );
  const [prepMinutes, setPrepMinutes] = useState<string>(
    initial?.prepMinutes?.toString() ?? "",
  );
  const [cookMinutes, setCookMinutes] = useState<string>(
    initial?.cookMinutes?.toString() ?? "",
  );

  const [brandId, setBrandId] = useState<string>(
    props.mode === "create" ? props.brands[0]?.id ?? "" : "",
  );

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!title.trim()) {
      toast.error("Le titre est requis");
      return;
    }

    if (props.mode === "create" && !brandId) {
      toast.error("Sélectionnez une enseigne");
      return;
    }

    // Cohérence yieldQuantity/yieldUnit (G2)
    const hasQty = yieldQuantity.trim() !== "";
    const hasUnit = yieldUnit !== "";
    if (hasQty !== hasUnit) {
      toast.error("yieldQuantity et yieldUnit doivent être fournis ensemble");
      return;
    }

    setPending(true);

    try {
      if (props.mode === "create") {
        const result = await createRecipe({
          workspaceId: props.workspaceId,
          brandId,
          title: title.trim(),
          description: description.trim() || undefined,
          category: category.trim() || undefined,
          cuisine: cuisine.trim() || undefined,
          difficulty,
          servings: servings ? Number(servings) : undefined,
          yieldQuantity: yieldQuantity ? Number(yieldQuantity) : undefined,
          yieldUnit: yieldUnit || undefined,
          prepMinutes: prepMinutes ? Number(prepMinutes) : undefined,
          cookMinutes: cookMinutes ? Number(cookMinutes) : undefined,
          tags: [],
        });

        if (result.ok && result.data) {
          toast.success("Recette créée");
          setOpen(false);
          router.push(
            `/store/${props.workspaceSlug}/recipes/${result.data.recipeSlug}`,
          );
        } else if (!result.ok) {
          toast.error(result.error);
        }
      } else {
        const result = await updateRecipe({
          recipeId: props.recipe.id,
          title: title.trim(),
          description: description.trim() || undefined,
          category: category.trim() || undefined,
          cuisine: cuisine.trim() || undefined,
          difficulty,
          servings: servings ? Number(servings) : null,
          yieldQuantity: yieldQuantity ? Number(yieldQuantity) : null,
          yieldUnit: yieldUnit || null,
          prepMinutes: prepMinutes ? Number(prepMinutes) : null,
          cookMinutes: cookMinutes ? Number(cookMinutes) : null,
        });

        if (result.ok) {
          toast.success("Recette mise à jour");
          setOpen(false);
          router.refresh();
        } else if (!result.ok) {
          toast.error(result.error);
        }
      }
    } finally {
      setPending(false);
    }
  }

  const trigger =
    props.variant === "menu" ? (
      <button
        type="button"
        className="flex w-full items-center gap-2 px-2 py-1.5 text-left text-sm hover:bg-accent"
      >
        {isEdit ? (
          <Pencil className="size-4" aria-hidden="true" />
        ) : (
          <Plus className="size-4" aria-hidden="true" />
        )}
        {isEdit ? "Modifier" : "Nouvelle recette"}
      </button>
    ) : (
      <Button type="button" size="sm">
        {isEdit ? "Modifier" : "Nouvelle recette"}
      </Button>
    );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {/* [FIX] Base UI / shadcn base : composition via `render`, pas `asChild` */}
      <DialogTrigger render={trigger} />
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? `Modifier « ${props.recipe.title} »` : "Nouvelle recette"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Mettez à jour les métadonnées de la recette."
              : "Créez une recette dans l'enseigne de votre choix."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {props.mode === "create" ? (
            <div className="space-y-1">
              <label
                htmlFor="recipe-brand"
                className="text-sm font-medium text-foreground"
              >
                Enseigne
              </label>
              <select
                id="recipe-brand"
                value={brandId}
                onChange={(e) => setBrandId(e.target.value)}
                disabled={pending}
                className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {props.brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          <div className="space-y-1">
            <label
              htmlFor="recipe-title"
              className="text-sm font-medium text-foreground"
            >
              Titre *
            </label>
            <input
              id="recipe-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              disabled={pending}
              className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="recipe-description"
              className="text-sm font-medium text-foreground"
            >
              Description
            </label>
            <textarea
              id="recipe-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              disabled={pending}
              className="w-full rounded-lg border border-border bg-card px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label
                htmlFor="recipe-category"
                className="text-sm font-medium text-foreground"
              >
                Catégorie
              </label>
              <input
                id="recipe-category"
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                disabled={pending}
                className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="recipe-cuisine"
                className="text-sm font-medium text-foreground"
              >
                Cuisine
              </label>
              <input
                id="recipe-cuisine"
                type="text"
                value={cuisine}
                onChange={(e) => setCuisine(e.target.value)}
                disabled={pending}
                className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label
                htmlFor="recipe-difficulty"
                className="text-sm font-medium text-foreground"
              >
                Difficulté
              </label>
              <select
                id="recipe-difficulty"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                disabled={pending}
                className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="recipe-servings"
                className="text-sm font-medium text-foreground"
              >
                Portions
              </label>
              <input
                id="recipe-servings"
                type="number"
                min={1}
                value={servings}
                onChange={(e) => setServings(e.target.value)}
                disabled={pending}
                className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label
                htmlFor="recipe-yield-qty"
                className="text-sm font-medium text-foreground"
              >
                Rendement (quantité)
              </label>
              <input
                id="recipe-yield-qty"
                type="number"
                step="0.001"
                min={0}
                value={yieldQuantity}
                onChange={(e) => setYieldQuantity(e.target.value)}
                disabled={pending}
                className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="recipe-yield-unit"
                className="text-sm font-medium text-foreground"
              >
                Rendement (unité)
              </label>
              <select
                id="recipe-yield-unit"
                value={yieldUnit}
                onChange={(e) =>
                  setYieldUnit(e.target.value as UnitValue | "")
                }
                disabled={pending}
                className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <option value="">—</option>
                {UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label
                htmlFor="recipe-prep-min"
                className="text-sm font-medium text-foreground"
              >
                Préparation (min)
              </label>
              <input
                id="recipe-prep-min"
                type="number"
                min={0}
                value={prepMinutes}
                onChange={(e) => setPrepMinutes(e.target.value)}
                disabled={pending}
                className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="recipe-cook-min"
                className="text-sm font-medium text-foreground"
              >
                Cuisson (min)
              </label>
              <input
                id="recipe-cook-min"
                type="number"
                min={0}
                value={cookMinutes}
                onChange={(e) => setCookMinutes(e.target.value)}
                disabled={pending}
                className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={pending}
            >
              Annuler
            </Button>
            <Button type="submit" disabled={pending}>
              {pending
                ? "Enregistrement…"
                : isEdit
                  ? "Enregistrer"
                  : "Créer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default RecipeDialog;