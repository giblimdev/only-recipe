/*
path :           app/store/actions/site-actions.ts
tag :            ["store", "site", "action", "server-action"]
projectId :      <MiamMiamListo>
type :           action
generic :        false

role :           Actions site : createSite, updateSite, linkBrandSite,
                 updateOpeningHours, upsertDeliveryZone, deleteDeliveryZone,
                 createSiteClosure.
                 [FIX] UnauthorizedError importé depuis errors.ts
                 (le barrel recipes/index.ts ne le ré-exporte pas).

flow :           parse → session → garde workspace → service → revalidate.

ecosystem :      Site = [ ... voir validation site.ts ... ]

relatedFiles :   [
                   "@/lib/server/store/sites/queries.ts",
                   "@/lib/server/store/errors.ts",
                 ]

imports :        [
                   "next/cache",
                   "zod",
                   "@/lib/auth/session",
                   "@/lib/prisma",
                   "@/lib/validations/store/site",
                   "@/lib/server/store/workspaces/guards",
                   "@/lib/server/store/errors",
                 ]

exports :        [
                   "createSite",
                   "updateSite",
                   "linkBrandSite",
                   "updateOpeningHours",
                   "upsertDeliveryZone",
                   "deleteDeliveryZone",
                   "createSiteClosure",
                 ]

useBy :          [
                   "@/components/store/sites/SiteDialog.tsx",
                   "@/components/store/sites/OpeningHoursEditor.tsx",
                   "@/components/store/sites/DeliveryZonesTab.tsx",
                   "@/components/store/sites/SiteBrandsTab.tsx",
                 ]

userStories :    ["*en tant que professionnel je veux gérer mes établissements"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✘false
*/

"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

import {
  siteCreateSchema,
  siteUpdateSchema,
  openingHoursUpdateSchema,
  deliveryZoneUpsertSchema,
  siteClosureCreateSchema,
} from "@/lib/validations/store/site";

import {
  assertMembershipActive,
  WorkspaceGuardError,
} from "@/lib/server/store/workspaces/guards";
import { UnauthorizedError } from "@/lib/server/store/errors";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type ActionResult<T = void> =
  | { ok: true; data?: T }
  | { ok: false; error: string; code?: string };

function handleError(
  error: unknown,
): { ok: false; error: string; code?: string } {
  if (error instanceof z.ZodError) {
    return {
      ok: false,
      error: error.issues[0]?.message ?? "Validation échouée",
      code: "VALIDATION",
    };
  }
  if (error instanceof UnauthorizedError) {
    return { ok: false, error: error.message, code: "UNAUTHORIZED" };
  }
  if (error instanceof WorkspaceGuardError) {
    return { ok: false, error: error.message, code: error.code };
  }
  console.error("[site-action]", error);
  return { ok: false, error: "Erreur interne", code: "INTERNAL" };
}

/* ------------------------------------------------------------------ */
/* createSite                                                          */
/* ------------------------------------------------------------------ */

