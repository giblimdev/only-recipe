/*
path :           components/layout/Logo.tsx
tag :            ["layout", "logo", "brand", "link"]
projectId :      <UltimateBaseApp>
type :           component
generic :        true

role :           Logo cliquable qui redirige vers l'accueil. Affiche une icône
                 (Lucide) dans un carré gradient + le nom de l'app. Le nom est
                 masqué sur très petits écrans.
*/
import Link from "next/link";
import { Sparkles } from "lucide-react";

export function Logo() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      aria-label="Accueil"
    >
      <span className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-violet-600 text-white shadow-sm">
        <Sparkles className="size-4" aria-hidden="true" />
      </span>
      <span className="hidden text-sm font-semibold tracking-tight sm:inline">
        MiamMiamListo
      </span>
    </Link>
  );
}