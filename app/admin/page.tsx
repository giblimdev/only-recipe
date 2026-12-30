/*
path :           app/admin/page.tsx
tag :            ["admin", "page", "server-component"]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Page d'accueil de l'administration. Affiche les liens
                 vers les modules d'admin (dont les catégories
                 d'ingrédients). Shell statique, aucune lecture de données
                 non cachée → compatible Cache Components (Next.js 16).

flow :           GET /admin → shell statique → liste de liens.

ecosystem :      Admin = [
                   "@/app/admin/page.tsx",
                   "@/app/admin/ingredient-categories/page.tsx",
                 ]

relatedFiles :   [
                   "@/app/admin/ingredient-categories/page.tsx",
                 ]

imports :        ["next/link"]

exports :        ["default"]

useBy :          []

userStories :    ["*en tant qu'administrateur je veux accéder aux modules d'administration"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import Link from "next/link";

const MODULES = [
  {
    href: "/admin/ingredient-categories",
    title: "Catégories d'ingrédients",
    description:
      "Créer, modifier et supprimer les catégories utilisées pour classer les ingrédients (globales ou par workspace).",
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

      <ul className="grid gap-3 sm:grid-cols-2">
        {MODULES.map((mod) => (
          <li key={mod.href}>
            <Link
              href={mod.href}
              className="block rounded-2xl border border-[#E8EAF0] bg-white p-4 transition hover:border-[#FFD1C5] hover:bg-[#FFF0EC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A36]"
            >
              <h2 className="text-sm font-semibold text-[#20242D]">
                {mod.title}
              </h2>
              <p className="mt-1 text-xs text-[#9299A5]">{mod.description}</p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}