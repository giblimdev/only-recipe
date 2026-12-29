/*
path :           data/nav.ts
tag :            ["data", "navigation", "routes", "rbac", "icons", "multi-level"]
projectId :      <UltimateBaseApp>
type :           data

role :           Définit l'arbre de navigation complet.
                 Chaque item peut avoir :
                 - label       : texte affiché
                 - href        : route (optionnel si l'item a des enfants)
                 - icon        : nom d'icône Lucide (string, mappé dans NavIcon)
                 - roles       : rôles autorisés (défaut: ["user"])
                 - children    : sous-items (récursif, multi-niveaux)
                 - external    : ouvre dans un nouvel onglet
                 - badge       : texte court (ex. "New", "Beta")
                 - exact       : true = match exact (utile pour "/")

                 Hiérarchie des rôles :
                 - "public"     : tout le monde (connecté ou non)
                 - "user"       : utilisateur connecté (défaut)
                 - "customer"   : client
                 - "restaurant" : restaurateur (OWNER/ADMIN/MEMBER)
                 - "courier"    : livreur
                 - "platform"   : plateforme (SUPPORT/FINANCE)
                 - "admin"      : super admin plateforme

                 Un item est visible si l'utilisateur possède AU MOINS
                 un des rôles listés.

flow :           AppHeader → useSession → resolveNavRoles → getNavItemsForRole
                 → Nav (desktop) / MobileNav (mobile) → NavIcon (mapping)
*/

export type NavRole =
  | "public"
  | "user"
  | "customer"
  | "restaurant"
  | "courier"
  | "platform"
  | "admin";

export type NavIconName =
  | "Home"
  | "UtensilsCrossed"
  | "Search"
  | "ChefHat"
  | "ShoppingCart"
  | "Package"
  | "Store"
  | "Truck"
  | "Bike"
  | "Wallet"
  | "Settings"
  | "User"
  | "Users"
  | "LayoutDashboard"
  | "BarChart3"
  | "Shield"
  | "FileText"
  | "Ticket"
  | "Bell"
  | "Heart"
  | "MapPin"
  | "Clock"
  | "Star"
  | "Tag"
  | "Percent"
  | "Receipt"
  | "CreditCard"
  | "Globe"
  | "Palette";

export type NavItem = {
  label: string;
  href?: string;
  icon?: NavIconName;
  roles?: NavRole[];
  children?: NavItem[];
  external?: boolean;
  badge?: string;
  exact?: boolean;
};

