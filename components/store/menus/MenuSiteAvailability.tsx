/*
path :           components/store/menus/MenuSiteAvailability.tsx
tag :            ["store", "menu", "site", "availability", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Affectation aux sites avec SiteMenuItem (disponibilité
                 et priceOverride). Pour chaque site lié à la brand,
                 affiche la liste des items du menu avec :
                 - toggle isAvailable
                 - input priceOverride (optionnel)
                 - bouton "Enregistrer" par ligne → upsertSiteMenuItem

                 Charge les sites via listSitesForMenu. Les overrides
                 existants sont lus depuis menu.items[].siteOverrides.
                 [FIX] res.data ?? [] + res.data[0] → sites[0].
                 [FIX] setLoading(true) retiré de l'effect (React 19 :
                 setState synchrone dans useEffect interdit). loading
                 est initialisé à true dans useState.

flow :           mount → listSitesForMenu(workspaceId, brandId) →
                 select site → items du menu avec overrides courants →
                 toggle/override → upsertSiteMenuItem par ligne →
                 refresh.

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
                   "@/app/store/actions/menu-picker-actions.ts",
                 ]

imports :        [
                   "react",
                   "next/navigation",
                   "sonner",
                   "@/app/store/actions/menu-actions",
                   "@/app/store/actions/menu-picker-actions",
                   "@/components/ui/button",
                 ]

exports :        [
                   "MenuSiteAvailability",
                   "MenuSiteAvailabilityProps",
                 ]

useBy :          ["@/components/store/menus/MenuTabs.tsx"]

userStories :    ["*en tant que professionnel je veux définir la disponibilité du menu par site"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✘false
*/

"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { upsertSiteMenuItem } from "@/app/store/actions/menu-actions";
import {
  listSitesForMenu,
  type PickerSiteForMenu,
} from "@/app/store/actions/menu-picker-actions";
import { Button } from "@/components/ui/button";

type Override = {
  readonly siteId: string;
  readonly isAvailable: boolean;
  readonly priceOverride: number | string | null;
};

type MenuItemForAvailability = {
  readonly id: string;
  readonly name: string;
  readonly sellingPrice: number | string;
  readonly siteOverrides?: readonly Override[];
};

type SectionForAvailability = {
  readonly id: string;
  readonly name: string;
  readonly items?: readonly MenuItemForAvailability[];
};

type MenuForAvailability = {
  readonly id: string;
  readonly workspaceId: string;
  readonly brandId: string;
  readonly sections?: readonly SectionForAvailability[];
};

export type MenuSiteAvailabilityProps = {
  readonly menu: MenuForAvailability;
  readonly workspaceSlug: string;
};

const FIELD_CLASS =
  "h-9 w-full rounded-lg border border-border bg-card px-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

export function MenuSiteAvailability({
  menu,
  workspaceSlug: _workspaceSlug,
}: MenuSiteAvailabilityProps) {
  const router = useRouter();
  const [sites, setSites] = useState<PickerSiteForMenu[]>([]);
  const [loading, setLoading] = useState(true);
  const [siteId, setSiteId] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let cancelled = false;

    listSitesForMenu(menu.workspaceId, menu.brandId)
      .then((res) => {
        if (cancelled) return;
        if (res.ok) {
          const list = res.data ?? [];
          setSites(list);
          if (list[0]) setSiteId(list[0].id);
        } else {
          setSites([]);
          toast.error(res.error);
        }
      })
      .catch(() => {
        if (!cancelled) setSites([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [menu.workspaceId, menu.brandId]);

  const items = useMemo(() => {
    const flat: Array<
      MenuItemForAvailability & { readonly sectionName: string }
    > = [];
    for (const s of menu.sections ?? []) {
      for (const it of s.items ?? []) {
        flat.push({ ...it, sectionName: s.name });
      }
    }
    return flat;
  }, [menu.sections]);

  if (loading) {
    return (
      <div className="rounded-2xl border border-border/60 bg-card p-8 text-center">
        <p className="text-sm text-muted-foreground">Chargement des sites…</p>
      </div>
    );
  }

  if (sites.length === 0) {
    return (
      <div className="rounded-2xl border border-border/60 bg-card p-8 text-center">
        <p className="text-sm text-muted-foreground">
          Aucun site actif n&apos;est lié à cette enseigne. Ajoutez un site
          depuis l&apos;enseigne d&apos;abord.
        </p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-border/60 bg-card p-8 text-center">
        <p className="text-sm text-muted-foreground">
          Ce menu ne contient aucun article. Ajoutez-en depuis l&apos;onglet
          Éditeur.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <label
            htmlFor="site-availability"
            className="text-sm font-medium text-foreground"
          >
            Site
          </label>
          <select
            id="site-availability"
            value={siteId}
            onChange={(e) => setSiteId(e.target.value)}
            disabled={pending}
            className={FIELD_CLASS}
          >
            {sites.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      </header>

      <ul className="space-y-2">
        {items.map((it) => (
          <SiteItemRow
            key={`${it.id}-${siteId}`}
            item={it}
            siteId={siteId}
            pending={pending}
            onSave={async (isAvailable, priceOverride) => {
              setPending(true);
              try {
                const res = await upsertSiteMenuItem({
                  siteId,
                  menuItemId: it.id,
                  isAvailable,
                  priceOverride,
                });
                if (res.ok) {
                  toast.success("Disponibilité mise à jour");
                  router.refresh();
                } else {
                  toast.error(res.error);
                }
              } finally {
                setPending(false);
              }
            }}
          />
        ))}
      </ul>
    </div>
  );
}

function SiteItemRow({
  item,
  siteId,
  pending,
  onSave,
}: {
  readonly item: MenuItemForAvailability & {
    readonly sectionName: string;
  };
  readonly siteId: string;
  readonly pending: boolean;
  readonly onSave: (isAvailable: boolean, priceOverride: number | null) => void;
}) {
  const existing = item.siteOverrides?.find((o) => o.siteId === siteId);
  const [isAvailable, setIsAvailable] = useState(existing?.isAvailable ?? true);
  const [priceOverride, setPriceOverride] = useState(
    existing?.priceOverride != null ? String(existing.priceOverride) : "",
  );

  const parsedOverride =
    priceOverride.trim() === "" ? null : Number(priceOverride);
  const overrideInvalid =
    parsedOverride != null &&
    (!Number.isFinite(parsedOverride) || parsedOverride < 0);

  return (
    <li className="rounded-xl border border-border/60 bg-card p-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-foreground">
            {item.name}
          </p>
          <p className="text-xs text-muted-foreground">
            {item.sectionName} · {Number(item.sellingPrice).toFixed(2)} €
          </p>
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={isAvailable}
            onChange={(e) => setIsAvailable(e.target.checked)}
            disabled={pending}
            className="size-4 rounded border-border"
          />
          Disponible
        </label>

        <div className="flex items-center gap-2">
          <input
            type="number"
            step="0.01"
            min={0}
            value={priceOverride}
            onChange={(e) => setPriceOverride(e.target.value)}
            placeholder="Prix override"
            disabled={pending}
            aria-invalid={overrideInvalid}
            aria-label={`Prix override pour ${item.name}`}
            className={`${FIELD_CLASS} w-32`}
          />
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => onSave(isAvailable, parsedOverride)}
            disabled={pending || overrideInvalid}
          >
            Enregistrer
          </Button>
        </div>
      </div>
      {overrideInvalid ? (
        <p role="alert" className="mt-1 text-xs text-rose-700">
          Prix override invalide.
        </p>
      ) : null}
    </li>
  );
}

export default MenuSiteAvailability;
