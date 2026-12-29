/*
path :           app/store/[workspaceSlug]/onboarding/brand/page.tsx
tag :            ["store", "onboarding", "brand", "page", "pro"]
projectId:       <MiamMiamListo>
type :           page
generic:         false

role:            Étape 1 de l'onboarding : création de la première marque.
                 Formulaire nom, slug (auto-généré, vérifié en direct),
                 description, cuisines (tags). À la soumission : createBrand()
                 → redirection vers /store/[slug]/onboarding/site.
                 Shell statique + <Suspense>.

flow:            BrandOnboardingPage (sync) → <Suspense> →
                 BrandContent (async) → params(workspaceSlug) → getSession()
                 → <BrandForm workspaceSlug={workspaceSlug} /> (client) →
                 onNameChange → auto-slug → debounce checkBrandSlug →
                 onSubmit → createBrand → router.push(next step).

ecosystem:       Store = [
                   "@/app/store/page.tsx",
                   "@/app/store/layout.tsx",
                   "@/app/store/onboarding/page.tsx",
                   "@/app/store/[workspaceSlug]/layout.tsx",
                   "@/app/store/[workspaceSlug]/onboarding/layout.tsx",
                   "@/app/store/[workspaceSlug]/onboarding/brand/page.tsx",
                   "@/app/store/actions/create-brand.ts",
                   "@/lib/validations/brand.ts",
                 ]
relatedFiles:    ["@/app/store/[workspaceSlug]/onboarding/brand/brand-form.tsx",
                  "@/app/store/actions/create-brand.ts"]
imports:         ["react",
                  "@/app/store/[workspaceSlug]/onboarding/brand/brand-form"]
exports:         ["default"]
useBy:           ["@/app/store/[workspaceSlug]/onboarding/layout.tsx"]

userStories:     ["*en tant que professionnel je veux créer ma première marque"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { Suspense } from "react";
import { BrandForm } from "./brand-form";

function BrandSkeleton() {
  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
      <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
      <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
      <div className="h-24 animate-pulse rounded-lg bg-slate-100" />
      <div className="h-11 w-40 animate-pulse rounded-lg bg-slate-200" />
    </div>
  );
}

async function BrandContent({
  workspaceSlug,
}: {
  workspaceSlug: string;
}) {
  return (
    <div>
      <header className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Votre première marque
        </h1>
        <p className="mt-2 text-sm text-slate-600 sm:text-base">
          Une marque (enseigne) regroupe vos menus et recettes. Vous pourrez en
          créer d&apos;autres plus tard (dark kitchen, plusieurs concepts).
        </p>
      </header>
      <BrandForm workspaceSlug={workspaceSlug} />
    </div>
  );
}

export default async function BrandOnboardingPage({
  params,
}: {
  params: Promise<{ workspaceSlug: string }>;
}) {
  const { workspaceSlug } = await params;

  return (
    <Suspense fallback={<BrandSkeleton />}>
      <BrandContent workspaceSlug={workspaceSlug} />
    </Suspense>
  );
}