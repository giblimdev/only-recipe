/*
path :           app/admin/allergens/[allergenId]/page.tsx
tag :            ["admin", "allergen", "page", "server-component"]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Page d'édition d'un allergène + suppression.
                 <Suspense> pour Cache Components.

flow :           GET /admin/allergens/[id] → shell → <Suspense> →
                 AllergenContent → form + delete.

ecosystem :      Admin = [
                   "@/app/admin/allergens/page.tsx",
                   "@/app/admin/allergens/new/page.tsx",
                   "@/app/admin/allergens/[allergenId]/page.tsx",
                 ]

relatedFiles :   [
                   "@/components/admin/allergens/AllergenForm.tsx",
                   "@/components/admin/allergens/AllergenDeleteButton.tsx",
                 ]

imports :        [
                   "react", "next/navigation",
                   "@/lib/server/store/allergens/queries",
                   "@/components/admin/allergens/AllergenForm.tsx",
                   "@/components/admin/allergens/AllergenDeleteButton.tsx",
                   "@/components/ui/BackButton.tsx",
                 ]

exports :        ["default"]

useBy :          ["@/app/admin/allergens/page.tsx"]

userStories :    ["*en tant que superadmin je veux gérer les allergènes"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { Suspense } from "react";
import { notFound } from "next/navigation";

import { getAllergenById } from "@/lib/server/store/allergens/queries";
import { AllergenForm } from "@/components/admin/allergens/AllergenForm";
import { AllergenDeleteButton } from "@/components/admin/allergens/AllergenDeleteButton";
import { BackButton } from "@/components/ui/BackButton";

type PageProps = {
  params: Promise<{ allergenId: string }>;
};

export default function EditAllergenPage({ params }: PageProps) {
  return (
    <main className="mx-auto w-full max-w-[900px] space-y-6 px-3 py-4 sm:px-5 sm:py-6 lg:px-7">
      <header className="space-y-3">
        <BackButton href="/admin/allergens" label="Retour aux allergènes" />
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#FF5A36]">
            Administration
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#20242D] sm:text-3xl">
            Modifier l&apos;allergène
          </h1>
        </div>
      </header>

      <Suspense fallback={<AllergenSkeleton />}>
        <AllergenContent params={params} />
      </Suspense>
    </main>
  );
}

async function AllergenContent({ params }: PageProps) {
  const { allergenId } = await params;
  const allergen = await getAllergenById(allergenId);
  if (!allergen) notFound();

  return (
    <div className="space-y-4">
      <AllergenForm mode="edit" allergen={allergen} />
      <AllergenDeleteButton
        allergen={{
          id: allergen.id,
          name: allergen.name,
          ingredientCount: allergen.ingredientCount,
        }}
      />
    </div>
  );
}

function AllergenSkeleton() {
  return (
    <div aria-busy="true" className="animate-pulse space-y-4">
      <div className="h-32 rounded-2xl bg-[#E9EBEF]" />
      <div className="h-10 w-40 rounded-lg bg-[#E9EBEF]" />
    </div>
  );
}