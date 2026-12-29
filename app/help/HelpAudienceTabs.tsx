/*
path :           app/help/HelpAudienceTabs.tsx
tag :            ["genesis", "help", "tabs", "client-navigation", "audience", "i18n"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Gère la navigation entre les quatre espaces documentaires
                 du centre d'aide Genesis. Reçoit la locale courante en
                 prop (lue côté serveur), lit le paramètre audience avec
                 useSearchParams et affiche le composant correspondant.
                 Le composant est client uniquement pour accéder aux
                 paramètres URL et conserver une navigation sans
                 rechargement. La locale est propagée à MerchantHelp.

flow:            HelpAudienceTabs(locale) → useSearchParams → validation
                 audience → sélection des libellés localisés →
                 génération des liens d'onglets → rendu du composant
                 documentaire correspondant avec la locale.

ecosystem:       GenesisHelp = [
                   "@/app/help/HelpAudienceTabs.tsx",
                   "@/app/help/components/MerchantHelp.tsx",
                   "@/app/help/page.tsx",
                 ]

relatedFiles:    [
                   "@/app/help/page.tsx",
                   "@/app/help/components/MerchantHelp.tsx",
                   "@/lib/helpLocale.ts",
                 ]

imports:         [
                   "next/link",
                   "next/navigation",
                   "lucide-react",
                   "@/app/help/components/MerchantHelp",
                   "@/lib/helpLocale",
                 ]

exports:         ["HelpAudienceTabs", "HelpAudienceTabsProps"]

useBy:           ["@/app/help/page.tsx"]

userStories:     [
                   "*en tant qu'utilisateur je veux sélectionner mon espace d'aide",
                   "*en tant qu'utilisateur je veux consulter les onglets d'aide dans ma langue",
                 ]

status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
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
import type { AppLocale } from "@/lib/helpLocale";

/* ------------------------------------------------------------------ */
/* Types                                                              */
/* ------------------------------------------------------------------ */

export type HelpAudienceTabsProps = {
  readonly locale: AppLocale;
};

type HelpAudience = "client" | "merchant" | "courier" | "platform";

type AudienceTab = {
  readonly id: HelpAudience;
  readonly icon: LucideIcon;
};

type AudienceCopy = {
  readonly label: string;
  readonly description: string;
};

type PlaceholderCopy = {
  readonly title: string;
  readonly description: string;
};

type HelpAudienceTabsCopy = {
  readonly navAriaLabel: string;
  readonly sectionAriaLabel: string;
  readonly inProgress: string;
  readonly nav: {
    readonly client: AudienceCopy;
    readonly merchant: AudienceCopy;
    readonly courier: AudienceCopy;
    readonly platform: AudienceCopy;
  };
  readonly placeholders: {
    readonly client: PlaceholderCopy;
    readonly courier: PlaceholderCopy;
    readonly platform: PlaceholderCopy;
  };
};

/* ------------------------------------------------------------------ */
/* Static tabs                                                        */
/* ------------------------------------------------------------------ */

