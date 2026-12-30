/*
path :           lang/workspaceIdHelpContent.ts
tag :            ["help", "i18n", "content", "dictionary", "store", "lang"]
projectId :      <MiamMiamListo>
type :           helper
generic :        true

role :           Dictionnaire des contenus de la page Help du Workspace, par
                 locale (fr, es, en). Source de vérité des textes de la page
                 app/store/[workspaceSlug]/help/page.tsx. Ne dépend ni de React
                 ni de Next.js. Les clés de structure (sections, cartes, étapes)
                 sont stables ; seuls les libellés sont traduits.

flow :           import { HELP_CONTENT, getHelpContent } → sélection par locale
                 (fallback fr) → rendu dans la page Help.

ecosystem :      Internationalization = [
                   "@/lang/workspaceIdHelpContent.ts",
                   "@/lib/helpLocale.ts",
                   "@/components/layout/header/SelectLang.tsx",
                   "@/components/layout/AppHeader.tsx",
                 ]
relatedFiles :   ["@/lib/helpLocale.ts",
                  "@/app/store/[workspaceSlug]/help/page.tsx"]
imports :        ["@/lib/helpLocale (type AppLocale)"]
exports :        ["HELP_CONTENT", "getHelpContent", "HelpContent",
                  "HelpSection", "HelpJourney"]

useBy :          ["@/app/store/[workspaceSlug]/help/page.tsx"]

userStories :    ["*en tant qu'utilisateur je veux lire l'aide dans ma langue",
                  "*en tant que développeur je veux centraliser les traductions de l'aide"]
status :         wip
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import type { AppLocale } from "@/lib/helpLocale";

export type HelpJourney = {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly steps: readonly string[];
  readonly note?: string;
  readonly moduleHref?: string;
};

export type HelpSection = {
  readonly id: string;
  readonly title: string;
  readonly subtitle: string;
  readonly journeys: readonly HelpJourney[];
};

export type HelpContent = {
  readonly backLabel: string;
  readonly pageTitle: string;
  readonly pageDescription: (workspaceName: string) => string;
  readonly memberNotice: string;
  readonly managerNotice: (role: string) => string;
  readonly sections: readonly HelpSection[];
  readonly footerLeft: string;
  readonly footerRight: (workspaceName: string) => string;
  readonly openModuleLabel: string;
};

const FR: HelpContent = {
  backLabel: "Retour au tableau de bord",
  pageTitle: "Aide & parcours utilisateur",
  pageDescription: (name) =>
    `Guide de gestion du Workspace « ${name} » et de ses dépendances.`,
  memberNotice:
    "Votre rôle Membre limite l'accès aux marques de vos équipes. Les actions de gestion (création, modification, archivage) sont réservées aux administrateurs du Workspace.",
  managerNotice: (role) =>
    `Votre rôle ${role} vous donne accès à l'ensemble des modules du Workspace, y compris la gestion des équipes et des invitations.`,
  sections: [
    {
      id: "organization",
      title: "Organisation",
      subtitle: "Marques, établissements et équipes.",
      journeys: [
        {
          id: "brands",
          title: "Marques",
          description:
            "Une marque est une enseigne commerciale du Workspace. Elle peut être rattachée à plusieurs établissements et équipes.",
          steps: [
            "Créer une marque (nom, slug auto-généré, description, contacts).",
            "Rattacher la marque à des établissements (relation N-N via brand_site, avec un site principal optionnel).",
            "Rattacher la marque à des équipes (relation N-N via brand_team).",
            "Archiver la marque : elle est retirée des listes actives, les données historiques restent.",
          ],
          note: "Vous ne voyez que les marques accessibles par vos équipes.",
          moduleHref: "brands",
        },
        {
          id: "sites",
          title: "Établissements",
          description:
            "Un établissement (Site) est un point physique de préparation, de retrait ou de livraison. Il peut accueillir plusieurs marques.",
          steps: [
            "Créer un établissement (adresse, ville, code postal, pays, contacts).",
            "Configurer l'acceptation des commandes (acceptingOrders) et le temps de préparation moyen.",
            "Gérer les horaires (SiteOpeningHour), fermetures (SiteClosure) et zones de livraison (DeliveryZone).",
            "Rattacher l'établissement à une ou plusieurs marques (brand_site).",
          ],
          note: "Vous ne voyez que les établissements rattachés à vos marques accessibles.",
          moduleHref: "sites",
        },
        {
          id: "teams",
          title: "Équipes",
          description:
            "Une équipe regroupe des collaborateurs et peut être associée à plusieurs marques.",
          steps: [
            "Créer une équipe (nom, slug, description, ordre d'affichage).",
            "Ajouter des collaborateurs (relation Team ↔ User via member_team).",
            "Rattacher l'équipe à des marques (brand_team).",
            "Archiver l'équipe : elle est retirée de la gestion active.",
          ],
          note: "Vous ne voyez que les équipes auxquelles vous êtes affecté.",
          moduleHref: "teams",
        },
      ],
    },
    {
      id: "catalog",
      title: "Catalogue",
      subtitle: "Menus, ingrédients, recettes et groupes d'options.",
      journeys: [
        {
          id: "menus",
          title: "Menus",
          description:
            "Une carte est portée par une marque et organisée en sections et articles.",
          steps: [
            "Créer un menu pour une marque.",
            "Ajouter des sections (MenuSection) puis des articles (MenuItem).",
            "Associer chaque article à une recette (recipeMultiplier) et à des groupes d'options.",
            "Définir des exceptions par établissement (SiteMenuItem : rupture ou prix).",
          ],
          note: "Module masqué pour votre rôle.",
          moduleHref: "menus",
        },
        {
          id: "ingredients",
          title: "Ingrédients",
          description:
            "Référentiel du Workspace : unités, coûts, conversions et allergènes.",
          steps: [
            "Créer un ingrédient (unité par défaut, prix unitaire, unité d'achat).",
            "Définir des conversions (IngredientUnit) et des allergènes.",
            "Rattacher l'ingrédient à une recette source si c'est une préparation maison.",
            "Il devient stockable par établissement (Stock).",
          ],
          note: "Module masqué pour votre rôle.",
          moduleHref: "ingredients",
        },
        {
          id: "recipes",
          title: "Recettes",
          description:
            "Fiches techniques rattachées à une marque, avec ingrédients, étapes et coût estimé.",
          steps: [
            "Créer une recette (rendement, difficulté, statut).",
            "Ajouter les ingrédients (RecipeIngredientLink) et les étapes (RecipeStep).",
            "Composer des sous-recettes (RecipeComponent).",
            "Recalculer les coûts dès qu'un prix change (costStale).",
          ],
          note: "Module masqué pour votre rôle.",
          moduleHref: "recipes",
        },
        {
          id: "modifier-groups",
          title: "Groupes d'options",
          description:
            "Groupes de modificateurs (sauces, suppléments) applicables aux articles de menu.",
          steps: [
            "Créer un groupe (minSelect, maxSelect).",
            "Ajouter des modificateurs (prix, ingrédient consommé optionnel).",
            "Associer le groupe à des articles (MenuItemModifierGroup).",
            "Définir des ruptures par établissement (SiteModifier).",
          ],
          note: "Module masqué pour votre rôle.",
          moduleHref: "modifier-groups",
        },
      ],
    },
    {
      id: "inventory",
      title: "Stocks",
      subtitle: "Disponibilités par établissement et mouvements.",
      journeys: [
        {
          id: "stock",
          title: "Vue du stock",
          description:
            "Le stock est attaché à un établissement (Site) et à un ingrédient (Stock). Le disponible = quantity - reservedQuantity.",
          steps: [
            "Définir un minimum par ligne (minimumQuantity) pour les alertes.",
            "Consulter les lignes sous le seuil et les ruptures.",
            "Le stock est scopé par établissement : un site partagé par plusieurs marques ne permet pas de déduire un stock par marque.",
          ],
          note: "Module masqué pour votre rôle.",
          moduleHref: "stock",
        },
        {
          id: "stock-movements",
          title: "Mouvements",
          description:
            "Historique immuable des entrées, sorties, ajustements, pertes et productions.",
          steps: [
            "Enregistrer un mouvement (type IN / OUT / ADJUSTMENT / WASTE / PRODUCTION).",
            "La quantité est signée : + entrée, - sortie.",
            "Corriger par un nouveau mouvement, jamais par modification.",
          ],
          note: "Module masqué pour votre rôle.",
          moduleHref: "stock/movements",
        },
      ],
    },
    {
      id: "commerce",
      title: "Commandes et exploitation",
      subtitle: "Cycle restaurant et suivi.",
      journeys: [
        {
          id: "orders",
          title: "Commandes",
          description:
            "Les commandes suivent le cycle restaurant (PENDING → CONFIRMED → PREPARING → READY → PICKED_UP → DELIVERED). Le trajet du livreur est distinct (DeliveryStatus).",
          steps: [
            "Consulter les commandes du jour et par statut.",
            "Le stock est réservé à la confirmation (StockReservation) puis consommé à la préparation.",
            "La commission du Workspace est figée sur chaque commande (commissionRate).",
          ],
          note: "La route de gestion des commandes n'est pas encore présente dans l'inventaire fourni.",
          moduleHref: "",
        },
        {
          id: "reputation",
          title: "Réputation et promotions",
          description: "Avis clients et promotions actives.",
          steps: [
            "Les avis sont rattachés à un établissement (Review) et à une commande.",
            "La note moyenne du site est dénormalisée (ratingAverage, ratingCount).",
            "Les promotions sont portées par le Workspace ou la plateforme (Promotion).",
          ],
          moduleHref: "",
        },
      ],
    },
  ],
  footerLeft: "MiaMiamListo Merchant Center — Aide",
  footerRight: (name) => `Workspace : ${name}`,
  openModuleLabel: "Ouvrir le module",
};

const ES: HelpContent = {
  backLabel: "Volver al panel",
  pageTitle: "Ayuda y recorridos de usuario",
  pageDescription: (name) =>
    `Guía de gestión del Workspace « ${name} » y sus dependencias.`,
  memberNotice:
    "Tu rol Miembro limita el acceso a las marcas de tus equipos. Las acciones de gestión (crear, modificar, archivar) están reservadas a los administradores del Workspace.",
  managerNotice: (role) =>
    `Tu rol ${role} te da acceso a todos los módulos del Workspace, incluida la gestión de equipos e invitaciones.`,
  sections: [
    {
      id: "organization",
      title: "Organización",
      subtitle: "Marcas, establecimientos y equipos.",
      journeys: [
        {
          id: "brands",
          title: "Marcas",
          description:
            "Una marca es una enseña comercial del Workspace. Puede estar vinculada a varios establecimientos y equipos.",
          steps: [
            "Crear una marca (nombre, slug automático, descripción, contactos).",
            "Vincular la marca a establecimientos (relación N-N vía brand_site, con un sitio principal opcional).",
            "Vincular la marca a equipos (relación N-N vía brand_team).",
            "Archivar la marca: se retira de las listas activas, los datos históricos se conservan.",
          ],
          note: "Solo ves las marcas accesibles por tus equipos.",
          moduleHref: "brands",
        },
        {
          id: "sites",
          title: "Establecimientos",
          description:
            "Un establecimiento (Site) es un punto físico de preparación, recogida o entrega. Puede acoger varias marcas.",
          steps: [
            "Crear un establecimiento (dirección, ciudad, código postal, país, contactos).",
            "Configurar la aceptación de pedidos (acceptingOrders) y el tiempo medio de preparación.",
            "Gestionar horarios (SiteOpeningHour), cierres (SiteClosure) y zonas de entrega (DeliveryZone).",
            "Vincular el establecimiento a una o varias marcas (brand_site).",
          ],
          note: "Solo ves los establecimientos vinculados a tus marcas accesibles.",
          moduleHref: "sites",
        },
        {
          id: "teams",
          title: "Equipos",
          description:
            "Un equipo agrupa colaboradores y puede asociarse a varias marcas.",
          steps: [
            "Crear un equipo (nombre, slug, descripción, orden de visualización).",
            "Añadir colaboradores (relación Team ↔ User vía member_team).",
            "Vincular el equipo a marcas (brand_team).",
            "Archivar el equipo: se retira de la gestión activa.",
          ],
          note: "Solo ves los equipos a los que estás asignado.",
          moduleHref: "teams",
        },
      ],
    },
    {
      id: "catalog",
      title: "Catálogo",
      subtitle: "Menús, ingredientes, recetas y grupos de opciones.",
      journeys: [
        {
          id: "menus",
          title: "Menús",
          description:
            "Una carta la porta una marca y se organiza en secciones y artículos.",
          steps: [
            "Crear un menú para una marca.",
            "Añadir secciones (MenuSection) y luego artículos (MenuItem).",
            "Asociar cada artículo a una receta (recipeMultiplier) y a grupos de opciones.",
            "Definir excepciones por establecimiento (SiteMenuItem: rotura o precio).",
          ],
          note: "Módulo oculto para tu rol.",
          moduleHref: "menus",
        },
        {
          id: "ingredients",
          title: "Ingredientes",
          description:
            "Referencial del Workspace: unidades, costes, conversiones y alérgenos.",
          steps: [
            "Crear un ingrediente (unidad por defecto, precio unitario, unidad de compra).",
            "Definir conversiones (IngredientUnit) y alérgenos.",
            "Vincular el ingrediente a una receta fuente si es una preparación casera.",
            "Se vuelve almacenable por establecimiento (Stock).",
          ],
          note: "Módulo oculto para tu rol.",
          moduleHref: "ingredients",
        },
        {
          id: "recipes",
          title: "Recetas",
          description:
            "Fichas técnicas vinculadas a una marca, con ingredientes, pasos y coste estimado.",
          steps: [
            "Crear una receta (rendimiento, dificultad, estado).",
            "Añadir los ingredientes (RecipeIngredientLink) y los pasos (RecipeStep).",
            "Componer subrecetas (RecipeComponent).",
            "Recalcular los costes cuando cambie un precio (costStale).",
          ],
          note: "Módulo oculto para tu rol.",
          moduleHref: "recipes",
        },
        {
          id: "modifier-groups",
          title: "Grupos de opciones",
          description:
            "Grupos de modificadores (salsas, suplementos) aplicables a los artículos de menú.",
          steps: [
            "Crear un grupo (minSelect, maxSelect).",
            "Añadir modificadores (precio, ingrediente consumido opcional).",
            "Asociar el grupo a artículos (MenuItemModifierGroup).",
            "Definir roturas por establecimiento (SiteModifier).",
          ],
          note: "Módulo oculto para tu rol.",
          moduleHref: "modifier-groups",
        },
      ],
    },
    {
      id: "inventory",
      title: "Stocks",
      subtitle: "Disponibilidades por establecimiento y movimientos.",
      journeys: [
        {
          id: "stock",
          title: "Vista del stock",
          description:
            "El stock está vinculado a un establecimiento (Site) y a un ingrediente (Stock). Disponible = quantity - reservedQuantity.",
          steps: [
            "Definir un mínimo por línea (minimumQuantity) para las alertas.",
            "Consultar las líneas bajo umbral y las roturas.",
            "El stock está acotado por establecimiento: un sitio compartido por varias marcas no permite deducir stock por marca.",
          ],
          note: "Módulo oculto para tu rol.",
          moduleHref: "stock",
        },
        {
          id: "stock-movements",
          title: "Movimientos",
          description:
            "Histórico inmutable de entradas, salidas, ajustes, mermas y producciones.",
          steps: [
            "Registrar un movimiento (tipo IN / OUT / ADJUSTMENT / WASTE / PRODUCTION).",
            "La cantidad es firmada: + entrada, - salida.",
            "Corregir con un nuevo movimiento, nunca modificando.",
          ],
          note: "Módulo oculto para tu rol.",
          moduleHref: "stock/movements",
        },
      ],
    },
    {
      id: "commerce",
      title: "Pedidos y explotación",
      subtitle: "Ciclo restaurante y seguimiento.",
      journeys: [
        {
          id: "orders",
          title: "Pedidos",
          description:
            "Los pedidos siguen el ciclo restaurante (PENDING → CONFIRMED → PREPARING → READY → PICKED_UP → DELIVERED). El trayecto del repartidor es distinto (DeliveryStatus).",
          steps: [
            "Consultar los pedidos del día y por estado.",
            "El stock se reserva en la confirmación (StockReservation) y se consume en la preparación.",
            "La comisión del Workspace se fija en cada pedido (commissionRate).",
          ],
          note: "La ruta de gestión de pedidos aún no está presente en el inventario proporcionado.",
          moduleHref: "",
        },
        {
          id: "reputation",
          title: "Reputación y promociones",
          description: "Opiniones de clientes y promociones activas.",
          steps: [
            "Las opiniones se vinculan a un establecimiento (Review) y a un pedido.",
            "La nota media del sitio está desnormalizada (ratingAverage, ratingCount).",
            "Las promociones las porta el Workspace o la plataforma (Promotion).",
          ],
          moduleHref: "",
        },
      ],
    },
  ],
  footerLeft: "MiaMiamListo Merchant Center — Ayuda",
  footerRight: (name) => `Workspace: ${name}`,
  openModuleLabel: "Abrir el módulo",
};

const EN: HelpContent = {
  backLabel: "Back to dashboard",
  pageTitle: "Help & user journeys",
  pageDescription: (name) =>
    `Guide to managing the Workspace "${name}" and its dependencies.`,
  memberNotice:
    "Your Member role limits access to your teams' brands. Management actions (create, update, archive) are reserved for Workspace administrators.",
  managerNotice: (role) =>
    `Your ${role} role gives you access to all Workspace modules, including team and invitation management.`,
  sections: [
    {
      id: "organization",
      title: "Organization",
      subtitle: "Brands, sites and teams.",
      journeys: [
        {
          id: "brands",
          title: "Brands",
          description:
            "A brand is a commercial banner of the Workspace. It can be linked to several sites and teams.",
          steps: [
            "Create a brand (name, auto-generated slug, description, contacts).",
            "Link the brand to sites (N-N relation via brand_site, with an optional primary site).",
            "Link the brand to teams (N-N relation via brand_team).",
            "Archive the brand: it is removed from active lists, historical data is kept.",
          ],
          note: "You only see brands accessible through your teams.",
          moduleHref: "brands",
        },
        {
          id: "sites",
          title: "Sites",
          description:
            "A site is a physical preparation, pickup or delivery location. It can host several brands.",
          steps: [
            "Create a site (address, city, postal code, country, contacts).",
            "Configure order acceptance (acceptingOrders) and average prep time.",
            "Manage opening hours (SiteOpeningHour), closures (SiteClosure) and delivery zones (DeliveryZone).",
            "Link the site to one or more brands (brand_site).",
          ],
          note: "You only see sites linked to your accessible brands.",
          moduleHref: "sites",
        },
        {
          id: "teams",
          title: "Teams",
          description:
            "A team groups collaborators and can be associated with several brands.",
          steps: [
            "Create a team (name, slug, description, display order).",
            "Add collaborators (Team ↔ User relation via member_team).",
            "Link the team to brands (brand_team).",
            "Archive the team: it is removed from active management.",
          ],
          note: "You only see teams you are assigned to.",
          moduleHref: "teams",
        },
      ],
    },
    {
      id: "catalog",
      title: "Catalog",
      subtitle: "Menus, ingredients, recipes and modifier groups.",
      journeys: [
        {
          id: "menus",
          title: "Menus",
          description:
            "A menu is carried by a brand and organized into sections and items.",
          steps: [
            "Create a menu for a brand.",
            "Add sections (MenuSection) then items (MenuItem).",
            "Link each item to a recipe (recipeMultiplier) and to modifier groups.",
            "Define per-site exceptions (SiteMenuItem: out of stock or price).",
          ],
          note: "Module hidden for your role.",
          moduleHref: "menus",
        },
        {
          id: "ingredients",
          title: "Ingredients",
          description:
            "Workspace reference: units, costs, conversions and allergens.",
          steps: [
            "Create an ingredient (default unit, unit price, purchase unit).",
            "Define conversions (IngredientUnit) and allergens.",
            "Link the ingredient to a source recipe if it is a house preparation.",
            "It becomes stockable per site (Stock).",
          ],
          note: "Module hidden for your role.",
          moduleHref: "ingredients",
        },
        {
          id: "recipes",
          title: "Recipes",
          description:
            "Technical sheets linked to a brand, with ingredients, steps and estimated cost.",
          steps: [
            "Create a recipe (yield, difficulty, status).",
            "Add ingredients (RecipeIngredientLink) and steps (RecipeStep).",
            "Compose sub-recipes (RecipeComponent).",
            "Recalculate costs whenever a price changes (costStale).",
          ],
          note: "Module hidden for your role.",
          moduleHref: "recipes",
        },
        {
          id: "modifier-groups",
          title: "Option groups",
          description:
            "Modifier groups (sauces, extras) applicable to menu items.",
          steps: [
            "Create a group (minSelect, maxSelect).",
            "Add modifiers (price, optional consumed ingredient).",
            "Link the group to items (MenuItemModifierGroup).",
            "Define per-site unavailability (SiteModifier).",
          ],
          note: "Module hidden for your role.",
          moduleHref: "modifier-groups",
        },
      ],
    },
    {
      id: "inventory",
      title: "Stock",
      subtitle: "Availability per site and movements.",
      journeys: [
        {
          id: "stock",
          title: "Stock view",
          description:
            "Stock is attached to a site (Site) and an ingredient (Stock). Available = quantity - reservedQuantity.",
          steps: [
            "Set a per-line minimum (minimumQuantity) for alerts.",
            "Review lines below threshold and out-of-stock lines.",
            "Stock is scoped by site: a site shared by several brands does not allow deriving stock per brand.",
          ],
          note: "Module hidden for your role.",
          moduleHref: "stock",
        },
        {
          id: "stock-movements",
          title: "Movements",
          description:
            "Immutable history of inbound, outbound, adjustments, waste and production.",
          steps: [
            "Record a movement (type IN / OUT / ADJUSTMENT / WASTE / PRODUCTION).",
            "Quantity is signed: + inbound, - outbound.",
            "Correct with a new movement, never by editing.",
          ],
          note: "Module hidden for your role.",
          moduleHref: "stock/movements",
        },
      ],
    },
    {
      id: "commerce",
      title: "Orders and operations",
      subtitle: "Restaurant cycle and tracking.",
      journeys: [
        {
          id: "orders",
          title: "Orders",
          description:
            "Orders follow the restaurant cycle (PENDING → CONFIRMED → PREPARING → READY → PICKED_UP → DELIVERED). Courier tracking is separate (DeliveryStatus).",
          steps: [
            "Review today's orders and orders by status.",
            "Stock is reserved on confirmation (StockReservation) then consumed during preparation.",
            "The Workspace commission is frozen on each order (commissionRate).",
          ],
          note: "The order management route is not yet present in the provided inventory.",
          moduleHref: "",
        },
        {
          id: "reputation",
          title: "Reputation and promotions",
          description: "Customer reviews and active promotions.",
          steps: [
            "Reviews are linked to a site (Review) and to an order.",
            "The site average rating is denormalized (ratingAverage, ratingCount).",
            "Promotions are carried by the Workspace or the platform (Promotion).",
          ],
          moduleHref: "",
        },
      ],
    },
  ],
  footerLeft: "MiaMiamListo Merchant Center — Help",
  footerRight: (name) => `Workspace: ${name}`,
  openModuleLabel: "Open module",
};

export const HELP_CONTENT: Record<AppLocale, HelpContent> = {
  fr: FR,
  es: ES,
  en: EN,
};

export function getHelpContent(locale: AppLocale): HelpContent {
  return HELP_CONTENT[locale] ?? FR;
}
