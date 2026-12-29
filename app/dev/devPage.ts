// @/app/dev/devPage.ts
//
// Types et helpers du registre des pages.
// Les données (pages + routes API) sont dans ./dev-pages.json

import rawData from "./dev-pages.json";

export type DevPageRole =
  | "public"
  | "customer"
  | "restaurant"
  | "courier"
  | "platform"
  | "auth"
  | "system";

export type DevPageStatus = "done" | "wip" | "todo";

export type DevPageGroup =
  | "auth"
  | "public"
  | "customer"
  | "restaurant-onboarding"
  | "restaurant-dashboard"
  | "restaurant-orders"
  | "restaurant-brands"
  | "restaurant-sites"
  | "restaurant-menus"
  | "restaurant-modifiers"
  | "restaurant-ingredients"
  | "restaurant-recipes"
  | "restaurant-stock"
  | "restaurant-team"
  | "restaurant-promotions"
  | "restaurant-finance"
  | "restaurant-reviews"
  | "restaurant-settings"
  | "courier-onboarding"
  | "courier-core"
  | "courier-settings"
  | "platform-dashboard"
  | "platform-workspaces"
  | "platform-couriers"
  | "platform-orders"
  | "platform-finance"
  | "platform-promotions"
  | "platform-support"
  | "platform-audit"
  | "platform-settings"
  | "system"
  | "api";

export type DevPage = {
  path: string;
  label: string;
  description: string;
  role: DevPageRole;
  group: DevPageGroup;
  status: DevPageStatus;
  tags?: string[];
  api?: string[];
  actions?: string[];
};

export const devPages: DevPage[] = rawData.pages as DevPage[];
export const devApiRoutes: DevPage[] = rawData.apiRoutes as DevPage[];

export const devPageGroups: { id: DevPageGroup; label: string }[] = [
  { id: "auth", label: "Authentification" },
  { id: "public", label: "Public" },
  { id: "customer", label: "Client" },
  { id: "restaurant-onboarding", label: "Restaurant — Onboarding" },
  { id: "restaurant-dashboard", label: "Restaurant — Dashboard" },
  { id: "restaurant-orders", label: "Restaurant — Commandes" },
  { id: "restaurant-brands", label: "Restaurant — Marques" },
  { id: "restaurant-sites", label: "Restaurant — Sites" },
  { id: "restaurant-menus", label: "Restaurant — Menus" },
  { id: "restaurant-modifiers", label: "Restaurant — Options" },
  { id: "restaurant-ingredients", label: "Restaurant — Ingrédients" },
  { id: "restaurant-recipes", label: "Restaurant — Recettes" },
  { id: "restaurant-stock", label: "Restaurant — Stock" },
  { id: "restaurant-team", label: "Restaurant — Équipe" },
  { id: "restaurant-promotions", label: "Restaurant — Promotions" },
  { id: "restaurant-finance", label: "Restaurant — Finance" },
  { id: "restaurant-reviews", label: "Restaurant — Avis" },
  { id: "restaurant-settings", label: "Restaurant — Paramètres" },
  { id: "courier-onboarding", label: "Livreur — Onboarding" },
  { id: "courier-core", label: "Livreur — Cœur" },
  { id: "courier-settings", label: "Livreur — Paramètres" },
  { id: "platform-dashboard", label: "Plateforme — Dashboard" },
  { id: "platform-workspaces", label: "Plateforme — Workspaces" },
  { id: "platform-couriers", label: "Plateforme — Livreurs" },
  { id: "platform-orders", label: "Plateforme — Commandes" },
  { id: "platform-finance", label: "Plateforme — Finance" },
  { id: "platform-promotions", label: "Plateforme — Promotions" },
  { id: "platform-support", label: "Plateforme — Support" },
  { id: "platform-audit", label: "Plateforme — Audit" },
  { id: "platform-settings", label: "Plateforme — Paramètres" },
  { id: "system", label: "Système" },
  { id: "api", label: "API" },
];

export const devPageRoles: { id: DevPageRole; label: string }[] = [
  { id: "public", label: "Public" },
  { id: "customer", label: "Client" },
  { id: "restaurant", label: "Restaurant" },
  { id: "courier", label: "Livreur" },
  { id: "platform", label: "Plateforme" },
  { id: "auth", label: "Auth" },
  { id: "system", label: "Système" },
];

export const devPageStatuses: { id: DevPageStatus; label: string }[] = [
  { id: "done", label: "Terminé" },
  { id: "wip", label: "En cours" },
  { id: "todo", label: "À faire" },
];

export const devPageStats = {
  total: devPages.length,
  totalApi: devApiRoutes.length,
  byRole: devPages.reduce<Record<DevPageRole, number>>(
    (acc, p) => {
      acc[p.role] = (acc[p.role] ?? 0) + 1;
      return acc;
    },
    { public: 0, customer: 0, restaurant: 0, courier: 0, platform: 0, auth: 0, system: 0 }
  ),
  byStatus: devPages.reduce<Record<DevPageStatus, number>>(
    (acc, p) => {
      acc[p.status] = (acc[p.status] ?? 0) + 1;
      return acc;
    },
    { done: 0, wip: 0, todo: 0 }
  ),
};

export function filterDevPages(opts: {
  role?: DevPageRole;
  group?: DevPageGroup;
  status?: DevPageStatus;
  query?: string;
}): DevPage[] {
  const { role, group, status, query } = opts;
  const q = query?.toLowerCase().trim();
  return devPages.filter((p) => {
    if (role && p.role !== role) return false;
    if (group && p.group !== group) return false;
    if (status && p.status !== status) return false;
    if (q) {
      const haystack = [p.path, p.label, p.description, ...(p.tags ?? []), ...(p.actions ?? []), ...(p.api ?? [])]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}