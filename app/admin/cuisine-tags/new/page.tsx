/*
path :           app/admin/cuisine-tags/new/page.tsx
tag :            ["admin", "cuisine-tag", "page", "server-component"]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Page de création d'un tag de cuisine.

flow :           GET /admin/cuisine-tags/new → shell → CuisineTagForm
                 mode create.

ecosystem :      Admin = [
                   "@/app/admin/cuisine-tags/page.tsx",
                   "@/app/admin/cuisine-tags/new/page.tsx",
                   "@/app/admin/cuisine-tags/[tagId]/page.tsx",
                 ]

relatedFiles :   ["@/components/admin/cuisine-tags/CuisineTagForm.tsx"]

imports :        [
                   "react",
                   "@/components/admin/cuisine-tags/CuisineTagForm.tsx",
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

import { CuisineTagForm } from "@/components/admin/cuisine-tags/CuisineTagForm";
import { BackButton } from "@/components/ui/BackButton";

export default function NewCuisineTagPage() {
  return (
    <main className="mx-auto w-full max-w-[900px] space-y-6 px-3 py-4 sm:px-5 sm:py-6 lg:px-7">
      <header className="space-y-3">
        <BackButton href="/admin/cuisine-tags" label="Retour aux tags" />
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#FF5A36]">
            Administration
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#20242D] sm:text-3xl">
            Nouveau tag de cuisine
          </h1>
        </div>
      </header>

      <CuisineTagForm mode="create" />
    </main>
  );
}