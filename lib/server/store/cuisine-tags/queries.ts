/*
path :           lib/server/store/cuisine-tags/queries.ts
tag :            ["store", "cuisine-tag", "query"]
projectId :      <MiamMiamListo>
type :           helper
generic :        false

role :           listAllCuisineTags, getCuisineTagById. Référentiel global.

flow :           listAllCuisineTags → findMany + _count.brands.
                 getCuisineTagById → findUnique + _count.brands.

ecosystem :      Admin = [
                   "@/app/admin/cuisine-tags/page.tsx",
                   "@/app/admin/cuisine-tags/[tagId]/page.tsx",
                 ]

relatedFiles :   ["@/lib/validations/store/cuisine-tag.ts"]

imports :        ["@/lib/prisma"]

exports :        ["listAllCuisineTags", "getCuisineTagById"]

useBy :          [
                   "@/app/admin/cuisine-tags/page.tsx",
                   "@/app/admin/cuisine-tags/[tagId]/page.tsx",
                 ]

userStories :    ["*en tant que superadmin je veux gérer les tags de cuisine"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { prisma } from "@/lib/prisma";

export async function listAllCuisineTags() {
  const tags = await prisma.cuisineTag.findMany({
    select: {
      id: true,
      name: true,
      slug: true,
      iconUrl: true,
      displayOrder: true,
      _count: { select: { brands: true } },
    },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
  });

  return tags.map((t) => ({
    id: t.id,
    name: t.name,
    slug: t.slug,
    iconUrl: t.iconUrl,
    displayOrder: t.displayOrder,
    brandCount: t._count.brands,
  }));
}

export async function getCuisineTagById(cuisineTagId: string) {
  const tag = await prisma.cuisineTag.findUnique({
    where: { id: cuisineTagId },
    select: {
      id: true,
      name: true,
      slug: true,
      iconUrl: true,
      displayOrder: true,
      _count: { select: { brands: true } },
    },
  });

  if (!tag) return null;

  return {
    id: tag.id,
    name: tag.name,
    slug: tag.slug,
    iconUrl: tag.iconUrl,
    displayOrder: tag.displayOrder,
    brandCount: tag._count.brands,
  };
}