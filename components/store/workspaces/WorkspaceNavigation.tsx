/*
path :           components/store/workspaces/WorkspaceNavigation.tsx
tag :            ["store", "workspace", "navigation", "menu", "server-component"]
projectId:       <MiamMiamListo>
type:            component
generic:         false

role:            Configuration et rendu de la navigation du Workspace.
                 Expose NAVIGATION_GROUPS (source de vérité des entrées) et
                 NavigationGroups (variantes sidebar verticale et mobile
                 horizontale).
                 [FIX] Ajout de l'entrée « Aide » dans le groupe
                 Administration (page /store/[workspaceSlug]/help
                 existait mais était orpheline).

flow:            NavigationGroups({ workspaceSlug, variant }) → basePath
                 /store/[workspaceSlug] → map sur NAVIGATION_GROUPS → rendu
                 vertical (sidebar) ou horizontal (mobile).

ecosystem:       Workspace = [
                   "@/app/store/[workspaceSlug]/layout.tsx",
                   "@/app/store/[workspaceSlug]/page.tsx",
                   "@/components/store/workspaces/StoreWorkspaceShell.tsx",
                   "@/components/store/workspaces/WorkspaceNavigation.tsx",
                   "@/components/store/workspaces/WorkspaceSidebar.tsx",
                   "@/components/store/workspaces/workspace-status.ts",
                   "@/lib/server/store/workspaces/queries.ts",
                   "@/lib/server/store/workspaces/runtime.ts",
                 ]
relatedFiles:    ["@/components/store/workspaces/WorkspaceSidebar.tsx",
                  "@/components/store/workspaces/StoreWorkspaceShell.tsx"]
imports:         ["next/link (Link)",
                  "lucide-react (ArrowLeftRight, ArrowUpRight, Boxes, ClipboardList, CookingPot, HelpCircle, LayoutDashboard, MapPin, Package, Settings2, Tags, Users, Warehouse, LucideIcon)"]
exports:         ["NAVIGATION_GROUPS", "NavigationGroups", "NavigationGroup", "NavigationItem"]

useBy:           ["@/components/store/workspaces/WorkspaceSidebar.tsx",
                  "@/components/store/workspaces/StoreWorkspaceShell.tsx"]

userStories:     ["*en tant que professionnel je veux retrouver les modules de gestion depuis toutes les pages",
                  "*en tant que professionnel je veux accéder aux marques, établissements et équipes depuis la navigation",
                  "*en tant que professionnel je veux une navigation responsive",
                  "*en tant que professionnel je veux accéder à l'aide depuis la navigation"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✘false
*/

import Link from "next/link";
import {
  ArrowLeftRight,
  ArrowUpRight,
  Boxes,
  ClipboardList,
  CookingPot,
  HelpCircle,
  LayoutDashboard,
  MapPin,
  Package,
  Settings2,
  Tags,
  Users,
  Warehouse,
  type LucideIcon,
} from "lucide-react";

export type NavigationItem = {
  readonly label: string;
  readonly href: string;
  readonly icon: LucideIcon;
};

export type NavigationGroup = {
  readonly label: string;
  readonly items: readonly NavigationItem[];
};

export const NAVIGATION_GROUPS: readonly NavigationGroup[] = [
  {
    label: "Général",
    items: [{ label: "Tableau de bord", href: "", icon: LayoutDashboard }],
  },
  {
    label: "Organisation",
    items: [
      { label: "Marques", href: "/brands", icon: Tags },
      { label: "Établissements", href: "/sites", icon: MapPin },
      { label: "Équipes", href: "/teams", icon: Users },
    ],
  },
  {
    label: "Catalogue",
    items: [
      { label: "Menus", href: "/menus", icon: ClipboardList },
      { label: "Ingrédients", href: "/ingredients", icon: Package },
      { label: "Recettes", href: "/recipes", icon: CookingPot },
      {
        label: "Groupes de modificateurs",
        href: "/modifier-groups",
        icon: Boxes,
      },
    ],
  },
  {
    label: "Gestion des stocks",
    items: [
      { label: "Vue du stock", href: "/stock", icon: Warehouse },
      { label: "Mouvements", href: "/stock/movements", icon: ArrowLeftRight },
    ],
  },
  {
    label: "Administration",
    items: [
      { label: "Paramètres", href: "/settings", icon: Settings2 },
      { label: "Aide", href: "/help", icon: HelpCircle },
    ],
  },
];

export function NavigationGroups({
  workspaceSlug,
  variant,
}: {
  readonly workspaceSlug: string;
  readonly variant: "sidebar" | "mobile";
}) {
  const basePath = `/store/${workspaceSlug}`;

  if (variant === "mobile") {
    return (
      <div className="flex min-w-max items-center gap-1">
        {NAVIGATION_GROUPS.flatMap((group) => group.items).map((item) => {
          const Icon = item.icon;
          const href = `${basePath}${item.href}`;
          return (
            <Link
              key={item.href}
              href={href}
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg px-3 text-xs font-semibold text-[#747B87] transition hover:bg-[#FFF0EC] hover:text-[#FF5A36] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A36]"
            >
              <Icon size={15} aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </div>
    );
  }

  return (
    <nav aria-label="Navigation principale" className="space-y-7">
      {NAVIGATION_GROUPS.map((group) => (
        <div key={group.label}>
          <p className="mb-3 px-3 text-[9px] font-bold uppercase tracking-[0.17em] text-white/35">
            {group.label}
          </p>
          <ul className="space-y-1">
            {group.items.map((item) => {
              const Icon = item.icon;
              const href = `${basePath}${item.href}`;
              return (
                <li key={item.href}>
                  <Link
                    href={href}
                    className="group flex min-w-0 items-center gap-3 rounded-xl px-3 py-3 text-[12px] font-semibold text-white/65 transition-all hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A36]"
                  >
                    <Icon
                      size={18}
                      className="shrink-0 text-white/50 transition-colors group-hover:text-[#FF8065]"
                      aria-hidden="true"
                    />
                    <span className="min-w-0 flex-1 truncate">
                      {item.label}
                    </span>
                    <ArrowUpRight
                      size={13}
                      className="shrink-0 opacity-0 transition-opacity group-hover:opacity-70"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}