/*
path :           lib/server/store/recipes/cycles.ts
tag :            ["store", "recipe", "cycle", "dfs", "helper"]
projectId :      <MiamMiamListo>
type :           helper
generic :        true

role :           G3 — Détection de cycles dans le graphe RecipeComponent
                 (DFS récursif). Rejette l'insertion si parentRecipeId
                 est atteignable depuis childRecipeId.

flow :           assertNoRecipeCycle(workspaceId, parentRecipeId, childRecipeId)
                 → validate both recipes in workspace
                 → if parent === child → throw RecipeCycleError
                 → hasPath(childRecipeId, parentRecipeId) → DFS
                 → throw RecipeCycleError si cycle.

ecosystem :      Recipe = [ ... même tableau que conversion.ts ... ]

relatedFiles :   ["@/lib/server/store/recipes/cost.ts"]

imports :        ["@/lib/prisma"]

exports :        ["assertNoRecipeCycle", "RecipeCycleError"]

useBy :          ["@/app/store/actions/recipe-actions.ts"]

userStories :    ["*en tant que développeur je veux interdire les cycles de sous-recettes"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { prisma } from "@/lib/prisma";

/* ------------------------------------------------------------------ */
/* Error                                                               */
/* ------------------------------------------------------------------ */

export class RecipeCycleError extends Error {
  public readonly parentRecipeId: string;
  public readonly childRecipeId: string;

  constructor(
    parentRecipeId: string,
    childRecipeId: string,
    message = "Cycle de sous-recettes détecté",
  ) {
    super(message);
    this.name = "RecipeCycleError";
    this.parentRecipeId = parentRecipeId;
    this.childRecipeId = childRecipeId;
  }
}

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
      parentRecipeId,
      childRecipeId,
      "Une recette ne peut pas être sa propre sous-recette",
    );
  }

  // Défensive : vérifier que les deux recettes appartiennent au workspace.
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
      parentRecipeId,
      childRecipeId,
      "La recette parente n'appartient pas au workspace",
    );
  }
  if (!child || child.workspaceId !== workspaceId) {
    throw new RecipeCycleError(
      parentRecipeId,
      childRecipeId,
      "La recette enfant n'appartient pas au workspace",
    );
  }

  // Vérifie si childRecipeId peut déjà atteindre parentRecipeId.
  // Si oui, ajouter parentRecipeId → childRecipeId créerait un cycle.
  const createsCycle = await hasPath(
    childRecipeId,
    parentRecipeId,
    new Set<string>(),
  );

  if (createsCycle) {
    throw new RecipeCycleError(
      parentRecipeId,
      childRecipeId,
      "Cycle détecté : la sous-recette contient déjà la recette parente",
    );
  }
}