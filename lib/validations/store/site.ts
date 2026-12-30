/*
path :           lib/validations/store/site.ts
tag :            ["store", "site", "validation", "zod"]
projectId :      <MiamMiamListo>
type :           helper
generic :        false

role :           Schémas Zod site (établissement physique) : création,
                 update, horaires, zones de livraison, fermetures.

flow :           siteCreateSchema → createSite.
                 siteUpdateSchema → updateSite.
                 openingHoursUpdateSchema → updateOpeningHours.
                 deliveryZoneUpsertSchema → upsertDeliveryZone.
                 siteClosureCreateSchema → createSiteClosure.

ecosystem :      Site = [
                   "@/app/store/[workspaceSlug]/sites/[siteSlug]/page.tsx",
                   "@/app/store/[workspaceSlug]/sites/page.tsx",
                   "@/app/store/actions/site-actions.ts",
                   "@/components/store/sites/DeliveryZonesTab.tsx",
                   "@/components/store/sites/OpeningHoursEditor.tsx",
                   "@/components/store/sites/SiteAvailabilityTab.tsx",
                   "@/components/store/sites/SiteBrandsTab.tsx",
                   "@/components/store/sites/SiteDialog.tsx",
                   "@/components/store/sites/SiteFilters.tsx",
                   "@/components/store/sites/SiteHeader.tsx",
                   "@/components/store/sites/SiteOverviewTab.tsx",
                   "@/components/store/sites/SiteStockTab.tsx",
                   "@/components/store/sites/SiteTable.tsx",
                   "@/lib/server/store/sites/queries.ts",
                   "@/lib/validations/store/site.ts",
                 ]

relatedFiles :   ["@/lib/server/store/sites/queries.ts"]

imports :        ["zod"]

exports :        [
                   "siteCreateSchema",
                   "siteUpdateSchema",
                   "openingHoursUpdateSchema",
                   "deliveryZoneUpsertSchema",
                   "siteClosureCreateSchema",
                   "SiteCreateInput",
                   "SiteUpdateInput",
                   "OpeningHoursInput",
                   "DeliveryZoneUpsertInput",
                 ]

useBy :          ["@/app/store/actions/site-actions.ts"]

userStories :    ["*en tant que développeur je veux valider les entrées site"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { z } from "zod";

/* ------------------------------------------------------------------ */
/* Site — création                                                     */
/* ------------------------------------------------------------------ */

export const siteCreateSchema = z.object({
  workspaceId: z.string().cuid(),
  name: z.string().min(1).max(200),
  slug: z
    .string()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug invalide (kebab-case attendu)"),
  description: z.string().max(2000).optional(),
  address: z.string().max(300).optional(),
  addressLine2: z.string().max(300).optional(),
  city: z.string().max(120).optional(),
  postalCode: z.string().max(20).optional(),
  region: z.string().max(120).optional(),
  country: z.string().max(2).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  timezone: z.string().max(60).default("Europe/Paris"),
  phone: z.string().max(30).optional(),
  email: z.string().email().max(200).optional(),
  acceptingOrders: z.boolean().default(true),
  avgPrepMinutes: z.number().int().min(0).max(600).default(20),
  displayOrder: z.number().int().nonnegative().optional(),
});

export type SiteCreateInput = z.infer<typeof siteCreateSchema>;

/* ------------------------------------------------------------------ */
/* Site — update                                                       */
/* ------------------------------------------------------------------ */

export const siteUpdateSchema = z.object({
  siteId: z.string().cuid(),
  name: z.string().min(1).max(200).optional(),
  slug: z
    .string()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug invalide (kebab-case attendu)")
    .optional(),
  description: z.string().max(2000).nullable().optional(),
  address: z.string().max(300).nullable().optional(),
  addressLine2: z.string().max(300).nullable().optional(),
  city: z.string().max(120).nullable().optional(),
  postalCode: z.string().max(20).nullable().optional(),
  region: z.string().max(120).nullable().optional(),
  country: z.string().max(2).nullable().optional(),
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
  timezone: z.string().max(60).optional(),
  phone: z.string().max(30).nullable().optional(),
  email: z.string().email().max(200).nullable().optional(),
  acceptingOrders: z.boolean().optional(),
  avgPrepMinutes: z.number().int().min(0).max(600).optional(),
  displayOrder: z.number().int().nonnegative().optional(),
});

export type SiteUpdateInput = z.infer<typeof siteUpdateSchema>;

/* ------------------------------------------------------------------ */
/* Horaires d'ouverture                                                */
/* ------------------------------------------------------------------ */

export const openingHoursUpdateSchema = z.object({
  siteId: z.string().cuid(),
  hours: z
    .array(
      z.object({
        weekday: z.number().int().min(1).max(7),
        /** Minutes depuis minuit. */
        opensAt: z.number().int().min(0).max(1440),
        /** Peut dépasser 1440 pour fermer après minuit. */
        closesAt: z.number().int().min(0).max(2880),
      }),
    )
    .max(7 * 4),
});

export type OpeningHoursInput = z.infer<typeof openingHoursUpdateSchema>;

/* ------------------------------------------------------------------ */
/* Zone de livraison                                                   */
/* ------------------------------------------------------------------ */

export const deliveryZoneUpsertSchema = z.object({
  id: z.string().cuid().optional(),
  siteId: z.string().cuid(),
  name: z.string().min(1).max(200),
  radiusMeters: z.number().int().positive(),
  baseFee: z.number().nonnegative(),
  feePerKm: z.number().nonnegative().default(0),
  minimumOrder: z.number().nonnegative().default(0),
  isActive: z.boolean().default(true),
});

export type DeliveryZoneUpsertInput = z.infer<
  typeof deliveryZoneUpsertSchema
>;

/* ------------------------------------------------------------------ */
/* Fermeture exceptionnelle                                            */
/* ------------------------------------------------------------------ */

export const siteClosureCreateSchema = z.object({
  siteId: z.string().cuid(),
  startsAt: z.coerce.date(),
  endsAt: z.coerce.date(),
  reason: z.string().max(1000).optional(),
}).refine(
  (data) => data.endsAt.getTime() > data.startsAt.getTime(),
  { message: "endsAt doit être après startsAt", path: ["endsAt"] },
);