export async function createSite(
  input: unknown,
): Promise<ActionResult<{ id: string; slug: string }>> {
  try {
    const data = siteCreateSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    await assertMembershipActive(data.workspaceId, session.user.id);

    const site = await prisma.site.create({
      data: {
        workspaceId: data.workspaceId,
        name: data.name,
        slug: data.slug,
        description: data.description,
        address: data.address,
        addressLine2: data.addressLine2,
        city: data.city,
        postalCode: data.postalCode,
        region: data.region,
        country: data.country,
        latitude: data.latitude,
        longitude: data.longitude,
        timezone: data.timezone,
        phone: data.phone,
        email: data.email,
        acceptingOrders: data.acceptingOrders,
        avgPrepMinutes: data.avgPrepMinutes,
        displayOrder: data.displayOrder ?? 0,
      },
      select: { id: true, slug: true },
    });

    revalidatePath("/store/[workspaceSlug]/sites", "page");
    return { ok: true, data: site };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* updateSite                                                          */
/* ------------------------------------------------------------------ */

export async function updateSite(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = siteUpdateSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const existing = await prisma.site.findUnique({
      where: { id: data.siteId },
      select: { workspaceId: true, slug: true },
    });
    if (!existing) {
      return { ok: false, error: "Site introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(existing.workspaceId, session.user.id);

    const updated = await prisma.site.update({
      where: { id: data.siteId },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.slug !== undefined ? { slug: data.slug } : {}),
        ...(data.description !== undefined
          ? { description: data.description }
          : {}),
        ...(data.address !== undefined ? { address: data.address } : {}),
        ...(data.addressLine2 !== undefined
          ? { addressLine2: data.addressLine2 }
          : {}),
        ...(data.city !== undefined ? { city: data.city } : {}),
        ...(data.postalCode !== undefined
          ? { postalCode: data.postalCode }
          : {}),
        ...(data.region !== undefined ? { region: data.region } : {}),
        ...(data.country !== undefined ? { country: data.country } : {}),
        ...(data.latitude !== undefined ? { latitude: data.latitude } : {}),
        ...(data.longitude !== undefined ? { longitude: data.longitude } : {}),
        ...(data.timezone !== undefined ? { timezone: data.timezone } : {}),
        ...(data.phone !== undefined ? { phone: data.phone } : {}),
        ...(data.email !== undefined ? { email: data.email } : {}),
        ...(data.acceptingOrders !== undefined
          ? { acceptingOrders: data.acceptingOrders }
          : {}),
        ...(data.avgPrepMinutes !== undefined
          ? { avgPrepMinutes: data.avgPrepMinutes }
          : {}),
        ...(data.displayOrder !== undefined
          ? { displayOrder: data.displayOrder }
          : {}),
      },
      select: { slug: true },
    });

    revalidatePath("/store/[workspaceSlug]/sites", "page");
    revalidatePath(`/store/[workspaceSlug]/sites/${updated.slug}`, "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* linkBrandSite                                                       */
/* ------------------------------------------------------------------ */

export async function linkBrandSite(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = z
      .object({
        siteId: z.string().cuid(),
        brandId: z.string().cuid(),
        isPrimary: z.boolean().default(false),
      })
      .parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const [site, brand] = await Promise.all([
      prisma.site.findUnique({
        where: { id: data.siteId },
        select: { workspaceId: true },
      }),
      prisma.brand.findUnique({
        where: { id: data.brandId },
        select: { workspaceId: true },
      }),
    ]);
    if (!site || !brand) {
      return {
        ok: false,
        error: "Site ou enseigne introuvable",
        code: "NOT_FOUND",
      };
    }
    if (site.workspaceId !== brand.workspaceId) {
      return {
        ok: false,
        error: "Workspaces différents",
        code: "VALIDATION",
      };
    }

    await assertMembershipActive(site.workspaceId, session.user.id);

    await prisma.jointTableBrandSite.upsert({
      where: {
        brandId_siteId: { brandId: data.brandId, siteId: data.siteId },
      },
      create: {
        brandId: data.brandId,
        siteId: data.siteId,
        isPrimary: data.isPrimary,
      },
      update: { isPrimary: data.isPrimary },
    });

    revalidatePath("/store/[workspaceSlug]/sites", "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* updateOpeningHours                                                  */
/* ------------------------------------------------------------------ */

export async function updateOpeningHours(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = openingHoursUpdateSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const site = await prisma.site.findUnique({
      where: { id: data.siteId },
      select: { workspaceId: true },
    });
    if (!site) {
      return { ok: false, error: "Site introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(site.workspaceId, session.user.id);

    await prisma.$transaction(async (tx) => {
      await tx.siteOpeningHour.deleteMany({ where: { siteId: data.siteId } });
      for (const hour of data.hours) {
        await tx.siteOpeningHour.create({
          data: {
            siteId: data.siteId,
            weekday: hour.weekday,
            opensAt: hour.opensAt,
            closesAt: hour.closesAt,
          },
        });
      }
    });

    revalidatePath("/store/[workspaceSlug]/sites", "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* upsertDeliveryZone                                                  */
/* ------------------------------------------------------------------ */

export async function upsertDeliveryZone(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  try {
    const data = deliveryZoneUpsertSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const site = await prisma.site.findUnique({
      where: { id: data.siteId },
      select: { workspaceId: true },
    });
    if (!site) {
      return { ok: false, error: "Site introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(site.workspaceId, session.user.id);

    const zone = data.id
      ? await prisma.deliveryZone.update({
          where: { id: data.id },
          data: {
            name: data.name,
            radiusMeters: data.radiusMeters,
            baseFee: data.baseFee,
            feePerKm: data.feePerKm,
            minimumOrder: data.minimumOrder,
            isActive: data.isActive,
          },
          select: { id: true },
        })
      : await prisma.deliveryZone.create({
          data: {
            siteId: data.siteId,
            name: data.name,
            radiusMeters: data.radiusMeters,
            baseFee: data.baseFee,
            feePerKm: data.feePerKm,
            minimumOrder: data.minimumOrder,
            isActive: data.isActive,
          },
          select: { id: true },
        });

    revalidatePath("/store/[workspaceSlug]/sites", "page");
    return { ok: true, data: zone };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* deleteDeliveryZone                                                  */
/* ------------------------------------------------------------------ */

export async function deleteDeliveryZone(
  input: unknown,
): Promise<ActionResult> {
  try {
    const data = z.object({ zoneId: z.string().cuid() }).parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const zone = await prisma.deliveryZone.findUnique({
      where: { id: data.zoneId },
      select: { site: { select: { workspaceId: true } } },
    });
    if (!zone) {
      return { ok: false, error: "Zone introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(zone.site.workspaceId, session.user.id);

    await prisma.deliveryZone.delete({ where: { id: data.zoneId } });

    revalidatePath("/store/[workspaceSlug]/sites", "page");
    return { ok: true };
  } catch (error) {
    return handleError(error);
  }
}

/* ------------------------------------------------------------------ */
/* createSiteClosure                                                   */
/* ------------------------------------------------------------------ */

export async function createSiteClosure(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  try {
    const data = siteClosureCreateSchema.parse(input);
    const session = await getSession();
    if (!session?.user?.id) throw new UnauthorizedError("Non authentifié");

    const site = await prisma.site.findUnique({
      where: { id: data.siteId },
      select: { workspaceId: true },
    });
    if (!site) {
      return { ok: false, error: "Site introuvable", code: "NOT_FOUND" };
    }

    await assertMembershipActive(site.workspaceId, session.user.id);

    const closure = await prisma.siteClosure.create({
      data: {
        siteId: data.siteId,
        startsAt: data.startsAt,
        endsAt: data.endsAt,
        reason: data.reason,
      },
      select: { id: true },
    });

    revalidatePath("/store/[workspaceSlug]/sites", "page");
    return { ok: true, data: closure };
  } catch (error) {
    return handleError(error);
  }
}