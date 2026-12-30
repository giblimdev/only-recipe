/*
path :           components/store/sites/SiteTable.tsx
tag :            ["store", "sites", "table", "list", "presentation"]
projectId:       <MiamMiamListo>
type :           component
generic:         false

role:            Table de présentation des établissements. Affiche un état vide
                 si aucun site, sinon un tableau (nom, adresse, marques,
                 compteurs commandes/stock conditionnels à
                 showOperationalCounts, disponibilité + temps de préparation) et
                 l'action SiteDialog si canManage. Composant de présentation
                 sans logique métier.

flow:            SiteTable → si items vide : état vide → sinon rendu thead +
                 tbody (map sur items) → colonnes commandes/stock selon
                 showOperationalCounts → actions selon canManage.

ecosystem:       Site = [
                   "@/app/store/[workspaceSlug]/sites/page.tsx",
                   "@/app/store/actions/site-actions.ts",
                   "@/components/store/sites/SiteDialog.tsx",
                   "@/components/store/sites/SiteTable.tsx",
                   "@/lib/server/store/workspaces/organization.ts",
                 ]
relatedFiles:    ["@/components/store/sites/SiteDialog.tsx"]
imports:         ["@/components/store/sites/SiteDialog (SiteDialog)"]
exports:         ["SiteTable"]

useBy:           ["@/app/store/[workspaceSlug]/sites/page.tsx"]

userStories:     ["*en tant que membre je veux voir la liste des établissements de mon workspace"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import { SiteDialog } from "@/components/store/sites/SiteDialog";

type SiteRow = {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly address: string | null;
  readonly city: string | null;
  readonly postalCode: string | null;
  readonly country: string | null;
  readonly phone: string | null;
  readonly email: string | null;
  readonly acceptingOrders: boolean;
  readonly avgPrepMinutes: number;
  readonly status: "ACTIVE" | "INACTIVE" | "CLOSED";
  readonly brands: readonly {
    readonly brand: { readonly id: string; readonly name: string };
  }[];
  readonly _count: {
    readonly stocks: number;
    readonly orders: number;
    readonly reviews: number;
  };
};

export function SiteTable({
  items,
  workspaceId,
  canManage,
  showOperationalCounts,
}: {
  readonly items: readonly SiteRow[];
  readonly workspaceId: string;
  readonly canManage: boolean;
  readonly showOperationalCounts: boolean;
}) {
  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
        <p className="text-sm font-semibold">
          Aucun établissement accessible
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Les établissements associés aux marques de votre périmètre
          apparaîtront ici.
        </p>
      </div>
    );
  }
  return (
    <div className="overflow-x-auto rounded-2xl border border-border/70 bg-card">
      <table className="w-full text-sm">
        <thead className="border-b bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
          <tr>
            <th className="px-4 py-3">Établissement</th>
            <th className="px-4 py-3">Marques</th>
            {showOperationalCounts ? (
              <>
                <th className="px-4 py-3">Commandes</th>
                <th className="px-4 py-3">Stock</th>
              </>
            ) : null}
            <th className="px-4 py-3">Disponibilité</th>
            {canManage ? (
              <th className="px-4 py-3 text-right">Actions</th>
            ) : null}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/50">
          {items.map((site) => (
            <tr key={site.id} className="hover:bg-muted/20">
              <td className="px-4 py-3">
                <p className="font-semibold">{site.name}</p>
                <p className="text-xs text-muted-foreground">
                  {[site.address, site.postalCode, site.city, site.country]
                    .filter(Boolean)
                    .join(", ") || `/${site.slug}`}
                </p>
              </td>
              <td className="px-4 py-3">
                <div className="flex max-w-[260px] flex-wrap gap-1">
                  {site.brands.length ? (
                    site.brands.map(({ brand }) => (
                      <span
                        key={brand.id}
                        className="rounded-full bg-muted px-2 py-1 text-xs"
                      >
                        {brand.name}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      Aucune
                    </span>
                  )}
                </div>
              </td>
              {showOperationalCounts ? (
                <>
                  <td className="px-4 py-3 tabular-nums">
                    {site._count.orders}
                  </td>
                  <td className="px-4 py-3 tabular-nums">
                    {site._count.stocks}
                  </td>
                </>
              ) : null}
              <td className="px-4 py-3">
                <div className="space-y-1">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                      site.acceptingOrders && site.status === "ACTIVE"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {site.status === "CLOSED"
                      ? "Fermé"
                      : site.status === "INACTIVE"
                        ? "Inactif"
                        : site.acceptingOrders
                          ? "Commandes activées"
                          : "En pause"}
                  </span>
                  <p className="text-xs text-muted-foreground">
                    Préparation : {site.avgPrepMinutes} min
                  </p>
                </div>
              </td>
              {canManage ? (
                <td className="px-4 py-3 text-right">
                  <SiteDialog workspaceId={workspaceId} site={site} />
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}