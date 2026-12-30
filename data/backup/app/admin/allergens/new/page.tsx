/*
path :           app/admin/allergens/new/page.tsx
tag :            ["admin", "allergen", "page", "server-component"]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Page de création d'un allergène.

flow :           GET /admin/allergens/new → shell → AllergenForm create.

ecosystem :      Admin = [
                   "@/app/admin/allergens/page.tsx",
                   "@/app/admin/allergens/new/page.tsx",
                   "@/app/admin/allergens/[allergenId]/page.tsx",
                 ]

relatedFiles :   ["@/components/admin/allergens/AllergenForm.tsx"]

imports :        [
                   "react",
                   "@/components/admin/allergens/AllergenForm.tsx",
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

import { AllergenForm } from "@/components/admin/allergens/AllergenForm";
import { BackButton } from "@/components/ui/BackButton";

export default function NewAllergenPage() {
  return (
    <main className="mx-auto w-full max-w-[900px] space-y-6 px-3 py-4 sm:px-5 sm:py-6 lg:px-7">
      <header className="space-y-3">
        <BackButton href="/admin/allergens" label="Retour aux allergènes" />
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#FF5A36]">
            Administration
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#20242D] sm:text-3xl">
            Nouvel allergène
          </h1>
        </div>
      </header>

      <AllergenForm mode="create" />
    </main>
  );
}