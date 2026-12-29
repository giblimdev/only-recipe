/*
path :           app/store/[workspaceSlug]/onboarding/layout.tsx
tag :            ["store", "onboarding", "layout", "pro"]
projectId:       <MiamMiamListo>
type :           layout
generic:         false

role:            Layout du parcours d'onboarding d'un workspace. Garde
                 commune : session obligatoire, workspace existant et non
                 supprimé, membership ACTIVE avec rôle OWNER ou ADMIN.
                 Opt out du prerender (instant = false) car les pages du
                 parcours dépendent de la session, du workspace et des
                 cookies du ThemeProvider du root layout.
                 Affiche un stepper (Marque, Site, Horaires, Zones, Légal,
                 Terminé) avec l'étape courante mise en évidence.

flow:            OnboardingLayout → params(workspaceSlug) → getSession() →
                 workspace par slug → membership (workspaceId_userId) →
                 si OK : rend le header (nom du workspace + lien retour) +
                 stepper + {children}. Sinon redirect login ou notFound.

ecosystem:       Store = [
                   "@/app/store/page.tsx",
                   "@/app/store/onboarding/page.tsx",
                   "@/app/store/[workspaceSlug]/layout.tsx",
                   "@/app/store/[workspaceSlug]/onboarding/layout.tsx",
                   "@/app/store/[workspaceSlug]/onboarding/brand/page.tsx",
                   "@/lib/auth/session.ts",
                   "@/lib/validations/brand.ts",
                 ]
relatedFiles:    ["@/app/store/[workspaceSlug]/layout.tsx",
                  "@/app/store/[workspaceSlug]/onboarding/brand/page.tsx"]
imports:         ["react", "next/navigation", "next/link",
                  "@/lib/auth/session", "@/lib/prisma"]
exports:         ["default"]
useBy:           ["@/app/store/[workspaceSlug]/onboarding/brand/page.tsx"]

userStories:     ["*en tant que professionnel je veux accéder au parcours d'onboarding de mon workspace",
                  "*en tant que professionnel je veux voir ma progression dans les étapes"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export const instant = false;

const STEPS = [
  { key: "brand", label: "Marque" },
  { key: "site", label: "Site" },
  { key: "hours", label: "Horaires" },
  { key: "zones", label: "Zones" },
  { key: "legal", label: "Légal" },
  { key: "done", label: "Terminé" },
] as const;

export default async function OnboardingLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ workspaceSlug: string }>;
}) {
  const { workspaceSlug } = await params;
  const session = await getSession();
  if (!session) redirect("/auth/login");

  const workspace = await prisma.workspace.findUnique({
    where: { slug: workspaceSlug },
    select: { id: true, name: true, slug: true, deletedAt: true },
  });
  if (!workspace || workspace.deletedAt) notFound();

  const membership = await prisma.jointTableMembership.findUnique({
    where: {
      workspaceId_userId: {
        workspaceId: workspace.id,
        userId: session.user.id,
      },
    },
    select: { role: true, status: true },
  });
  if (
    !membership ||
    membership.status !== "ACTIVE" ||
    (membership.role !== "OWNER" && membership.role !== "ADMIN")
  ) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50/40 via-white to-slate-50">
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-6">
          <Link
            href="/store"
            className="text-sm font-medium text-slate-500 underline-offset-4 hover:text-orange-600 hover:underline"
          >
            ← Mes workspaces
          </Link>
          <div className="mt-3 flex items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-red-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-red-700 ring-1 ring-red-200">
              {workspace.name}
            </span>
            <span className="text-xs text-slate-500">Onboarding</span>
          </div>
        </div>

        <ol className="mb-8 flex gap-2 overflow-x-auto pb-2 sm:flex-wrap">
          {STEPS.map((step, index) => (
            <li key={step.key} className="shrink-0">
              <Link
                href={`/store/${workspaceSlug}/onboarding/${step.key}`}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm transition-colors hover:border-orange-300 hover:text-orange-600"
              >
                <span className="inline-flex size-5 items-center justify-center rounded-full bg-slate-100 text-[10px] font-bold text-slate-500">
                  {index + 1}
                </span>
                {step.label}
              </Link>
            </li>
          ))}
        </ol>

        {children}
      </div>
    </div>
  );
}