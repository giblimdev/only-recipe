/*
path :           components/layout/nav.ts
tag :            ["layout", "navigation", "nav", "config"]
projectId :      <MiamMiamListo>
type :           config
generic :        true

role :           Source de vérité de la navigation publique provisoire.
                 Expose NAV_ITEMS (liens top-level) et NAV_GROUPS
                 (regroupement optionnel). Utilisé par NavHeader.
                 Les liens workspace (/store/[workspaceSlug]/...) vivent
                 dans WorkspaceNavigation.tsx — pas ici.

flow :           NAV_ITEMS consommé par NavHeader (desktop + mobile).

ecosystem :      Layout = [
                   "@/components/layout/header/Header.tsx",
                   "@/components/layout/header/Logo.tsx",
                   "@/components/layout/header/SelectLang.tsx",
                   "@/components/layout/header/UserMenu.tsx",
                   "@/components/layout/nav.ts",
                   "@/components/layout/NavHeader.tsx",
                 ]

relatedFiles :   [
                   "@/components/layout/NavHeader.tsx",
                   "@/components/layout/header/Header.tsx",
                 ]

imports :        []

exports :        ["NAV_ITEMS", "NAV_GROUPS", "NavItem", "NavGroup"]

useBy :          ["@/components/layout/NavHeader.tsx"]

userStories :    ["*en tant qu'utilisateur je veux accéder aux sections publiques depuis la navigation"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✘false
*/

export type NavItem = {
  readonly label: string;
  readonly href: string;
  readonly description?: string;
};

export type NavGroup = {
  readonly label: string;
  readonly items: readonly NavItem[];
};

/**
 * Liens top-level provisoires.
 * À terme, remplacer par une nav contextuelle (auth, rôle, workspace).
 */
export const NAV_ITEMS: readonly NavItem[] = [
  { label: "Accueil", href: "/", description: "Page d'accueil" },
  { label: "Store", href: "/store", description: "Espaces professionnels" },
  { label: "Admin", href: "/admin", description: "Administration plateforme" },
  { label: "Help", href: "/help", description: "Aide et documentation" },
  { label: "Dev", href: "/dev", description: "Outils de développement" },
  { label: "Genesis", href: "/genesis", description: "Générateur de scripts" },
];

/**
 * Regroupement optionnel (pour un futur menu déroulant ou une sidebar).
 * Non utilisé par NavHeader aujourd'hui — conservé pour extension.
 */
export const NAV_GROUPS: readonly NavGroup[] = [
  {
    label: "Public",
    items: [
      { label: "Accueil", href: "/" },
      { label: "Help", href: "/help" },
    ],
  },
  {
    label: "Professionnel",
    items: [
      { label: "Store", href: "/store" },
      { label: "Admin", href: "/admin" },
    ],
  },
  {
    label: "Interne",
    items: [
      { label: "Dev", href: "/dev" },
      { label: "Genesis", href: "/genesis" },
    ],
  },
];