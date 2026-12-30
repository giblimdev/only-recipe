/*
path :           app/admin/page.tsx
tag :            ["admin", "page", "server-component"]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Page d'accueil de l'administration. Affiche les liens
                 vers les modules d'admin : catégories d'ingrédients,
                 allergènes, tags de cuisine. Shell statique, aucune
                 lecture de données non cachée → compatible Cache
                 Components (Next.js 16).

flow :           GET /admin → shell statique → liste de liens.

ecosystem :      Admin = [
                   "@/app/admin/page.tsx",
                   "@/app/admin/ingredient-categories/page.tsx",
                   "@/app/admin/allergens/page.tsx",
                   "@/app/admin/cuisine-tags/page.tsx",
                 ]

relatedFiles :   [
                   "@/app/admin/ingredient-categories/page.tsx",
                   "@/app/admin/allergens/page.tsx",
                   "@/app/admin/cuisine-tags/page.tsx",
                 ]

imports :        ["next/link", "lucide-react"]

exports :        ["default"]

useBy :          []

userStories :    ["*en tant qu'administrateur je veux accéder aux modules d'administration"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import Link from "next/link";
import { ChevronRight, Tags, Wheat, UtensilsCrossed } from "lucide-react";

const MODULES = [
  {
    href: "/admin/ingredient-categories",
    title: "Catégories d'ingrédients",
    description:
      "Créer, modifier et supprimer les catégories utilisées pour classer les ingrédients.",
    icon: Tags,
  },
  {
    href: "/admin/allergens",
    title: "Allergènes",
    description:
      "Référentiel global des allergènes (gluten, lactose, fruits à coque…).",
    icon: Wheat,
  },
  {
    href: "/admin/cuisine-tags",
    title: "Tags de cuisine",
    description: "Catégories de découverte : Pizza, Sushi, Halal, Healthy…",
    icon: UtensilsCrossed,
  },
] as const;

export default function AdminHomePage() {
  return (
    <main className="mx-auto w-full max-w-[1200px] space-y-6 px-3 py-4 sm:px-5 sm:py-6 lg:px-7">
      <header>
        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#FF5A36]">
          Administration
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#20242D] sm:text-3xl">
          Administration
        </h1>
        <p className="mt-1 text-xs text-[#9299A5]">
          Accédez aux modules d&apos;administration de la plateforme.
        </p>
      </header>

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {MODULES.map((mod) => {
          const Icon = mod.icon;
          return (
            <li key={mod.href}>
              <Link
                href={mod.href}
                className="group flex h-full items-start gap-3 rounded-2xl border border-[#E8EAF0] bg-white p-4 transition hover:border-[#FFD1C5] hover:bg-[#FFF0EC] hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A36] focus-visible:ring-offset-2"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF0EC] text-[#FF5A36] transition group-hover:bg-[#FF5A36] group-hover:text-white">
                  <Icon className="size-5" aria-hidden="true" />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#20242D]">
                      {mod.title}
                    </span>
                    <ChevronRight
                      className="size-4 shrink-0 text-[#C4C9D2] transition group-hover:translate-x-0.5 group-hover:text-[#FF5A36]"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="mt-1 block text-xs text-[#9299A5]">
                    {mod.description}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
