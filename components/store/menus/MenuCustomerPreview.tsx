/*
path :           components/store/menus/MenuCustomerPreview.tsx
tag :            ["store", "menu", "preview", "customer"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Aperçu client du menu. Rendu statique (server-safe) :
                 nom du menu + description, sections (accordéon non
                 interactif ou cartes), articles avec nom, description,
                 prix TTC, badges alimentaires, groupes d'options et
                 leurs modifiers (prix + delta).

flow :           menu → sections triées → items triés → rendu.

ecosystem :      Menu = [ ... identique à menus/page.tsx ... ]

relatedFiles :   ["@/components/store/menus/MenuTabs.tsx"]

imports :        []

exports :        ["MenuCustomerPreview", "MenuCustomerPreviewProps"]

useBy :          ["@/components/store/menus/MenuTabs.tsx"]

userStories :    ["*en tant que professionnel je veux prévisualiser mon menu comme un client"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

type PreviewItem = {
  readonly id: string;
  readonly name: string;
  readonly description: string | null;
  readonly sellingPrice: number | string;
  readonly isVegetarian?: boolean;
  readonly isVegan?: boolean;
  readonly isSpicy?: boolean;
  readonly isGlutenFree?: boolean;
  readonly isAlcoholic?: boolean;
  readonly displayOrder: number;
  readonly status?: "AVAILABLE" | "UNAVAILABLE" | "ARCHIVED";
  readonly modifierGroups?: ReadonlyArray<{
    readonly group?: {
      readonly id: string;
      readonly name: string;
      readonly minSelect: number;
      readonly maxSelect: number;
      readonly modifiers?: ReadonlyArray<{
        readonly id: string;
        readonly name: string;
        readonly priceDelta: number | string;
      }>;
    } | null;
  }>;
};

type PreviewSection = {
  readonly id: string;
  readonly name: string;
  readonly description: string | null;
  readonly displayOrder: number;
  readonly isActive?: boolean;
  readonly items?: readonly PreviewItem[];
};

type PreviewMenu = {
  readonly name: string;
  readonly description: string | null;
  readonly sections?: readonly PreviewSection[];
};

export type MenuCustomerPreviewProps = {
  readonly menu: PreviewMenu;
};

const BADGE_LABELS: ReadonlyArray<{
  readonly key: keyof Pick<
    PreviewItem,
    "isVegetarian" | "isVegan" | "isSpicy" | "isGlutenFree" | "isAlcoholic"
  >;
  readonly label: string;
}> = [
  { key: "isVegetarian", label: "Végé" },
  { key: "isVegan", label: "Vegan" },
  { key: "isSpicy", label: "Épicé" },
  { key: "isGlutenFree", label: "Sans gluten" },
  { key: "isAlcoholic", label: "Alcool" },
];

export function MenuCustomerPreview({ menu }: MenuCustomerPreviewProps) {
  const sections = (menu.sections ?? [])
    .slice()
    .filter((s) => s.isActive !== false)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {menu.name}
        </h1>
        {menu.description ? (
          <p className="text-sm text-muted-foreground">{menu.description}</p>
        ) : null}
      </header>

      {sections.length === 0 ? (
        <div className="rounded-2xl border border-border/60 bg-card p-8 text-center">
          <p className="text-sm text-muted-foreground">
            Ce menu ne contient aucune section active.
          </p>
        </div>
      ) : (
        sections.map((section) => {
          const items = (section.items ?? [])
            .slice()
            .filter((it) => (it.status ?? "AVAILABLE") === "AVAILABLE")
            .sort((a, b) => a.displayOrder - b.displayOrder);

          return (
            <section key={section.id} className="space-y-3">
              <header>
                <h2 className="text-lg font-semibold text-foreground">
                  {section.name}
                </h2>
                {section.description ? (
                  <p className="text-xs text-muted-foreground">
                    {section.description}
                  </p>
                ) : null}
              </header>

              {items.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Aucun article disponible dans cette section.
                </p>
              ) : (
                <ul className="space-y-3">
                  {items.map((item) => (
                    <li
                      key={item.id}
                      className="rounded-xl border border-border/60 bg-card p-4"
                    >
                      <div className="flex items-baseline justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-foreground">
                            {item.name}
                          </h3>
                          {item.description ? (
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {item.description}
                            </p>
                          ) : null}
                        </div>
                        <span className="shrink-0 text-base font-semibold tabular-nums text-foreground">
                          {Number(item.sellingPrice).toFixed(2)} €
                        </span>
                      </div>

                      <div className="mt-2 flex flex-wrap gap-1">
                        {BADGE_LABELS.map(({ key, label }) =>
                          item[key] ? (
                            <span
                              key={key}
                              className="rounded-full border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-[10px] font-medium text-neutral-700"
                            >
                              {label}
                            </span>
                          ) : null,
                        )}
                      </div>

                      {(item.modifierGroups ?? []).length > 0 ? (
                        <div className="mt-3 space-y-2 border-t border-border/40 pt-2">
                          {(item.modifierGroups ?? []).map((mg) =>
                            mg.group ? (
                              <div key={mg.group.id} className="space-y-1">
                                <p className="text-xs font-medium text-foreground">
                                  {mg.group.name}
                                  <span className="ml-1 font-normal text-muted-foreground">
                                    ({mg.group.minSelect}–{mg.group.maxSelect})
                                  </span>
                                </p>
                                {mg.group.modifiers &&
                                mg.group.modifiers.length > 0 ? (
                                  <ul className="space-y-0.5 text-xs text-muted-foreground">
                                    {mg.group.modifiers.map((mod) => (
                                      <li
                                        key={mod.id}
                                        className="flex justify-between"
                                      >
                                        <span>{mod.name}</span>
                                        <span className="tabular-nums">
                                          {Number(mod.priceDelta) > 0
                                            ? `+${Number(mod.priceDelta).toFixed(2)} €`
                                            : "—"}
                                        </span>
                                      </li>
                                    ))}
                                  </ul>
                                ) : null}
                              </div>
                            ) : null,
                          )}
                        </div>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })
      )}
    </article>
  );
}

export default MenuCustomerPreview;
/*MenuCustomerPreview.tsx — ✅ fonctionnel, 2 manques mineurs
Correct
Filtre sections.isActive !== false + items.status === "AVAILABLE". ✅

Tri par displayOrder. ✅

Badges alimentaires (Végé, Vegan, Épicé, Sans gluten, Alcool). ✅

Groupes d'options : nom, minSelect–maxSelect, modifiers avec priceDelta. ✅

États vides : "aucune section active", "aucun article disponible dans cette section". ✅

Server-safe (pas de directive, pas de state). ✅

Mobile first (max-w-3xl, flex-wrap, tabular-nums). ✅

Manques
#	Manque	Impact
1	N'affiche pas les siteOverrides (isAvailable, priceOverride, unavailableUntil). Le schéma MenuItem a ces overrides par site ; un article peut être UNAVAILABLE pour un site donné via SiteMenuItem. Or MenuCustomerPreview ne les lit pas → un article indisponible sur le site sélectionné apparaît quand même.	Si tu veux une preview par site fidèle au client, manquant. Mais MenuCustomerPreview est rendu depuis MenuTabs qui ne passe pas de siteId — donc c'est une preview générique sans site. Décision : ajouter siteId? en prop + filtrer les overrides, ou laisser générique.
2	Pas de imageUrl affichée (l'article a un champ imageUrl en DB). Le composant ne l'affiche pas.	Si tu veux une preview avec images, manquant.
3	recipe non affichée (nom de la recette liée). Ce n'est pas forcément voulu — une preview client n'affiche pas la recette interne. OK si voulu.	OK.
Verdict : MenuCustomerPreview est fonctionnel pour une preview générique (sans site). Les manques (siteOverrides, imageUrl) sont des enrichissements à décider. Dis-moi si tu veux une preview par site (avec siteId + overrides).

 */
