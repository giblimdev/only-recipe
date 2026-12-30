/*
path :           lib/server/store/allergens/queries.ts
tag :            ["store", "allergen", "query"]
projectId :      <MiamMiamListo>
type :           helper
generic :        false

role :           listAllAllergens, getAllergenById. Référentiel global.

flow :           listAllAllergens → findMany + _count.ingredients.
                 getAllergenById → findUnique + _count.ingredients.

ecosystem :      Admin = [
                   "@/app/admin/allergens/page.tsx",
                   "@/app/admin/allergens/[allergenId]/page.tsx",
                 ]

relatedFiles :   ["@/lib/validations/store/allergen.ts"]

imports :        ["@/lib/prisma"]

exports :        ["listAllAllergens", "getAllergenById"]

useBy :          [
                   "@/app/admin/allergens/page.tsx",
                   "@/app/admin/allergens/[allergenId]/page.tsx",
                 ]

userStories :    ["*en tant que superadmin je veux gérer les allergènes"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { prisma } from "@/lib/prisma";

export async function listAllAllergens() {
  const allergens = await prisma.allergen.findMany({
    select: {
      id: true,
      name: true,
      description: true,
      displayOrder: true,
      _count: { select: { ingredients: true } },
    },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
  });

  return allergens.map((a) => ({
    id: a.id,
    name: a.name,
    description: a.description,
    displayOrder: a.displayOrder,
    ingredientCount: a._count.ingredients,
  }));
}

export async function getAllergenById(allergenId: string) {
  const allergen = await prisma.allergen.findUnique({
    where: { id: allergenId },
    select: {
      id: true,
      name: true,
      description: true,
      displayOrder: true,
      _count: { select: { ingredients: true } },
    },
  });

  if (!allergen) return null;

  return {
    id: allergen.id,
    name: allergen.name,
    description: allergen.description,
    displayOrder: allergen.displayOrder,
    ingredientCount: allergen._count.ingredients,
  };
}