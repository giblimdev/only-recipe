/*
path :           app/admin/cuisine-tags/page.tsx
tag :            ["admin", "cuisine-tag", "page", "server-component"]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Liste des tags de cuisine + éditeur JSON repliable
                 pré-rempli + liens création/édition. BackButton vers
                 /admin. <Suspense>.

flow :           GET /admin/cuisine-tags → shell → <Suspense> →
                 CuisineTagsContent (session + listAllCuisineTags) →
                 éditeur JSON + table.

ecosystem :      Admin = [
                   "@/app/admin/page.tsx",
                   "@/app/admin/cuisine-tags/page.tsx",
                   "@/app/admin/cuisine-tags/new/page.tsx",
                   "@/app/admin/cuisine-tags/[tagId]/page.tsx",
                 ]

relatedFiles :   [
                   "@/lib/server/store/cuisine-tags/queries.ts",
                   "@/components/admin/cuisine-tags/CuisineTagJsonEditor.tsx",
                   "@/components/ui/BackButton.tsx",
                 ]

imports :        [
                   "react", "next/link", "next/navigation", "lucide-react",
                   "@/lib/auth/session",
                   "@/lib/server/store/cuisine-tags/queries",
                   "@/components/admin/cuisine-tags/CuisineTagJsonEditor.tsx",
                   "@/components/ui/BackButton.tsx",
                 ]

exports :        ["default"]

useBy :          ["@/app/admin/page.tsx"]

userStories :    ["*en tant que superadmin je veux gérer les tags de cuisine"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";

import { getSession } from "@/lib/auth/session";
import { listAllCuisineTags } from "@/lib/server/store/cuisine-tags/queries";
import { CuisineTagJsonEditor } from "@/components/admin/cuisine-tags/CuisineTagJsonEditor";
import { BackButton } from "@/components/ui/BackButton";

export default function CuisineTagsAdminPage() {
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
              Tags de cuisine
            </h1>
          </div>

          <Link
            href="/admin/cuisine-tags/new"
            className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-[#FF5A36] px-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#E94F2D] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A36] focus-visible:ring-offset-2"
          >
            <Plus className="size-4" aria-hidden="true" />
            Nouveau tag
          </Link>
        </div>
      </header>

      <Suspense fallback={<CuisineTagsSkeleton />}>
        <CuisineTagsContent />
      </Suspense>
    </main>
  );
}

async function CuisineTagsContent() {
  const session = await getSession();
  if (!session?.user) redirect("/auth/login");

  const tags = await listAllCuisineTags();

  const jsonPayload = tags.map((t) => ({
    id: t.id,
    name: t.name,
    slug: t.slug,
    iconUrl: t.iconUrl,
    displayOrder: t.displayOrder,
  }));

  const defaultJson = JSON.stringify(jsonPayload, null, 2);

  return (
    <div className="space-y-6">
      <CuisineTagJsonEditor defaultJson={defaultJson} />

      {tags.length === 0 ? (
        <section
          aria-label="Aucun tag"
          className="rounded-2xl border border-dashed border-[#DDE1E7] bg-white px-6 py-12 text-center"
        >
          <p className="text-sm font-semibold text-[#454B56]">
            Aucun tag de cuisine pour le moment.
          </p>
          <p className="mt-1 text-xs text-[#9299A5]">
            Créez-en un avec le bouton ci-dessus.
          </p>
        </section>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#E8EAF0] bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-[#E8EAF0] bg-[#F8F9FB] text-left text-xs uppercase tracking-wide text-[#9299A5]">
              <tr>
                <th className="px-4 py-3">Nom</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3 text-right">Ordre</th>
                <th className="px-4 py-3 text-right">Marques</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F2F5]">
              {tags.map((t) => (
                <tr key={t.id}>
                  <td className="px-4 py-3 font-medium text-[#20242D]">
                    {t.name}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-[#454B56]">
                    {t.slug}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-[#454B56]">
                    {t.displayOrder}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-[#454B56]">
                    {t.brandCount}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/cuisine-tags/${t.id}`}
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

function CuisineTagsSkeleton() {
  return (
    <div aria-busy="true" className="animate-pulse space-y-2">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="h-12 rounded-xl bg-[#E9EBEF]" />
      ))}
    </div>
  );
}