export const navItems: NavItem[] = [
  // ============================================================
  // PUBLIC
  // ============================================================
  {
    label: "Accueil",
    href: "/",
    icon: "Home",
    roles: ["public"],
    exact: true,
  },
  {
    label: "dev",
    href: "/dev",
    icon: "Home",
    roles: ["public"],
    exact: true,
  },
  {
    label: "Genesis",
    href: "/genesis",
    icon: "Home",
    roles: ["public"],
    exact: true,
  },
  {
    label: "Restaurants",
    href: "/restaurants",
    icon: "UtensilsCrossed",
    roles: ["public"],
  },
  {
    label: "Recherche",
    href: "/search",
    icon: "Search",
    roles: ["public"],
  },
  {
    label: "Cuisines",
    href: "/cuisines",
    icon: "ChefHat",
    roles: ["public"],
  },

  // ============================================================
  // RESTAURATEUR
  // ============================================================
  {
    label: "Restaurant",
    icon: "Store",
    roles: ["restaurant"],
    children: [
      {
        label: "Dashboard",
        href: "/restaurant/dashboard",
        icon: "LayoutDashboard",
      },
      {
        label: "Commandes",
        icon: "Package",
        children: [
          { label: "Liste", href: "/restaurant/orders", icon: "FileText" },
          { label: "Écran cuisine", href: "/restaurant/orders/board", icon: "ChefHat" },
          { label: "Archives", href: "/restaurant/orders/archive", icon: "Clock" },
          { label: "Litiges", href: "/restaurant/orders/disputes", icon: "Ticket" },
        ],
      },
      {
        label: "Carte",
        icon: "UtensilsCrossed",
        children: [
          { label: "Menus", href: "/restaurant/menus", icon: "FileText" },
          { label: "Groupes d'options", href: "/restaurant/modifier-groups", icon: "Tag" },
        ],
      },
      {
        label: "Catalogue",
        icon: "Package",
        children: [
          { label: "Ingrédients", href: "/restaurant/ingredients", icon: "Package" },
          { label: "Catégories", href: "/restaurant/ingredient-categories", icon: "Tag" },
          { label: "Recettes", href: "/restaurant/recipes", icon: "ChefHat" },
        ],
      },
      {
        label: "Stock",
        icon: "Package",
        children: [
          { label: "Niveaux", href: "/restaurant/stock", icon: "Package" },
          { label: "Mouvements", href: "/restaurant/stock/movements", icon: "FileText" },
          { label: "Réservations", href: "/restaurant/stock/reservations", icon: "Clock" },
          { label: "Inventaire", href: "/restaurant/stock/inventory", icon: "FileText" },
          { label: "Alertes", href: "/restaurant/stock/alerts", icon: "Bell" },
        ],
      },
      {
        label: "Établissement",
        icon: "Store",
        children: [
          { label: "Marques", href: "/restaurant/brands", icon: "Tag" },
          { label: "Sites", href: "/restaurant/sites", icon: "MapPin" },
        ],
      },
      {
        label: "Équipe",
        icon: "Users",
        children: [
          { label: "Membres", href: "/restaurant/members", icon: "Users" },
          { label: "Équipes", href: "/restaurant/teams", icon: "Users" },
          { label: "Invitations", href: "/restaurant/members/invitations", icon: "Ticket" },
        ],
      },
      {
        label: "Promotions",
        href: "/restaurant/promotions",
        icon: "Percent",
      },
      {
        label: "Finance",
        icon: "Wallet",
        children: [
          { label: "Vue d'ensemble", href: "/restaurant/finance", icon: "Wallet" },
          { label: "Reversements", href: "/restaurant/finance/payouts", icon: "CreditCard" },
          { label: "Grand livre", href: "/restaurant/finance/ledger", icon: "Receipt" },
          { label: "Factures", href: "/restaurant/finance/invoices", icon: "FileText" },
        ],
      },
      {
        label: "Avis",
        href: "/restaurant/reviews",
        icon: "Star",
      },
      {
        label: "Paramètres",
        icon: "Settings",
        children: [
          { label: "Workspace", href: "/restaurant/settings", icon: "Settings" },
          { label: "Apparence", href: "/restaurant/settings/appearance", icon: "Palette" },
          { label: "Facturation", href: "/restaurant/settings/billing", icon: "CreditCard" },
          { label: "Notifications", href: "/restaurant/settings/notifications", icon: "Bell" },
          { label: "Sécurité", href: "/restaurant/settings/security", icon: "Shield" },
          { label: "Intégrations", href: "/restaurant/settings/integrations", icon: "Globe" },
        ],
      },
    ],
  },

  // ============================================================
  // LIVREUR
  // ============================================================
  {
    label: "Livreur",
    icon: "Bike",
    roles: ["courier"],
    children: [
      {
        label: "Dashboard",
        href: "/courier",
        icon: "LayoutDashboard",
        exact: true,
      },
      {
        label: "Offres",
        href: "/courier/offers",
        icon: "Bike",
        badge: "New",
      },
      {
        label: "Courses",
        icon: "Truck",
        children: [
          { label: "En cours", href: "/courier/deliveries", icon: "Truck" },
          { label: "Historique", href: "/courier/history", icon: "Clock" },
        ],
      },
      {
        label: "Gains",
        icon: "Wallet",
        children: [
          { label: "Vue d'ensemble", href: "/courier/earnings", icon: "Wallet" },
          { label: "Virements", href: "/courier/earnings/payouts", icon: "CreditCard" },
        ],
      },
      {
        label: "Documents",
        href: "/courier/documents",
        icon: "FileText",
      },
      {
        label: "Profil",
        href: "/courier/profile",
        icon: "User",
      },
      {
        label: "Paramètres",
        href: "/courier/settings",
        icon: "Settings",
      },
      {
        label: "Support",
        href: "/courier/support",
        icon: "Ticket",
      },
    ],
  },

  // ============================================================
  // PLATEFORME
  // ============================================================
  {
    label: "Plateforme",
    icon: "Shield",
    roles: ["platform", "admin"],
    children: [
      {
        label: "Dashboard",
        href: "/platform/dashboard",
        icon: "LayoutDashboard",
      },
      {
        label: "Analytics",
        icon: "BarChart3",
        children: [
          { label: "Vue d'ensemble", href: "/platform/analytics", icon: "BarChart3" },
          { label: "Revenus", href: "/platform/analytics/revenue", icon: "Wallet" },
          { label: "Commandes", href: "/platform/analytics/orders", icon: "Package" },
        ],
      },
      {
        label: "Workspaces",
        icon: "Store",
        children: [
          { label: "Liste", href: "/platform/workspaces", icon: "Store" },
          { label: "En attente", href: "/platform/workspaces/pending", icon: "Clock" },
        ],
      },
      {
        label: "Livreurs",
        icon: "Bike",
        children: [
          { label: "Liste", href: "/platform/couriers", icon: "Bike" },
          { label: "En attente", href: "/platform/couriers/pending", icon: "Clock" },
          { label: "Documents", href: "/platform/couriers/documents", icon: "FileText" },
          { label: "En ligne", href: "/platform/couriers/active", icon: "Globe" },
        ],
      },
      {
        label: "Commandes",
        icon: "Package",
        children: [
          { label: "Liste", href: "/platform/orders", icon: "FileText" },
          { label: "Litiges", href: "/platform/orders/disputes", icon: "Ticket" },
          { label: "Annulées", href: "/platform/orders/cancelled", icon: "Clock" },
        ],
      },
      {
        label: "Finance",
        icon: "Wallet",
        children: [
          { label: "Paiements", href: "/platform/payments", icon: "CreditCard" },
          { label: "Reversements", href: "/platform/payouts", icon: "Wallet" },
          { label: "Grand livre", href: "/platform/ledger", icon: "Receipt" },
          { label: "Remboursements", href: "/platform/refunds", icon: "Receipt" },
          { label: "Webhooks", href: "/platform/webhooks", icon: "Globe" },
        ],
      },
      {
        label: "Promotions",
        href: "/platform/promotions",
        icon: "Percent",
      },
      {
        label: "Support",
        href: "/platform/support",
        icon: "Ticket",
      },
      {
        label: "Audit",
        href: "/platform/audit",
        icon: "Shield",
      },
      {
        label: "Utilisateurs",
        href: "/platform/users",
        icon: "Users",
      },
      {
        label: "Notifications",
        href: "/platform/notifications",
        icon: "Bell",
      },
      {
        label: "Paramètres",
        icon: "Settings",
        children: [
          { label: "Général", href: "/platform/settings", icon: "Settings" },
          { label: "Feature flags", href: "/platform/settings/features", icon: "Globe" },
          { label: "Emails", href: "/platform/settings/email-templates", icon: "FileText" },
          { label: "TVA", href: "/platform/settings/taxes", icon: "Receipt" },
        ],
      },
    ],
  },
];
/*
  // ============================================================
  // CLIENT
  // ============================================================
  {
    label: "Mon compte",
    icon: "User",
    roles: ["customer", "user"],
    children: [
      { label: "Profil", href: "/account/profile", icon: "User" },
      { label: "Commandes", href: "/account/orders", icon: "Package" },
      { label: "Adresses", href: "/account/addresses", icon: "MapPin" },
      { label: "Favoris", href: "/account/favorites", icon: "Heart" },
      { label: "Promotions", href: "/account/promotions", icon: "Percent" },
      { label: "Notifications", href: "/account/notifications", icon: "Bell" },
      { label: "Support", href: "/account/support", icon: "Ticket" },
      { label: "Paramètres", href: "/account/settings", icon: "Settings" },
    ],
  },
*/





