/*
  Warnings:

  - You are about to drop the column `Slug` on the `menu` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[slug]` on the table `ingredient` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[MenuSlug]` on the table `menu` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[brandId]` on the table `recipe` will be added. If there are existing duplicate values, this will fail.
  - Made the column `slug` on table `ingredient` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `MenuSlug` to the `menu` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "menu_Slug_key";

-- DropIndex
DROP INDEX "recipe_brandId_recipeSlug_key";

-- AlterTable
ALTER TABLE "ingredient" ALTER COLUMN "slug" SET NOT NULL;

-- AlterTable
ALTER TABLE "menu" DROP COLUMN "Slug",
ADD COLUMN     "MenuSlug" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "ingredient_slug_key" ON "ingredient"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "menu_MenuSlug_key" ON "menu"("MenuSlug");

-- CreateIndex
CREATE UNIQUE INDEX "recipe_brandId_key" ON "recipe"("brandId");
