/*
path :           app/store/[workspaceSlug]/help/page.tsx
tag :            ["store", "workspace", "help", "documentation", "user-journeys", "i18n"]
projectId:       <MiamMiamListo>
type :           page
generic :        false

role :           Page d'aide du Workspace, multilingue. Lit le cookie
                 genesis-lang (APP_LOCALE_COOKIE) via cookies(), valide avec
                 isAppLocale, et rend le contenu de lib/help/content dans la
                 langue sélectionnée (fr, es, en). Décrit les parcours
                 utilisateur pour gérer le Workspace et ses dépendances
                 (Organisation, Catalogue, Stocks, Commandes), adaptés au rôle
                 (MEMBER vs OWNER|ADMIN|GUEST). Affiche un BackButton vers le
                 dashboard.

flow :           HelpPage (Suspense) → HelpContent → await params →
                 getStoreSession (redirect login) → getStoreWorkspaceBySlug
                 (notFound) → getStoreMembership (rôle) → getHelpLocale
                 (cookies() + isAppLocale) → getHelpContent(locale) → rendu
                 BackButton + en-tête + sections (sections/journeys traduits)
                 + footer.

ecosystem :      Workspace = [
                   "@/app/store/[workspaceSlug]/brands/page.tsx",
                   "@/app/store/[workspaceSlug]/help/page.tsx",
                   "@/app/store/[workspaceSlug]/page.tsx",
                   "@/app/store/[workspaceSlug]/sites/page.tsx",
                   "@/app/store/[workspaceSlug]/teams/page.tsx",
                   "@/lib/server/store/workspaces/dashboard.ts",
                   "@/lib/server/store/workspaces/organization.ts",
                   "@/lib/server/store/workspaces/queries.ts",
                   "@/lib/server/store/workspaces/runtime.ts",
                 ]
relatedFiles :   ["@/components/ui/BackButton.tsx",
                  "@/lib/helpLocale.ts",
                  "@/lib/help/content.ts",
                  "@/lib/server/store/workspaces/runtime.ts",
                  "@/app/store/[workspaceSlug]/page.tsx"]
imports :        ["react (Suspense)",
                  "next/navigation (notFound, redirect)",
                  "next/headers (cookies)",
                  "lucide-react (BookOpen, Building2, ClipboardList, MapPin, Package, ShoppingBag, Tags, Users, Warehouse, LucideIcon)",
                  "@/components/ui/BackButton (BackButton)",
                  "@/lib/helpLocale (APP_LOCALE_COOKIE, isAppLocale, type AppLocale)",
                  "@/lib/help/content (getHelpContent, type HelpContent)",
                  "@/lib/server/store/workspaces/runtime (getStoreSession, getStoreMembership, getStoreWorkspaceBySlug)"]
exports :        ["default (HelpPage)"]

useBy :          ["@/app/store/[workspaceSlug]/page.tsx"]

userStories :    ["*en tant que professionnel je veux comprendre comment gérer mon workspace et ses dépendances",
                  "*en tant que nouveau membre je veux un guide des parcours utilisateur",
                  "*en tant qu'utilisateur je veux lire l'aide dans ma langue"]
status :         wip
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { cookies } from "next/headers";
import {
  BookOpen,
  Building2,
  ClipboardList,
  MapPin,
  Package,
  ShoppingBag,
  Tags,
  Users,
  Warehouse,
  type LucideIcon,
} from "lucide-react";

import { BackButton } from "@/components/ui/BackButton";
import {
  APP_LOCALE_COOKIE,
  isAppLocale,
  type AppLocale,
} from "@/lib/helpLocale";
import {
  getHelpContent,
  type HelpContent,
} from "@/lang/workspaceIdHelpContent";
import {
  getStoreSession,
  getStoreMembership,
  getStoreWorkspaceBySlug,
} from "@/lib/server/store/workspaces/runtime";

type PageProps = {
  readonly params: Promise<{ workspaceSlug: string }>;
};

const SECTION_ICONS: Record<string, LucideIcon> = {
  organization: Building2,
  catalog: ClipboardList,
  inventory: Warehouse,
  commerce: ShoppingBag,
};

const JOURNEY_ICONS: Record<string, LucideIcon> = {
  brands: Tags,
  sites: MapPin,
  teams: Users,
  menus: ClipboardList,
  ingredients: Package,
  recipes: BookOpen,
  "modifier-groups": Package,
  stock: Warehouse,
  "stock-movements": Warehouse,
  orders: ShoppingBag,
  reputation: Tags,
};

async function getHelpLocale(): Promise<AppLocale> {
  const store = await cookies();
  const raw = store.get(APP_LOCALE_COOKIE)?.value;
  return isAppLocale(raw) ? raw : "fr";
}

export default function HelpPage({ params }: PageProps) {
  return (
    <Suspense fallback={<HelpSkeleton />}>
      <HelpContentBody params={params} />
    </Suspense>
  );
}

async function HelpContentBody({ params }: PageProps) {
  const { workspaceSlug } = await params;
  const session = await getStoreSession();
  if (!session?.user?.id) redirect("/auth/login");

  const workspace = await getStoreWorkspaceBySlug(workspaceSlug);
  if (!workspace || workspace.deletedAt) notFound();

  const membership = await getStoreMembership(workspace.id, session.user.id);
  const isMemberScoped = membership.role === "MEMBER";
  const isManager = membership.role === "OWNER" || membership.role === "ADMIN";

  const locale = await getHelpLocale();
  const content = getHelpContent(locale);

  return (
    <div className="space-y-8">
      <div>
        <BackButton
          href={`/store/${workspaceSlug}`}
          label={content.backLabel}
        />
      </div>

      <header className="overflow-hidden rounded-2xl border border-[#EAECF0] bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-[#FFF0EC] text-[#FF5A36]">
            <BookOpen size={20} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#20242D]">
              {content.pageTitle}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {content.pageDescription(workspace.name)}
            </p>
          </div>
        </div>
        {isMemberScoped ? (
          <p className="mt-4 rounded-xl bg-[#F1F8FF] p-3 text-xs text-[#496784]">
            {content.memberNotice}
          </p>
        ) : null}
        {isManager ? (
          <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">
            {content.managerNotice(membership.role)}
          </p>
        ) : null}
      </header>

      {content.sections.map((section) => {
        const SectionIcon = SECTION_ICONS[section.id] ?? Building2;
        const columns =
          section.journeys.length >= 4
            ? "lg:grid-cols-2 xl:grid-cols-4"
            : section.journeys.length === 3
              ? "lg:grid-cols-3"
              : "lg:grid-cols-2";
        return (
          <section
            key={section.id}
            aria-labelledby={`help-${section.id}-title`}
            className="space-y-4"
          >
            <SectionTitle
              id={`help-${section.id}-title`}
              icon={SectionIcon}
              title={section.title}
              subtitle={section.subtitle}
            />
            <div className={`grid gap-4 ${columns}`}>
              {section.journeys.map((journey) => {
                const JourneyIcon = JOURNEY_ICONS[journey.id] ?? Package;
                const note =
                  journey.note && isMemberScoped
                    ? journey.note
                    : journey.id === "orders"
                      ? journey.note
                      : undefined;
                return (
                  <JourneyCard
                    key={journey.id}
                    icon={JourneyIcon}
                    title={journey.title}
                    description={journey.description}
                    steps={journey.steps}
                    href={
                      journey.moduleHref !== undefined
                        ? `/store/${workspaceSlug}/${journey.moduleHref}`
                        : undefined
                    }
                    note={note}
                    openLabel={content.openModuleLabel}
                  />
                );
              })}
            </div>
          </section>
        );
      })}

      <footer className="flex flex-col gap-2 border-t border-[#E8EAF0] pt-5 text-[11px] text-[#9299A5] sm:flex-row sm:items-center sm:justify-between">
        <p>{content.footerLeft}</p>
        <p>{content.footerRight(workspace.name)}</p>
      </footer>
    </div>
  );
}

function SectionTitle({
  id,
  icon: Icon,
  title,
  subtitle,
}: {
  readonly id: string;
  readonly icon: LucideIcon;
  readonly title: string;
  readonly subtitle: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex size-10 items-center justify-center rounded-xl bg-[#F1F4F9] text-[#546176]">
        <Icon size={19} />
      </div>
      <div>
        <h2
          id={id}
          className="text-lg font-extrabold tracking-tight text-[#20242D]"
        >
          {title}
        </h2>
        <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>
      </div>
    </div>
  );
}

function JourneyCard({
  icon: Icon,
  title,
  description,
  steps,
  href,
  note,
  openLabel,
}: {
  readonly icon: LucideIcon;
  readonly title: string;
  readonly description: string;
  readonly steps: readonly string[];
  readonly href?: string;
  readonly note?: string;
  readonly openLabel: string;
}) {
  return (
    <article className="flex min-w-0 flex-col gap-3 rounded-2xl border border-[#EAECF0] bg-white p-4 shadow-sm">
      <header className="flex items-start gap-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#FFF0EC] text-[#FF5A36]">
          <Icon size={18} />
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-[#20242D]">{title}</h3>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            {description}
          </p>
        </div>
      </header>
      <ol className="list-decimal space-y-1.5 pl-5 text-xs leading-5 text-[#454B56]">
        {steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      {note ? (
        <p className="rounded-lg bg-amber-50 p-2 text-[11px] text-amber-800">
          {note}
        </p>
      ) : null}
      {href && href !== `/store/` ? (
        <a
          href={href}
          className="mt-auto inline-flex items-center gap-1 text-xs font-bold text-[#FF5A36] hover:underline"
        >
          {openLabel}
        </a>
      ) : null}
    </article>
  );
}

function HelpSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-9 w-48 rounded-lg bg-muted" />
      <div className="h-28 rounded-2xl bg-muted" />
      <div className="grid gap-4 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="h-56 rounded-2xl bg-muted" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {Array.from({ length: 2 }).map((_, index) => (
          <div key={index} className="h-56 rounded-2xl bg-muted" />
        ))}
      </div>
    </div>
  );
}