const AUDIENCE_TABS: readonly AudienceTab[] = [
  { id: "client", icon: ShoppingBag },
  { id: "merchant", icon: Building2 },
  { id: "courier", icon: Bike },
  { id: "platform", icon: Headphones },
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

/* ------------------------------------------------------------------ */
/* Copy                                                               */
/* ------------------------------------------------------------------ */

const HELP_AUDIENCE_COPY: Record<AppLocale, HelpAudienceTabsCopy> = {
  fr: {
    navAriaLabel: "Catégories du centre d'aide",
    sectionAriaLabel: "Documentation sélectionnée",
    inProgress: "Documentation en cours de rédaction.",
    nav: {
      client: {
        label: "Client",
        description: "Commander et suivre ses achats",
      },
      merchant: {
        label: "Commerçant",
        description: "Gérer son activité commerciale",
      },
      courier: {
        label: "Coursier",
        description: "Effectuer et suivre les livraisons",
      },
      platform: {
        label: "Plateforme",
        description: "Administrer et superviser le service",
      },
    },
    placeholders: {
      client: {
        title: "Aide Client",
        description:
          "Guides pour rechercher un commerce, commander et suivre ses achats.",
      },
      courier: {
        title: "Aide Coursier",
        description:
          "Guides pour gérer les missions, les livraisons et les revenus.",
      },
      platform: {
        title: "Aide Plateforme",
        description:
          "Guides pour administrer les comptes, les commerces et les opérations.",
      },
    },
  },
  es: {
    navAriaLabel: "Categorías del centro de ayuda",
    sectionAriaLabel: "Documentación seleccionada",
    inProgress: "Documentación en proceso de redacción.",
    nav: {
      client: {
        label: "Cliente",
        description: "Comprar y seguir sus pedidos",
      },
      merchant: {
        label: "Comerciante",
        description: "Gestionar su actividad comercial",
      },
      courier: {
        label: "Repartidor",
        description: "Realizar y seguir las entregas",
      },
      platform: {
        label: "Plataforma",
        description: "Administrar y supervisar el servicio",
      },
    },
    placeholders: {
      client: {
        title: "Ayuda Cliente",
        description:
          "Guías para buscar un comercio, comprar y seguir sus pedidos.",
      },
      courier: {
        title: "Ayuda Repartidor",
        description:
          "Guías para gestionar las misiones, las entregas y los ingresos.",
      },
      platform: {
        title: "Ayuda Plataforma",
        description:
          "Guías para administrar las cuentas, los comercios y las operaciones.",
      },
    },
  },
  en: {
    navAriaLabel: "Help center categories",
    sectionAriaLabel: "Selected documentation",
    inProgress: "Documentation is being written.",
    nav: {
      client: {
        label: "Customer",
        description: "Order and track purchases",
      },
      merchant: {
        label: "Merchant",
        description: "Manage your business activity",
      },
      courier: {
        label: "Courier",
        description: "Fulfill and track deliveries",
      },
      platform: {
        label: "Platform",
        description: "Administer and supervise the service",
      },
    },
    placeholders: {
      client: {
        title: "Customer Help",
        description:
          "Guides to find a business, order and track your purchases.",
      },
      courier: {
        title: "Courier Help",
        description:
          "Guides to manage missions, deliveries and earnings.",
      },
      platform: {
        title: "Platform Help",
        description:
          "Guides to administer accounts, businesses and operations.",
      },
    },
  },
};

/* ------------------------------------------------------------------ */
/* Component                                                          */
/* ------------------------------------------------------------------ */

export function HelpAudienceTabs({ locale }: HelpAudienceTabsProps) {
  const searchParams = useSearchParams();
  const activeAudience = resolveAudience(searchParams.get("audience"));
  const copy = HELP_AUDIENCE_COPY[locale];

  return (
    <div className="space-y-8">
      <nav
        aria-label={copy.navAriaLabel}
        className="grid grid-cols-2 gap-2 sm:grid-cols-4"
      >
        {AUDIENCE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeAudience === tab.id;
          const tabCopy = copy.nav[tab.id];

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
                <span className="block text-sm font-semibold">
                  {tabCopy.label}
                </span>

                <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                  {tabCopy.description}
                </span>
              </span>
            </Link>
          );
        })}
      </nav>

      <section aria-label={copy.sectionAriaLabel} className="min-w-0">
        {activeAudience === "merchant" ? (
          <MerchantHelp locale={locale} />
        ) : null}

        {activeAudience === "client" ? (
          <HelpPlaceholder
            title={copy.placeholders.client.title}
            description={copy.placeholders.client.description}
            inProgress={copy.inProgress}
          />
        ) : null}

        {activeAudience === "courier" ? (
          <HelpPlaceholder
            title={copy.placeholders.courier.title}
            description={copy.placeholders.courier.description}
            inProgress={copy.inProgress}
          />
        ) : null}

        {activeAudience === "platform" ? (
          <HelpPlaceholder
            title={copy.placeholders.platform.title}
            description={copy.placeholders.platform.description}
            inProgress={copy.inProgress}
          />
        ) : null}
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Placeholder                                                        */
/* ------------------------------------------------------------------ */

type HelpPlaceholderProps = {
  readonly title: string;
  readonly description: string;
  readonly inProgress: string;
};

function HelpPlaceholder({
  title,
  description,
  inProgress,
}: HelpPlaceholderProps) {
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
            {inProgress}
          </p>
        </div>
      </div>
    </div>
  );
}

export default HelpAudienceTabs;