/*
path :           lib/server/store/recipes/cycles.ts
tag :            ["store", "recipe", "cycle", "dfs", "helper"]
projectId :      <MiamMiamListo>
type :           helper
generic :        true

role :           G3 — Détection de cycles dans le graphe RecipeComponent
                 (DFS récursif).
                 [FIX] RecipeCycleError importé depuis errors.ts (plus
                 de doublon local — instanceof cohérent avec handleError).

flow :           assertNoRecipeCycle(workspaceId, parentRecipeId, childRecipeId)
                 → validate both recipes in workspace
                 → if parent === child → throw RecipeCycleError
                 → hasPath(childRecipeId, parentRecipeId) → DFS
                 → throw RecipeCycleError si cycle.

ecosystem :      Recipe = [ ... même tableau que conversion.ts ... ]

relatedFiles :   ["@/lib/server/store/recipes/cost.ts"]

imports :        ["@/lib/prisma", "@/lib/server/store/errors"]

exports :        ["assertNoRecipeCycle"]

useBy :          ["@/app/store/actions/recipe-actions.ts"]

userStories :    ["*en tant que développeur je veux interdire les cycles de sous-recettes"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✘false
*/

import { prisma } from "@/lib/prisma";
import { RecipeCycleError } from "@/lib/server/store/errors";

/* ------------------------------------------------------------------ */
/* DFS                                                                 */
/* ------------------------------------------------------------------ */

async function hasPath(
  currentId: string,
  targetId: string,
  visited: Set<string>,
): Promise<boolean> {
  if (currentId === targetId) return true;
  if (visited.has(currentId)) return false;
  visited.add(currentId);

  const components = await prisma.recipeComponent.findMany({
    where: { parentRecipeId: currentId },
    select: { childRecipeId: true },
  });

  for (const component of components) {
    if (await hasPath(component.childRecipeId, targetId, visited)) {
      return true;
    }
  }

  return false;
}

/* ------------------------------------------------------------------ */
/* Point d'entrée                                                      */
/* ------------------------------------------------------------------ */

export async function assertNoRecipeCycle(
  workspaceId: string,
  parentRecipeId: string,
  childRecipeId: string,
): Promise<void> {
  if (parentRecipeId === childRecipeId) {
    throw new RecipeCycleError(
      "Une recette ne peut pas être sa propre sous-recette",
    );
  }

  const [parent, child] = await Promise.all([
    prisma.recipe.findUnique({
      where: { id: parentRecipeId },
      select: { workspaceId: true },
    }),
    prisma.recipe.findUnique({
      where: { id: childRecipeId },
      select: { workspaceId: true },
    }),
  ]);

  if (!parent || parent.workspaceId !== workspaceId) {
    throw new RecipeCycleError(
      "La recette parente n'appartient pas au workspace",
    );
  }
  if (!child || child.workspaceId !== workspaceId) {
    throw new RecipeCycleError(
      "La recette enfant n'appartient pas au workspace",
    );
  }

  const createsCycle = await hasPath(
    childRecipeId,
    parentRecipeId,
    new Set<string>(),
  );

  if (createsCycle) {
    throw new RecipeCycleError(
      "Cycle détecté : la sous-recette contient déjà la recette parente",
    );
  }
}