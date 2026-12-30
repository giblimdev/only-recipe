/*
path :           app/store/[workspaceSlug]/help/page.tsx
tag :            ["store", "workspace", "help", "documentation", "user-journeys"]
projectId:       <MiamMiamListo>
type:            page
generic:         false

role:            Page d'aide du Workspace. Décrit les parcours utilisateur pour
                 gérer l'ensemble d'un Workspace et ses dépendances (features
                 Store), en cohérence avec schema.prisma : Organisation
                 (Marques, Sites, Équipes), Catalogue (Menus, Ingrédients,
                 Recettes, Groupes d'options), Stocks (Stock, Mouvements,
                 Réservations), Commandes, Réputation/Promotions. Affiche un
                 bouton retour (BackButton) vers le dashboard Workspace. Adapte
                 le contenu au rôle (MEMBER vs OWNER|ADMIN|GUEST).

flow:            HelpPage (Suspense) → HelpContent → getStoreSession (redirect
                 login) → getStoreWorkspaceBySlug (notFound) →
                 getStoreMembership (rôle) → rendu BackButton + en-tête +
                 sections de parcours (organisation, catalogue, stock,
                 commandes, réputation) avec notes de scoping par rôle.

ecosystem:       Workspace = [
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
relatedFiles:    ["@/components/ui/BackButton.tsx",
                  "@/lib/server/store/workspaces/runtime.ts",
                  "@/app/store/[workspaceSlug]/page.tsx"]
imports:         ["react (Suspense)",
                  "next/navigation (notFound, redirect)",
                  "lucide-react (BookOpen, Building2, ClipboardList, MapPin, Package, ShoppingBag, Tags, Users, Warehouse)",
                  "@/components/ui/BackButton (BackButton)",
                  "@/lib/server/store/workspaces/runtime (getStoreSession, getStoreMembership, getStoreWorkspaceBySlug)"]
exports:         ["default (HelpPage)"]

useBy:           ["@/app/store/[workspaceSlug]/page.tsx"]

userStories:     ["*en tant que professionnel je veux comprendre comment gérer mon workspace et ses dépendances",
                  "*en tant que nouveau membre je veux un guide des parcours utilisateur"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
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
} from "lucide-react";

import { BackButton } from "@/components/ui/BackButton";
import {
  getStoreSession,
  getStoreMembership,
  getStoreWorkspaceBySlug,
} from "@/lib/server/store/workspaces/runtime";

type PageProps = {
  readonly params: Promise<{ workspaceSlug: string }>;
};

export default function HelpPage({ params }: PageProps) {
  return (
    <Suspense fallback={<HelpSkeleton />}>
      <HelpContent params={params} />
    </Suspense>
  );
}

async function HelpContent({ params }: PageProps) {
  const { workspaceSlug } = await params;
  const session = await getStoreSession();
  if (!session?.user?.id) redirect("/auth/login");

  const workspace = await getStoreWorkspaceBySlug(workspaceSlug);
  if (!workspace || workspace.deletedAt) notFound();

  const membership = await getStoreMembership(workspace.id, session.user.id);
  const isMemberScoped = membership.role === "MEMBER";
  const isManager =
    membership.role === "OWNER" || membership.role === "ADMIN";

  return (
    <div className="space-y-8">
      <div>
        <BackButton href={`/store/${workspaceSlug}`} label="Retour au tableau de bord" />
      </div>

      <header className="overflow-hidden rounded-2xl border border-[#EAECF0] bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-[#FFF0EC] text-[#FF5A36]">
            <BookOpen size={20} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#20242D]">
              Aide & parcours utilisateur
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Guide de gestion du Workspace « {workspace.name} » et de ses
              dépendances.
            </p>
          </div>
        </div>
        {isMemberScoped ? (
          <p className="mt-4 rounded-xl bg-[#F1F8FF] p-3 text-xs text-[#496784]">
            Votre rôle <strong>Membre</strong> limite l&apos;accès aux marques
            de vos équipes. Les actions de gestion (création, modification,
            archivage) sont réservées aux administrateurs du Workspace.
          </p>
        ) : null}
        {isManager ? (
          <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">
            Votre rôle <strong>{membership.role}</strong> vous donne accès à
            l&apos;ensemble des modules du Workspace, y compris la gestion des
            équipes et des invitations.
          </p>
        ) : null}
      </header>

      <section aria-labelledby="help-organization-title" className="space-y-4">
        <SectionTitle
          id="help-organization-title"
          icon={Building2}
          title="Organisation"
          subtitle="Marques, établissements et équipes."
        />
        <div className="grid gap-4 lg:grid-cols-3">
          <JourneyCard
            icon={Tags}
            title="Marques"
            href={`/store/${workspaceSlug}/brands`}
            description="Une marque est une enseigne commerciale du Workspace. Elle peut être rattachée à plusieurs établissements et équipes."
            steps={[
              "Créer une marque (nom, slug auto-généré, description, contacts).",
              "Rattacher la marque à des établissements (relation N-N via brand_site, avec un site principal optionnel).",
              "Rattacher la marque à des équipes (relation N-N via brand_team).",
              "Archiver la marque : elle est retirée des listes actives, les données historiques restent.",
            ]}
            note={
              isMemberScoped
                ? "Vous ne voyez que les marques accessibles par vos équipes."
                : undefined
            }
          />
          <JourneyCard
            icon={MapPin}
            title="Établissements"
            href={`/store/${workspaceSlug}/sites`}
            description="Un établissement (Site) est un point physique de préparation, de retrait ou de livraison. Il peut accueillir plusieurs marques."
            steps={[
              "Créer un établissement (adresse, ville, code postal, pays, contacts).",
              "Configurer l'acceptation des commandes (acceptingOrders) et le temps de préparation moyen.",
              "Gérer les horaires (SiteOpeningHour), fermetures (SiteClosure) et zones de livraison (DeliveryZone).",
              "Rattacher l'établissement à une ou plusieurs marques (brand_site).",
            ]}
            note={
              isMemberScoped
                ? "Vous ne voyez que les établissements rattachés à vos marques accessibles."
                : undefined
            }
          />
          <JourneyCard
            icon={Users}
            title="Équipes"
            href={`/store/${workspaceSlug}/teams`}
            description="Une équipe regroupe des collaborateurs et peut être associée à plusieurs marques."
            steps={[
              "Créer une équipe (nom, slug, description, ordre d'affichage).",
              "Ajouter des collaborateurs (relation Team ↔ User via member_team).",
              "Rattacher l'équipe à des marques (brand_team).",
              "Archiver l'équipe : elle est retirée de la gestion active.",
            ]}
            note={
              isMemberScoped
                ? "Vous ne voyez que les équipes auxquelles vous êtes affecté."
                : undefined
            }
          />
        </div>
      </section>

      <section aria-labelledby="help-catalog-title" className="space-y-4">
        <SectionTitle
          id="help-catalog-title"
          icon={ClipboardList}
          title="Catalogue"
          subtitle="Menus, ingrédients, recettes et groupes d'options."
        />
        <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
          <JourneyCard
            icon={ClipboardList}
            title="Menus"
            href={`/store/${workspaceSlug}/menus`}
            description="Une carte est portée par une marque et organisée en sections et articles."
            steps={[
              "Créer un menu pour une marque.",
              "Ajouter des sections (MenuSection) puis des articles (MenuItem).",
              "Associer chaque article à une recette (recipeMultiplier) et à des groupes d'options.",
              "Définir des exceptions par établissement (SiteMenuItem : rupture ou prix).",
            ]}
            note={isMemberScoped ? "Module masqué pour votre rôle." : undefined}
          />
          <JourneyCard
            icon={Package}
            title="Ingrédients"
            href={`/store/${workspaceSlug}/ingredients`}
            description="Référentiel du Workspace : unités, coûts, conversions et allergènes."
            steps={[
              "Créer un ingrédient (unité par défaut, prix unitaire, unité d'achat).",
              "Définir des conversions (IngredientUnit) et des allergènes.",
              "Rattacher l'ingrédient à une recette source si c'est une préparation maison.",
              "Il devient stockable par établissement (Stock).",
            ]}
            note={isMemberScoped ? "Module masqué pour votre rôle." : undefined}
          />
          <JourneyCard
            icon={BookOpen}
            title="Recettes"
            href={`/store/${workspaceSlug}/recipes`}
            description="Fiches techniques rattachées à une marque, avec ingrédients, étapes et coût estimé."
            steps={[
              "Créer une recette (rendement, difficulté, statut).",
              "Ajouter les ingrédients (RecipeIngredientLink) et les étapes (RecipeStep).",
              "Composer des sous-recettes (RecipeComponent).",
              "Recalculer les coûts dès qu'un prix change (costStale).",
            ]}
            note={isMemberScoped ? "Module masqué pour votre rôle." : undefined}
          />
          <JourneyCard
            icon={Package}
            title="Groupes d'options"
            href={`/store/${workspaceSlug}/modifier-groups`}
            description="Groupes de modificateurs (sauces, suppléments) applicables aux articles de menu."
            steps={[
              "Créer un groupe (minSelect, maxSelect).",
              "Ajouter des modificateurs (prix, ingrédient consommé optionnel).",
              "Associer le groupe à des articles (MenuItemModifierGroup).",
              "Définir des ruptures par établissement (SiteModifier).",
            ]}
            note={isMemberScoped ? "Module masqué pour votre rôle." : undefined}
          />
        </div>
      </section>

      <section aria-labelledby="help-inventory-title" className="space-y-4">
        <SectionTitle
          id="help-inventory-title"
          icon={Warehouse}
          title="Stocks"
          subtitle="Disponibilités par établissement et mouvements."
        />
        <div className="grid gap-4 lg:grid-cols-2">
          <JourneyCard
            icon={Warehouse}
            title="Vue du stock"
            href={`/store/${workspaceSlug}/stock`}
            description="Le stock est attaché à un établissement (Site) et à un ingrédient (Stock). Le disponible = quantity - reservedQuantity."
            steps={[
              "Définir un minimum par ligne (minimumQuantity) pour les alertes.",
              "Consulter les lignes sous le seuil et les ruptures.",
              "Le stock est scopé par établissement : un site partagé par plusieurs marques ne permet pas de déduire un stock par marque.",
            ]}
            note={isMemberScoped ? "Module masqué pour votre rôle." : undefined}
          />
          <JourneyCard
            icon={Warehouse}
            title="Mouvements"
            href={`/store/${workspaceSlug}/stock/movements`}
            description="Historique immuable des entrées, sorties, ajustements, pertes et productions."
            steps={[
              "Enregistrer un mouvement (type IN / OUT / ADJUSTMENT / WASTE / PRODUCTION).",
              "La quantité est signée : + entrée, - sortie.",
              "Corriger par un nouveau mouvement, jamais par modification.",
            ]}
            note={isMemberScoped ? "Module masqué pour votre rôle." : undefined}
          />
        </div>
      </section>

      <section aria-labelledby="help-commerce-title" className="space-y-4">
        <SectionTitle
          id="help-commerce-title"
          icon={ShoppingBag}
          title="Commandes et exploitation"
          subtitle="Cycle restaurant et suivi."
        />
        <div className="grid gap-4 lg:grid-cols-2">
          <JourneyCard
            icon={ShoppingBag}
            title="Commandes"
            href={`/store/${workspaceSlug}`}
            description="Les commandes suivent le cycle restaurant (PENDING → CONFIRMED → PREPARING → READY → PICKED_UP → DELIVERED). Le trajet du livreur est distinct (DeliveryStatus)."
            steps={[
              "Consulter les commandes du jour et par statut.",
              "Le stock est réservé à la confirmation (StockReservation) puis consommé à la préparation.",
              "La commission du Workspace est figée sur chaque commande (commissionRate).",
            ]}
            note="La route de gestion des commandes n'est pas encore présente dans l'inventaire fourni."
          />
          <JourneyCard
            icon={Tags}
            title="Réputation et promotions"
            href={`/store/${workspaceSlug}`}
            description="Avis clients et promotions actives."
            steps={[
              "Les avis sont rattachés à un établissement (Review) et à une commande.",
              "La note moyenne du site est dénormalisée (ratingAverage, ratingCount).",
              "Les promotions sont portées par le Workspace ou la plateforme (Promotion).",
            ]}
          />
        </div>
      </section>

      <footer className="flex flex-col gap-2 border-t border-[#E8EAF0] pt-5 text-[11px] text-[#9299A5] sm:flex-row sm:items-center sm:justify-between">
        <p>MiaMiamListo Merchant Center — Aide</p>
        <p>Workspace : {workspace.name}</p>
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
  readonly icon: typeof Building2;
  readonly title: string;
  readonly subtitle: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex size-10 items-center justify-center rounded-xl bg-[#F1F4F9] text-[#546176]">
        <Icon size={19} />
      </div>
      <div>
        <h2 id={id} className="text-lg font-extrabold tracking-tight text-[#20242D]">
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
}: {
  readonly icon: typeof Building2;
  readonly title: string;
  readonly description: string;
  readonly steps: readonly string[];
  readonly href?: string;
  readonly note?: string;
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
      {href ? (
        <a
          href={href}
          className="mt-auto inline-flex items-center gap-1 text-xs font-bold text-[#FF5A36] hover:underline"
        >
          Ouvrir le module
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