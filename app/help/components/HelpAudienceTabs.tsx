/*
path :           app/help/HelpAudienceTabs.tsx
tag :            ["genesis", "help", "tabs", "client-navigation", "audience"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Gère la navigation entre les quatre espaces documentaires
                 du centre d'aide Genesis. Lit le paramètre audience avec
                 useSearchParams et affiche le composant correspondant.
                 Le composant est client uniquement pour accéder aux
                 paramètres URL et conserver une navigation sans rechargement.

flow:            HelpAudienceTabs → useSearchParams → validation audience
                 → génération des liens d'onglets → rendu du composant
                 documentaire correspondant.

ecosystem:       GenesisHelp = [
                   "@/app/help/HelpAudienceTabs.tsx",
                   "@/app/help/page.tsx",
                   "@/app/genesis/components/MerchantHelp.tsx",
                 ]

relatedFiles:    [
                   "@/app/help/page.tsx",
                   "@/app/genesis/components/MerchantHelp.tsx",
                 ]

imports:         [
                   "next/link",
                   "next/navigation",
                   "lucide-react",
                   "@/app/genesis/components/MerchantHelp",
                 ]

exports:         ["HelpAudienceTabs", "HelpAudienceTabsProps"]

useBy:           ["@/app/help/page.tsx"]

userStories:     [
                   "*en tant qu'utilisateur je veux sélectionner mon espace d'aide"
                 ]

status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

/*
 * Client Component justifié :
 * useSearchParams permet de lire le paramètre audience et de mettre à jour
 * la rubrique documentaire sans transformer toute la page en route dynamique.
 */

"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Bike,
  Building2,
  Headphones,
  ShoppingBag,
  type LucideIcon,
} from "lucide-react";

import MerchantHelp from "@/app/help/components/MerchantHelp";

export type HelpAudienceTabsProps = Record<string, never>;

type HelpAudience = "client" | "merchant" | "courier" | "platform";

type AudienceTab = {
  readonly id: HelpAudience;
  readonly label: string;
  readonly description: string;
  readonly icon: LucideIcon;
};

const AUDIENCE_TABS: readonly AudienceTab[] = [
  {
    id: "client",
    label: "Client",
    description: "Commander et suivre ses achats",
    icon: ShoppingBag,
  },
  {
    id: "merchant",
    label: "Commerçant",
    description: "Gérer son activité commerciale",
    icon: Building2,
  },
  {
    id: "courier",
    label: "Coursier",
    description: "Effectuer et suivre les livraisons",
    icon: Bike,
  },
  {
    id: "platform",
    label: "Plateforme",
    description: "Administrer et superviser le service",
    icon: Headphones,
  },
];

const DEFAULT_AUDIENCE: HelpAudience = "merchant";

const VALID_AUDIENCES: readonly HelpAudience[] = [
  "client",
  "merchant",
  "courier",
  "platform",
];

function resolveAudience(value: string | null): HelpAudience {
  if (value && VALID_AUDIENCES.includes(value as HelpAudience)) {
    return value as HelpAudience;
  }

  return DEFAULT_AUDIENCE;
}

export function HelpAudienceTabs(_props: HelpAudienceTabsProps) {
  const searchParams = useSearchParams();
  const activeAudience = resolveAudience(searchParams.get("audience"));

  return (
    <div className="space-y-8">
      <nav
        aria-label="Catégories du centre d'aide"
        className="grid grid-cols-2 gap-2 sm:grid-cols-4"
      >
        {AUDIENCE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeAudience === tab.id;

          return (
            <Link
              key={tab.id}
              href={`/help?audience=${tab.id}`}
              aria-current={isActive ? "page" : undefined}
              className={[
                "group flex min-h-24 flex-col justify-between rounded-xl border p-3 transition-colors sm:min-h-28 sm:p-4",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                isActive
                  ? "border-primary bg-primary/5 text-foreground shadow-sm"
                  : "border-border/60 bg-card text-muted-foreground hover:border-border hover:bg-muted/40 hover:text-foreground",
              ].join(" ")}
            >
              <span className="flex items-center justify-between gap-2">
                <Icon
                  className={[
                    "size-5 shrink-0",
                    isActive
                      ? "text-primary"
                      : "text-muted-foreground group-hover:text-foreground",
                  ].join(" ")}
                  aria-hidden
                />

                {isActive ? (
                  <span className="size-2 rounded-full bg-primary" />
                ) : null}
              </span>

              <span className="mt-3 block min-w-0">
                <span className="block text-sm font-semibold">{tab.label}</span>

                <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                  {tab.description}
                </span>
              </span>
            </Link>
          );
        })}
      </nav>

      <section aria-label="Documentation sélectionnée" className="min-w-0">
        {activeAudience === "merchant" ? <MerchantHelp /> : null}

        {activeAudience === "client" ? (
          <HelpPlaceholder
            title="Aide Client"
            description="Guides pour rechercher un commerce, commander et suivre ses achats."
          />
        ) : null}

        {activeAudience === "courier" ? (
          <HelpPlaceholder
            title="Aide Coursier"
            description="Guides pour gérer les missions, les livraisons et les revenus."
          />
        ) : null}

        {activeAudience === "platform" ? (
          <HelpPlaceholder
            title="Aide Plateforme"
            description="Guides pour administrer les comptes, les commerces et les opérations."
          />
        ) : null}
      </section>
    </div>
  );
}

type HelpPlaceholderProps = {
  readonly title: string;
  readonly description: string;
};

function HelpPlaceholder({ title, description }: HelpPlaceholderProps) {
  return (
    <div className="rounded-2xl border border-border/60 bg-card p-6 sm:p-8">
      <div className="flex items-start gap-3">
        <Headphones
          className="mt-1 size-5 shrink-0 text-muted-foreground"
          aria-hidden
        />

        <div className="space-y-2">
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            {title}
          </h2>

          <p className="text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>

          <p className="text-xs font-medium text-muted-foreground">
            Documentation en cours de rédaction.
          </p>
        </div>
      </div>
    </div>
  );
}
