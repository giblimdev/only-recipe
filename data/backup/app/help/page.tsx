/*
path :           app/help/page.tsx
tag :            ["genesis", "help", "documentation", "navigation", "tabs"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page d'entrée du centre d'aide Genesis. Affiche les quatre
                 espaces documentaires Client, Commerçant, Coursier et
                 Plateforme. La navigation est déléguée à HelpAudienceTabs,
                 isolée derrière une frontière Suspense afin de permettre
                 le prérendu de la page.

flow:            Requête GET /help → rendu du titre et de la structure
                 statique → Suspense → HelpAudienceTabs lit audience
                 dans l'URL → sélection du composant documentaire adapté.

ecosystem:       GenesisHelp = [
                   "@/app/help/page.tsx",
                   "@/app/help/HelpAudienceTabs.tsx",
                   "@/app/genesis/components/MerchantHelp.tsx",
                 ]

relatedFiles:    [
                   "@/app/help/HelpAudienceTabs.tsx",
                   "@/app/genesis/components/MerchantHelp.tsx",
                   "@/components/header/dataNav.ts",
                 ]

imports:         [
                   "react",
                   "@/app/help/HelpAudienceTabs",
                 ]

exports:         ["default GenesisHelpPage"]

useBy:           []

userStories:     [
                   "*en tant qu'utilisateur je veux accéder à une aide adaptée à mon rôle"
                 ]

status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import { Suspense } from "react";

import { HelpAudienceTabs } from "@/app/help/components/HelpAudienceTabs";
import { cookies } from "next/headers";
import {
  APP_LOCALE_COOKIE,
  DEFAULT_LOCALE,
  isAppLocale,
} from "@/lib/helpLocale";

export default function GenesisHelpPage() {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-8 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <header className="space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-muted/40 px-3 py-1 text-xs font-semibold text-muted-foreground">
          Centre d'aide Genesis
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Comment pouvons-nous vous aider ?
          </h1>

          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Retrouvez les guides adaptés à votre utilisation de Genesis :
            commandes, gestion commerciale, livraisons et administration.
          </p>
        </div>
      </header>

      <Suspense fallback={<HelpAudienceFallback />}>
        <HelpAudienceTabs />
      </Suspense>
    </main>
  );
}

function HelpAudienceFallback() {
  return (
    <div
      aria-label="Chargement du centre d'aide"
      aria-busy="true"
      className="space-y-6"
    >
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="h-24 animate-pulse rounded-xl border border-border/60 bg-muted/40"
          />
        ))}
      </div>

      <div className="h-64 animate-pulse rounded-2xl border border-border/60 bg-muted/40" />
    </div>
  );
}
