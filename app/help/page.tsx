/*
path :           app/help/page.tsx
tag :            ["genesis", "help", "documentation", "navigation", "tabs", "streaming"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page d'entrée du centre d'aide Genesis. Le composant
                 page reste synchrone et prérendable : il rend un shell
                 statique <main> puis streame le contenu dépendant de
                 la locale via <Suspense>. La lecture du cookie
                 genesis-lang est isolée dans HelpContent, enfant
                 asynchrone, pour ne pas bloquer le prérendu.

flow:            Requête GET /help → page sync → shell statique <main>
                 → <Suspense fallback> → HelpContent (async) → cookies()
                 → validation isAppLocale() → fallback DEFAULT_LOCALE →
                 sélection des libellés localisés → rendu header +
                 HelpAudienceTabs(locale).

ecosystem:       GenesisHelp = [
                   "@/app/help/HelpAudienceTabs.tsx",
                   "@/app/help/components/MerchantHelp.tsx",
                   "@/app/help/page.tsx",
                 ]

relatedFiles:    [
                   "@/app/help/HelpAudienceTabs.tsx",
                   "@/app/help/components/MerchantHelp.tsx",
                   "@/lib/helpLocale.ts",
                 ]

imports:         [
                   "react",
                   "next/headers",
                   "@/app/help/HelpAudienceTabs",
                   "@/lib/helpLocale",
                 ]

exports:         ["default GenesisHelpPage"]

useBy:           []

userStories:     [
                   "*en tant qu'utilisateur je veux accéder à une aide adaptée à mon rôle",
                   "*en tant qu'utilisateur je veux consulter l'aide dans ma langue",
                 ]

status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/

import { Suspense } from "react";
import { cookies } from "next/headers";

import { HelpAudienceTabs } from "@/app/help/HelpAudienceTabs";
import {
  APP_LOCALE_COOKIE,
  DEFAULT_LOCALE,
  isAppLocale,
  type AppLocale,
} from "@/lib/helpLocale";

/* ------------------------------------------------------------------ */
/* Copy                                                               */
/* ------------------------------------------------------------------ */

type PageCopy = {
  readonly badge: string;
  readonly title: string;
  readonly subtitle: string;
};

const PAGE_COPY: Record<AppLocale, PageCopy> = {
  fr: {
    badge: "Centre d'aide Genesis",
    title: "Comment pouvons-nous vous aider ?",
    subtitle:
      "Retrouvez les guides adaptés à votre utilisation de Genesis : commandes, gestion commerciale, livraisons et administration.",
  },
  es: {
    badge: "Centro de ayuda Genesis",
    title: "¿Cómo podemos ayudarte?",
    subtitle:
      "Consulta las guías adaptadas a tu uso de Genesis: pedidos, gestión comercial, entregas y administración.",
  },
  en: {
    badge: "Genesis Help Center",
    title: "How can we help you?",
    subtitle:
      "Find guides tailored to how you use Genesis: orders, business management, deliveries and administration.",
  },
};

/* ------------------------------------------------------------------ */
/* Page — synchrone, prérendable                                      */
/* ------------------------------------------------------------------ */

export default function GenesisHelpPage() {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-8 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <Suspense fallback={<HelpPageFallback />}>
        <HelpContent />
      </Suspense>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/* Contenu dynamique — lit le cookie                                  */
/* ------------------------------------------------------------------ */

async function HelpContent() {
  const cookieStore = await cookies();
  const savedLocale = cookieStore.get(APP_LOCALE_COOKIE)?.value;
  const locale: AppLocale = isAppLocale(savedLocale)
    ? savedLocale
    : DEFAULT_LOCALE;
  const copy = PAGE_COPY[locale];

  return (
    <>
      <header className="space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-muted/40 px-3 py-1 text-xs font-semibold text-muted-foreground">
          {copy.badge}
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {copy.title}
          </h1>

          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {copy.subtitle}
          </p>
        </div>
      </header>

      <HelpAudienceTabs locale={locale} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Fallback — purement statique / déterministe                        */
/* ------------------------------------------------------------------ */

function HelpPageFallback() {
  return (
    <div aria-busy="true" className="space-y-8">
      <div className="space-y-3">
        <div className="h-6 w-36 animate-pulse rounded-full bg-muted" />
        <div className="h-10 w-72 animate-pulse rounded-lg bg-muted" />
        <div className="h-5 w-full max-w-xl animate-pulse rounded bg-muted" />
      </div>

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
