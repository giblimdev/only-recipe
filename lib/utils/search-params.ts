/*
path :           lib/utils/search-params.ts
tag :            ["url", "search-params", "helper", "shared"]
projectId :      <MiamMiamListo>
type :           helper
generic :        true

role :           Helpers pour lire Next.js searchParams (Promise) de
                 manière uniforme : getParam (première valeur), parseTab
                 (validation d'un onglet contre un Set), parseEnum,
                 parsePage. Remplace les 7 copies de getParam et les 3
                 parseTab inline.

flow :           Utilisés par chaque page (Server Component) et
                 chaque client filter. Aucune dépendance runtime.

ecosystem :      Shared = [
                   "@/components/ui/field.ts",
                   "@/components/ui/status-badge.tsx",
                   "@/lib/server/store/errors.ts",
                   "@/lib/utils/search-params.ts",
                 ]

relatedFiles :   [
                   "@/app/store/[workspaceSlug]/ingredients/page.tsx",
                   "@/app/store/[workspaceSlug]/menus/page.tsx",
                   "@/app/store/[workspaceSlug]/recipes/page.tsx",
                 ]

imports :        []

exports :        [
                   "getParam",
                   "parseTab",
                   "parseEnum",
                   "parsePage",
                 ]

useBy :          [
                   "@/app/store/[workspaceSlug]/ingredients/page.tsx",
                   "@/app/store/[workspaceSlug]/ingredients/[ingredientSlug]/page.tsx",
                   "@/app/store/[workspaceSlug]/menus/page.tsx",
                   "@/app/store/[workspaceSlug]/menus/[menuSlug]/page.tsx",
                   "@/app/store/[workspaceSlug]/recipes/page.tsx",
                   "@/app/store/[workspaceSlug]/recipes/[recipeSlug]/page.tsx",
                 ]

userStories :    ["*en tant que développeur je veux lire les searchParams sans dupliquer"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

export type SearchParamsRecord = Record<
  string,
  string | string[] | undefined
>;

/**
 * Retourne la première valeur d'un searchParam (string[] → string[0]).
 * Retourne undefined si vide.
 */
export function getParam(
  value: string | string[] | undefined,
): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/**
 * Valide un onglet contre un Set. Retourne le fallback si invalide.
 */
export function parseTab(
  sp: SearchParamsRecord,
  valid: ReadonlySet<string>,
  fallback: string,
): string {
  const raw = getParam(sp.tab);
  return raw && valid.has(raw) ? raw : fallback;
}

/**
 * Valide une valeur contre un Set (enum de chaînes).
 * Retourne undefined si absent ou invalide.
 */
export function parseEnum<T extends string>(
  sp: SearchParamsRecord,
  key: string,
  valid: ReadonlySet<string>,
): T | undefined {
  const raw = getParam(sp[key]);
  return raw && valid.has(raw) ? (raw as T) : undefined;
}

/**
 * Parse une page (1-based). Retourne 1 par défaut ou si la valeur
 * est invalide / négative.
 */
export function parsePage(sp: SearchParamsRecord, key = "page"): number {
  const raw = getParam(sp[key]);
  if (!raw) return 1;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.floor(n);
}