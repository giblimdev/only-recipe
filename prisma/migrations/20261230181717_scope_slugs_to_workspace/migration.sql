/*
  Warnings:

  - A unique constraint covering the columns `[workspaceId,slug]` on the table `ingredient` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[workspaceId,menuSlug]` on the table `menu` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[workspaceId,recipeSlug]` on the table `recipe` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "ingredient_slug_key";

-- DropIndex
DROP INDEX "menu_menuSlug_key";

-- DropIndex
DROP INDEX "recipe_recipeSlug_key";

-- CreateIndex
CREATE UNIQUE INDEX "ingredient_workspaceId_slug_key" ON "ingredient"("workspaceId", "slug");

-- CreateIndex
CREATE UNIQUE INDEX "menu_workspaceId_menuSlug_key" ON "menu"("workspaceId", "menuSlug");

-- CreateIndex
CREATE UNIQUE INDEX "recipe_workspaceId_recipeSlug_key" ON "recipe"("workspaceId", "recipeSlug");
