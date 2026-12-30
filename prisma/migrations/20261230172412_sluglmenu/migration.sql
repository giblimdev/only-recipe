/*
  Warnings:

  - You are about to drop the column `MenuSlug` on the `menu` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[menuSlug]` on the table `menu` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `menuSlug` to the `menu` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "menu_MenuSlug_key";

-- AlterTable
ALTER TABLE "menu" DROP COLUMN "MenuSlug",
ADD COLUMN     "menuSlug" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "menu_menuSlug_key" ON "menu"("menuSlug");
