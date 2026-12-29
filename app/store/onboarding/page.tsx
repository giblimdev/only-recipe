/*
path :           app/store/onboarding/page.tsx
tag :            ["store", "workspace", "create", "onboarding", "page"]
projectId:       <MiamMiamListo>
type :           page
generic:         false

role:            Page de création d'un workspace. Formulaire : nom,
                 slug (généré depuis le nom, modifiable, vérifié en direct
                 avec debounce), description facultative. À la soumission :
                 createWorkspace() → redirige vers /store/[slug]/onboarding/brand.
                 Shell statique + zone dynamique sous <Suspense>. Style
                 MiamMiamListo (rouge/orange), mobile first.

flow:            OnboardingPage (sync) → <Suspense> → OnboardingContent
                 (async) → getSession() → si pas de session redirect login →
                 <WorkspaceForm /> (client) → onNameChange → auto-slug →
                 checkWorkspaceSlug (debounce 400ms) → onSubmit →
                 createWorkspace → router.push(/store/[slug]/onboarding/brand).

ecosystem:       Store = [
                   "@/app/store/page.tsx",
                   "@/app/store/layout.tsx",
                   "@/app/store/onboarding/page.tsx",
                   "@/app/store/actions/check-slug.ts",
                   "@/app/store/actions/create-workspace.ts",
                   "@/lib/auth/session.ts",
                   "@/lib/validations/workspace.ts",
                 ]
relatedFiles:    ["@/app/store/actions/create-workspace.ts",
                  "@/app/store/actions/check-slug.ts",
                  "@/lib/validations/workspace.ts"]
imports:         ["react", "next/navigation", "next/link",
                  "@/lib/auth/session",
                  "@/app/store/actions/create-workspace",
                  "@/app/store/actions/check-slug",
                  "@/components/ui/button",
                  "@/components/ui/input",
                  "@/components/ui/label"]
exports:         ["default"]
useBy:           ["@/app/store/page.tsx"]

userStories:     ["*en tant que professionnel je veux créer mon premier workspace",
                  "*en tant que professionnel je veux voir si mon slug est disponible",
                  "*en tant que professionnel je veux que mon slug soit généré depuis le nom"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { WorkspaceForm } from "./workspace-form";
import Link from "next/link";

function OnboardingSkeleton() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="h-8 w-56 animate-pulse rounded-lg bg-slate-200" />
      <div className="h-5 w-full max-w-md animate-pulse rounded bg-slate-100" />
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
        <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
        <div className="h-24 animate-pulse rounded-lg bg-slate-100" />
        <div className="h-11 w-40 animate-pulse rounded-lg bg-slate-200" />
      </div>
    </div>
  );
}

async function OnboardingContent() {
  const session = await getSession();
  if (!session) redirect("/auth/login");

  const firstName = session.user.name ? session.user.name.split(" ")[0] : "";
  const greeting = firstName ? `Bonjour, ${firstName}` : "Bonjour";

  return (
    <div className="mx-auto max-w-2xl">
      <header className="mb-8">
        <div className="mb-3 flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-red-700 ring-1 ring-red-200">
            <svg className="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Nouveau workspace
          </span>
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
          {greeting} 👋
        </h1>
        <p className="mt-3 text-base text-slate-600 sm:text-lg">
          Créez votre espace professionnel. Vous en serez le propriétaire et
          pourrez inviter votre équipe ensuite.
        </p>
      </header>

      <WorkspaceForm />

      <div className="mt-6 text-center">
        <Link
          href="/store"
          className="text-sm font-medium text-slate-500 underline-offset-4 hover:text-orange-600 hover:underline"
        >
          ← Retour à mes workspaces
        </Link>
      </div>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50/40 via-white to-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:py-16">
        <Suspense fallback={<OnboardingSkeleton />}>
          <OnboardingContent />
        </Suspense>
      </div>
    </div>
  );
}