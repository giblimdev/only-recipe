/*
path :           app/admin/cuisine-tags/[tagId]/page.tsx
tag :            ["admin", "cuisine-tag", "page", "server-component"]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Page d'édition d'un tag de cuisine + suppression.
                 <Suspense> pour Cache Components.

flow :           GET /admin/cuisine-tags/[id] → shell → <Suspense> →
                 CuisineTagContent → form + delete.

ecosystem :      Admin = [
                   "@/app/admin/cuisine-tags/page.tsx",
                   "@/app/admin/cuisine-tags/new/page.tsx",
                   "@/app/admin/cuisine-tags/[tagId]/page.tsx",
                 ]

relatedFiles :   [
                   "@/components/admin/cuisine-tags/CuisineTagForm.tsx",
                   "@/components/admin/cuisine-tags/CuisineTagDeleteButton.tsx",
                 ]

imports :        [
                   "react", "next/navigation",
                   "@/lib/server/store/cuisine-tags/queries",
                   "@/components/admin/cuisine-tags/CuisineTagForm.tsx",
                   "@/components/admin/cuisine-tags/CuisineTagDeleteButton.tsx",
                   "@/components/ui/BackButton.tsx",
                 ]

exports :        ["default"]

useBy :          ["@/app/admin/cuisine-tags/page.tsx"]

userStories :    ["*en tant que superadmin je veux gérer les tags de cuisine"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { Suspense } from "react";
import { notFound } from "next/navigation";

import { getCuisineTagById } from "@/lib/server/store/cuisine-tags/queries";
import { CuisineTagForm } from "@/components/admin/cuisine-tags/CuisineTagForm";
import { CuisineTagDeleteButton } from "@/components/admin/cuisine-tags/CuisineTagDeleteButton";
import { BackButton } from "@/components/ui/BackButton";

type PageProps = {
  params: Promise<{ tagId: string }>;
};

export default function EditCuisineTagPage({ params }: PageProps) {
  return (
    <main className="mx-auto w-full max-w-[900px] space-y-6 px-3 py-4 sm:px-5 sm:py-6 lg:px-7">
      <header className="space-y-3">
        <BackButton href="/admin/cuisine-tags" label="Retour aux tags" />
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#FF5A36]">
            Administration
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#20242D] sm:text-3xl">
            Modifier le tag de cuisine
          </h1>
        </div>
      </header>

      <Suspense fallback={<CuisineTagSkeleton />}>
        <CuisineTagContent params={params} />
      </Suspense>
    </main>
  );
}

async function CuisineTagContent({ params }: PageProps) {
  const { tagId } = await params;
  const tag = await getCuisineTagById(tagId);
  if (!tag) notFound();

  return (
    <div className="space-y-4">
      <CuisineTagForm mode="edit" tag={tag} />
      <CuisineTagDeleteButton
        tag={{ id: tag.id, name: tag.name, brandCount: tag.brandCount }}
      />
    </div>
  );
}

function CuisineTagSkeleton() {
  return (
    <div aria-busy="true" className="animate-pulse space-y-4">
      <div className="h-40 rounded-2xl bg-[#E9EBEF]" />
      <div className="h-10 w-40 rounded-lg bg-[#E9EBEF]" />
    </div>
  );
}