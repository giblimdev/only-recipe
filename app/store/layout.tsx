/*
path :           app/store/layout.tsx
tag :            ["store", "layout", "pro", "police", "typography"]
projectId:       <MiamMiamListo>
type :           layout
generic:         false

role:            Layout de l'espace professionnel (/store). Définit la
                 police de caractères (Plus Jakarta Sans pour le corps,
                 Bricolage Grotesque pour les titres) et un shell
                 statique prérendable. La garde session est déléguée à
                 StoreSessionGuard, rendu sous <Suspense> pour que le
                 layout reste prérendable même avec cacheComponents.

flow:            StoreLayout (sync) → charge les polices → rend le shell
                 + <Suspense fallback={<StoreSkeleton />}> →
                 StoreSessionGuard (async) → getSession() → si pas de
                 session redirect /auth/login → sinon {children}.

ecosystem:       Store = [
                   "@/app/store/layout.tsx",
                   "@/app/store/page.tsx",
                   "@/app/store/onboarding/page.tsx",
                   "@/app/store/[workspaceSlug]/layout.tsx",
                   "@/app/store/[workspaceSlug]/onboarding/layout.tsx",
                   "@/app/store/[workspaceSlug]/onboarding/brand/page.tsx",
                   "@/lib/auth/session.ts",
                   "@/lib/validations/brand.ts",
                 ]
relatedFiles:    ["@/app/store/page.tsx",
                  "@/app/store/onboarding/page.tsx"]
imports:         ["react", "next/font/google", "next/navigation",
                  "@/lib/auth/session"]
exports:         ["default"]
useBy:           ["@/app/store/page.tsx",
                  "@/app/store/onboarding/page.tsx",
                  "@/app/store/[workspaceSlug]/layout.tsx"]

userStories:     ["*en tant que professionnel je veux une interface lisible et agréable",
                  "*en tant que développeur je veux une police adaptée à une app de livraison"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { Suspense } from "react";
import { Plus_Jakarta_Sans, Bricolage_Grotesque } from "next/font/google";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";

const sans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const display = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
  weight: ["500", "600", "700", "800"],
});

function StoreSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:py-16">
      <div className="space-y-6">
        <div className="h-6 w-36 animate-pulse rounded-full bg-red-100" />
        <div className="h-10 w-64 animate-pulse rounded-lg bg-slate-200" />
        <div className="h-5 w-full max-w-xl animate-pulse rounded bg-slate-100" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-44 animate-pulse rounded-2xl bg-slate-100" />
          ))}
        </div>
      </div>
    </div>
  );
}

async function StoreSessionGuard({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/auth/login");
  return <>{children}</>;
}

export default function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={`${sans.variable} ${display.variable} font-sans min-h-screen bg-gradient-to-b from-orange-50/40 via-white to-slate-50 text-slate-900 antialiased`}
    >
      <style>{`
        .font-display {
          font-family: var(--font-display), var(--font-sans), system-ui, sans-serif;
        }
      `}</style>
      <Suspense fallback={<StoreSkeleton />}>
        <StoreSessionGuard>{children}</StoreSessionGuard>
      </Suspense>
    </div>
  );
}