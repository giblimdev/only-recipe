/*
path :           components/store/menus/MenuItemCard.tsx
tag :            ["store", "menu", "item", "card", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Carte d'un article dans MenuEditor. Affiche nom, prix
                 TTC, statut, recette liée, marge (via
                 MenuItemMarginPreview), badges alimentaires. Actions :
                 modifier (MenuItemDialog edit), options
                 (MenuItemModifierEditor), archiver (archiveMenuItem) ou
                 restaurer (restoreMenuItem) selon le statut.
                 [FIX] archiveMenuItem attend { menuItemId } (pas { id })
                 — aligné sur menu-actions.ts.
                 [FIX] bouton « Restaurer » ajouté pour les articles
                 ARCHIVED (restoreMenuItem) ; bouton « Archiver » masqué
                 si déjà archivé.

flow :           item → carte + dialogs (MenuItemDialog,
                 MenuItemModifierEditor). Action archive/restore selon
                 item.status.

ecosystem :      Menu = [
                   "@/app/store/[workspaceSlug]/menus/[menuSlug]/page.tsx",
                   "@/app/store/[workspaceSlug]/menus/page.tsx",
                   "@/app/store/actions/menu-actions.ts",
                   "@/components/store/menus/MenuArchiveDialog.tsx",
                   "@/components/store/menus/MenuCustomerPreview.tsx",
                   "@/components/store/menus/MenuDialog.tsx",
                   "@/components/store/menus/MenuDuplicateDialog.tsx",
                   "@/components/store/menus/MenuEditor.tsx",
                   "@/components/store/menus/MenuFilters.tsx",
                   "@/components/store/menus/MenuHeader.tsx",
                   "@/components/store/menus/MenuItemCard.tsx",
                   "@/components/store/menus/MenuItemDialog.tsx",
                   "@/components/store/menus/MenuItemMarginPreview.tsx",
                   "@/components/store/menus/MenuItemModifierEditor.tsx",
                   "@/components/store/menus/MenuItemPricingFields.tsx",
                   "@/components/store/menus/MenuItemRecipePicker.tsx",
                   "@/components/store/menus/MenuSectionDialog.tsx",
                   "@/components/store/menus/MenuSectionEditor.tsx",
                   "@/components/store/menus/MenuSiteAvailability.tsx",
                   "@/components/store/menus/MenuTable.tsx",
                   "@/components/store/menus/MenuTabs.tsx",
                   "@/lib/server/store/menus/queries.ts",
                   "@/lib/validations/store/menu.ts",
                 ]

relatedFiles :   [
                   "@/app/store/actions/menu-actions.ts",
                   "@/components/store/menus/MenuItemDialog.tsx",
                   "@/components/store/menus/MenuItemModifierEditor.tsx",
                   "@/components/store/menus/MenuItemMarginPreview.tsx",
                 ]

imports :        [
                   "react",
                   "next/navigation",
                   "sonner",
                   "lucide-react",
                   "@/app/store/actions/menu-actions",
                   "@/components/ui/button",
                   "@/components/store/menus/MenuItemDialog",
                   "@/components/store/menus/MenuItemModifierEditor",
                   "@/components/store/menus/MenuItemMarginPreview",
                 ]

exports :        ["MenuItemCard", "MenuItemCardProps"]

useBy :          ["@/components/store/menus/MenuSectionEditor.tsx"]

userStories :    ["*en tant que professionnel je veux voir un article dans son menu"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✘false
*/

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Archive,
  ArrowDown,
  ArrowUp,
  Pencil,
  RotateCcw,
} from "lucide-react";

import {
  archiveMenuItem,
  restoreMenuItem,
} from "@/app/store/actions/menu-actions";
import { Button } from "@/components/ui/button";
import {
  MenuItemDialog,
  type MenuItemShape,
} from "@/components/store/menus/MenuItemDialog";
import { MenuItemModifierEditor } from "@/components/store/menus/MenuItemModifierEditor";
import { MenuItemMarginPreview } from "@/components/store/menus/MenuItemMarginPreview";

