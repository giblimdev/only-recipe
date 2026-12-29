/*
path :           app/store/layout.tsx
tag :            ["store", "layout", "pro", "police", "typography"]
projectId:       <MiamMiamListo>
type :           layout
generic:         false

role:            Layout de l'espace professionnel (/store). Définit la
                 police de caractères adaptée à une app de livraison de
                 repas : Plus Jakarta Sans (moderne, chaleureuse, lisible)
                 pour le corps et Bricolage Grotesque (display expressif)
                 pour les titres. Garde globale : session obligatoire.
                 Charge les variables CSS --font-sans et --font-display
                 utilisables dans tout l'arbre /store.

flow:            StoreLayout → getSession() → si pas de session redirect
                 /auth/login → rend <html>-less wrapper avec classes de
                 police (--font-sans sur body, --font-display pour titres)
                 → {children}.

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
imports:         ["next/font/google", "next/navigation",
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
import { Plus_Jakarta_Sans, Bricolage_Grotesque } from "next/font/google";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";

export const instant = false;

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

export default async function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) redirect("/auth/login");

  return (
    <div
      className={`${sans.variable} ${display.variable} font-sans min-h-screen bg-gradient-to-b from-orange-50/40 via-white to-slate-50 text-slate-900 antialiased`}
      style={
        {
          "--font-sans": "var(--font-sans)",
          "--font-display": "var(--font-display)",
        } as React.CSSProperties
      }
    >
      <style>{`
        .font-display {
          font-family: var(--font-display), var(--font-sans), system-ui, sans-serif;
        }
      `}</style>
      {children}
    </div>
  );
}