/* ============================================================
   FILTRAGE PAR RÔLE
   ============================================================ */

/**
 * Filtre récursivement les items selon les rôles de l'utilisateur.
 * Un item est conservé si :
 * - il a au moins un rôle en commun avec `userRoles`, OU
 * - il a des enfants qui passent le filtre (on garde le parent comme conteneur).
 * Les items sans `roles` héritent du rôle par défaut ["user"].
 */
export function getNavItemsForRole(userRoles: NavRole[]): NavItem[] {
  const roles: NavRole[] = userRoles.length > 0 ? userRoles : ["user"];

  function filter(items: NavItem[]): NavItem[] {
    return items
      .map((item) => {
        const itemRoles: NavRole[] = item.roles ?? ["user"];
        const hasAccess = itemRoles.some((r) => roles.includes(r));

        if (item.children) {
          const filteredChildren = filter(item.children);
          if (hasAccess && filteredChildren.length > 0) {
            return { ...item, children: filteredChildren };
          }
          // Si l'utilisateur n'a pas accès mais les enfants oui, on garde
          // le parent comme conteneur (sans href).
          if (filteredChildren.length > 0) {
            return { ...item, href: undefined, children: filteredChildren };
          }
          return null;
        }

        return hasAccess ? item : null;
      })
      .filter((item): item is NavItem => item !== null);
  }

  return filter(navItems);
}

/* ============================================================
   HELPERS
   ============================================================ */

/**
 * Aplatit l'arbre de navigation en une liste de feuilles (items avec href).
 * Utile pour la recherche, les tests, ou générer un sitemap.
 */
export function flattenNav(items: NavItem[] = navItems): NavItem[] {
  const result: NavItem[] = [];
  function walk(list: NavItem[]) {
    for (const item of list) {
      if (item.href) result.push(item);
      if (item.children) walk(item.children);
    }
  }
  walk(items);
  return result;
}

/**
 * Trouve le chemin (breadcrumb) d'un href donné dans l'arbre.
 * Retourne la liste des items parents jusqu'à l'item trouvé.
 */
export function findNavPath(
  href: string,
  items: NavItem[] = navItems
): NavItem[] | null {
  function walk(list: NavItem[], trail: NavItem[]): NavItem[] | null {
    for (const item of list) {
      const nextTrail = [...trail, item];
      if (item.href === href) return nextTrail;
      if (item.children) {
        const found = walk(item.children, nextTrail);
        if (found) return found;
      }
    }
    return null;
  }
  return walk(items, []);
}

/**
 * Vérifie si un item ou un de ses descendants correspond au pathname courant.
 * Utilisé par Nav pour calculer l'état actif.
 */
export function isNavItemActive(pathname: string, item: NavItem): boolean {
  if (item.href) {
    if (item.exact || item.href === "/") return pathname === item.href;
    return pathname.startsWith(item.href);
  }
  return item.children?.some((c) => isNavItemActive(pathname, c)) ?? false;
}