export type MenuItemCardProps = {
  readonly item: MenuItemShape & {
    readonly status?: "AVAILABLE" | "UNAVAILABLE" | "ARCHIVED";
    readonly modifierGroups?: ReadonlyArray<{
      readonly group?: { readonly id: string } | null;
    }>;
  };
  readonly sectionId: string;
  readonly brandId: string;
  readonly workspaceId: string;
  readonly index: number;
  readonly total: number;
  readonly onMoveUp: () => void;
  readonly onMoveDown: () => void;
};

const STATUS_BADGE: Record<string, string> = {
  AVAILABLE: "bg-emerald-50 text-emerald-700 border-emerald-200",
  UNAVAILABLE: "bg-amber-50 text-amber-700 border-amber-200",
  ARCHIVED: "bg-neutral-100 text-neutral-600 border-neutral-200",
};

export function MenuItemCard({
  item,
  sectionId,
  brandId,
  workspaceId,
  index,
  total,
  onMoveUp,
  onMoveDown,
}: MenuItemCardProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  const status = item.status ?? "AVAILABLE";
  const currentGroupIds = (item.modifierGroups ?? [])
    .map((mg) => mg.group?.id)
    .filter((v): v is string => Boolean(v));

  async function handleArchive() {
    setPending(true);
    try {
      const res = await archiveMenuItem({ menuItemId: item.id });
      if (res.ok) {
        toast.success("Article archivé");
        router.refresh();
      } else {
        toast.error(res.error);
      }
    } finally {
      setPending(false);
    }
  }

  async function handleRestore() {
    setPending(true);
    try {
      const res = await restoreMenuItem({ menuItemId: item.id });
      if (res.ok) {
        toast.success("Article restauré");
        router.refresh();
      } else {
        toast.error(res.error);
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <li className="rounded-xl border border-border/60 bg-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-foreground">
              {item.name}
            </span>
            <span
              className={`rounded-full border px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[status] ?? STATUS_BADGE.AVAILABLE}`}
            >
              {status === "AVAILABLE"
                ? "Disponible"
                : status === "UNAVAILABLE"
                  ? "Indisponible"
                  : "Archivé"}
            </span>
            {item.recipe ? (
              <span className="text-xs text-muted-foreground">
                · {item.recipe.title}
              </span>
            ) : (
              <span className="text-xs text-amber-700">
                · aucune recette liée
              </span>
            )}
          </div>
          {item.description ? (
            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
              {item.description}
            </p>
          ) : null}
        </div>

        <span className="shrink-0 text-base font-semibold tabular-nums text-foreground">
          {Number(item.sellingPrice).toFixed(2)} €
        </span>
      </div>

      <div className="mt-3">
        <MenuItemMarginPreview
          sellingPrice={item.sellingPrice}
          recipeMultiplier={item.recipeMultiplier}
          recipe={
            item.recipe
              ? {
                  estimatedCost: item.recipe.estimatedCost,
                  costStale: item.recipe.costStale,
                  yieldQuantity: item.recipe.yieldQuantity,
                }
              : null
          }
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label="Monter"
            onClick={onMoveUp}
            disabled={pending || index === 0}
          >
            <ArrowUp className="size-4" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label="Descendre"
            onClick={onMoveDown}
            disabled={pending || index === total - 1}
          >
            <ArrowDown className="size-4" aria-hidden="true" />
          </Button>
        </div>

        <div className="flex items-center gap-1">
          <MenuItemDialog
            mode="edit"
            sectionId={sectionId}
            brandId={brandId}
            workspaceId={workspaceId}
            item={item}
            trigger={
              <Button type="button" size="sm" variant="ghost">
                <Pencil className="size-4" aria-hidden="true" />
                Modifier
              </Button>
            }
          />
          <MenuItemModifierEditor
            menuItemId={item.id}
            itemName={item.name}
            workspaceId={workspaceId}
            currentGroupIds={currentGroupIds}
          />
          {status === "ARCHIVED" ? (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              aria-label="Restaurer l'article"
              onClick={handleRestore}
              disabled={pending}
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              Restaurer
            </Button>
          ) : (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              aria-label="Archiver l'article"
              onClick={handleArchive}
              disabled={pending}
            >
              <Archive className="size-4" aria-hidden="true" />
              Archiver
            </Button>
          )}
        </div>
      </div>
    </li>
  );
}

export default MenuItemCard;