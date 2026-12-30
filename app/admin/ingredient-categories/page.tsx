/*
path :           app/admin/ingredient-categories/page.tsx
tag :            ["admin", "ingredient", "category", "page", "server-component"]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Liste des catégories d'ingrédients + éditeur JSON
                 repliable pré-rempli avec les catégories existantes
                 (globales). Liens vers création/édition. Suppression
                 depuis la page d'édition. BackButton vers /admin.
                 Lecture des données isolée dans <Suspense>.

flow :           GET /admin/ingredient-categories → shell statique →
                 <Suspense> → CategoriesContent (session + catégories)
                 → table + IngredientCategoryJsonEditor(defaultJson).

ecosystem :      Admin = [
                   "@/app/admin/page.tsx",
                   "@/app/admin/ingredient-categories/page.tsx",
                   "@/app/admin/ingredient-categories/new/page.tsx",
                   "@/app/admin/ingredient-categories/[categoryId]/page.tsx",
                 ]

relatedFiles :   [
                   "@/lib/server/store/ingredients/queries.ts",
                   "@/components/admin/ingredient-categories/IngredientCategoryJsonEditor.tsx",
                   "@/components/ui/BackButton.tsx",
                 ]

imports :        [
                   "react", "next/link", "next/navigation", "lucide-react",
                   "@/lib/auth/session",
                   "@/lib/server/store/ingredients/queries",
                   "@/components/admin/ingredient-categories/IngredientCategoryJsonEditor.tsx",
                   "@/components/ui/BackButton.tsx",
                 ]

exports :        ["default"]

useBy :          ["@/app/admin/page.tsx"]

userStories :    ["*en tant que superadmin je veux gérer les catégories d'ingrédients"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus, Info } from "lucide-react";

import { getSession } from "@/lib/auth/session";
import { listAllIngredientCategories } from "@/lib/server/store/ingredients/queries";
import { IngredientCategoryJsonEditor } from "@/components/admin/ingredient-categories/IngredientCategoryJsonEditor";
import { BackButton } from "@/components/ui/BackButton";

export default function IngredientCategoriesAdminPage() {
  return (
    <main className="mx-auto w-full max-w-[1200px] space-y-6 px-3 py-4 sm:px-5 sm:py-6 lg:px-7">
      <header className="space-y-3">
        <BackButton href="/admin" label="Retour à l'administration" />

        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#FF5A36]">
              Administration
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#20242D] sm:text-3xl">
              Catégories d&apos;ingrédients
            </h1>
          </div>

          <Link
            href="/admin/ingredient-categories/new"
            className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-[#FF5A36] px-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#E94F2D] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A36] focus-visible:ring-offset-2"
          >
            <Plus className="size-4" aria-hidden="true" />
            Nouvelle catégorie
          </Link>
        </div>
      </header>

      <aside
        role="note"
        className="flex items-start gap-2 rounded-xl border border-[#E8EAF0] bg-[#F8F9FB] px-3 py-2.5 text-xs text-[#454B56]"
      >
        <Info
          className="mt-0.5 size-4 shrink-0 text-[#9299A5]"
          aria-hidden="true"
        />
        <p>
          Pour supprimer une catégorie, ouvrez sa page de modification via «
          Modifier ». La suppression est définitive : les liens vers les
          ingrédients sont retirés, mais les ingrédients eux-mêmes sont
          conservés.
        </p>
      </aside>

      <Suspense fallback={<CategoriesSkeleton />}>
        <CategoriesContent />
      </Suspense>
    </main>
  );
}

async function CategoriesContent() {
  const session = await getSession();
  if (!session?.user) redirect("/auth/login");

  const categories = await listAllIngredientCategories();

  const globalCategories = categories
    .filter((c) => c.workspaceId === null)
    .map((c) => ({
      id: c.id,
      name: c.name,
      description: c.description,
      displayOrder: c.displayOrder,
    }));

  const defaultJson = JSON.stringify(globalCategories, null, 2);

  return (
    <div className="space-y-6">
      <IngredientCategoryJsonEditor defaultJson={defaultJson} />

      {categories.length === 0 ? (
        <section
          aria-label="Aucune catégorie"
          className="rounded-2xl border border-dashed border-[#DDE1E7] bg-white px-6 py-12 text-center"
        >
          <p className="text-sm font-semibold text-[#454B56]">
            Aucune catégorie pour le moment.
          </p>
          <p className="mt-1 text-xs text-[#9299A5]">
            Créez-en une avec le bouton ci-dessus.
          </p>
        </section>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#E8EAF0] bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-[#E8EAF0] bg-[#F8F9FB] text-left text-xs uppercase tracking-wide text-[#9299A5]">
              <tr>
                <th className="px-4 py-3">Nom</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Portée</th>
                <th className="px-4 py-3 text-right">Ordre</th>
                <th className="px-4 py-3 text-right">Ingrédients</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F2F5]">
              {categories.map((cat) => (
                <tr key={cat.id}>
                  <td className="px-4 py-3 font-medium text-[#20242D]">
                    {cat.name}
                  </td>
                  <td className="px-4 py-3 text-[#454B56]">
                    {cat.description ?? "—"}
                  </td>
                  <td className="px-4 py-3">
                    {cat.workspaceId === null ? (
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                        global
                      </span>
                    ) : (
                      <span className="rounded-full bg-[#FFF0EC] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-[#FF5A36]">
                        workspace
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-[#454B56]">
                    {cat.displayOrder}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-[#454B56]">
                    {cat.ingredientCount}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/ingredient-categories/${cat.id}`}
                      className="inline-flex h-9 items-center rounded-lg border border-[#E8EAF0] bg-white px-3 text-xs font-semibold text-[#454B56] transition hover:border-[#FFD1C5] hover:bg-[#FFF0EC] hover:text-[#FF5A36]"
                    >
                      Modifier
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function CategoriesSkeleton() {
  return (
    <div aria-busy="true" className="animate-pulse space-y-2">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="h-12 rounded-xl bg-[#E9EBEF]" />
      ))}
    </div>
  );
}