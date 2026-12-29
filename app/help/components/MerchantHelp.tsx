/*
path :           app/help/components/MerchantHelp.tsx
tag :            ["genesis", "help", "merchant", "documentation", "i18n", "client-component"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Centre d'aide pour les commerçants, restaurants,
                 magasins et prestataires de services. Reçoit la locale
                 courante en prop depuis HelpAudienceTabs et sélectionne
                 le dictionnaire correspondant dans translations (fr, es,
                 en). Affiche un hero, un sélecteur de type d'activité,
                 des sections par activité, des sections communes, une
                 FAQ repliable et un bloc support.

flow:            MerchantHelp(locale) → translations[locale] → sélection
                 des sections selon selectedBusiness → rendu du hero, du
                 sélecteur d'activité, des sections dépliables et de la
                 FAQ.

ecosystem:       GenesisHelp = [
                   "@/app/help/HelpAudienceTabs.tsx",
                   "@/app/help/components/MerchantHelp.tsx",
                   "@/app/help/page.tsx",
                 ]

relatedFiles:    [
                   "@/app/help/HelpAudienceTabs.tsx",
                   "@/app/help/page.tsx",
                   "@/lib/helpLocale.ts",
                 ]

imports:         [
                   "react",
                   "lucide-react",
                   "@/lib/helpLocale",
                 ]

exports:         ["default MerchantHelp", "MerchantHelpProps"]

useBy:           ["@/app/help/HelpAudienceTabs.tsx"]

userStories:     [
                   "*en tant que commerçant je veux consulter l'aide dans ma langue",
                   "*en tant que commerçant je veux voir les instructions adaptées à mon activité",
                   "*en tant que commerçant je veux parcourir une FAQ sur mon espace",
                 ]

status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/

"use client";

import { useState } from "react";
import {
  Store,
  Utensils,
  BriefcaseBusiness,
  ClipboardList,
  Package,
  ShoppingBag,
  Bike,
  Wallet,
  Settings,
  Users,
  CheckCircle2,
  CircleHelp,
  ChevronDown,
  ChevronRight,
  ChartNoAxesCombined,
  ShieldCheck,
  Headphones,
  CalendarDays,
  CookingPot,
  Tag,
  Smartphone,
  type LucideIcon,
} from "lucide-react";

import type { AppLocale } from "@/lib/helpLocale";

/* -------------------------------------------------------------------------- */
/* TYPES                                                                      */
/* -------------------------------------------------------------------------- */

export type MerchantHelpProps = {
  readonly locale?: AppLocale;
};

type HelpItem = {
  title: string;
  description: string;
};

type HelpSection = {
  title: string;
  description: string;
  icon: LucideIcon;
  color: string;
  background: string;
  items: HelpItem[];
};

type FAQItem = {
  question: string;
  answer: string;
};

type MerchantCopy = {
  badge: string;
  title: string;
  subtitle: string;
  introduction: string;
  businessTitle: string;
  businessDescription: string;
  businessTypes: {
    restaurant: string;
    shop: string;
    service: string;
  };
  sectionsTitle: string;
  sectionsDescription: string;
  commonTitle: string;
  commonDescription: string;
  commonSections: HelpSection[];
  activitySections: Record<"restaurant" | "shop" | "service", HelpSection[]>;
  faqTitle: string;
  faqDescription: string;
  faqs: FAQItem[];
  supportTitle: string;
  supportDescription: string;
  supportButton: string;
  footer: string;
  selectBusiness: string;
  showMore: string;
  showLess: string;
};

/* -------------------------------------------------------------------------- */
/* TRANSLATIONS                                                               */
/* -------------------------------------------------------------------------- */

const translations: Record<AppLocale, MerchantCopy> = {
  es: {
    badge: "CENTRO DE AYUDA · GENESIS",
    title: "Centro de ayuda para comerciantes",
    subtitle:
      "Todo lo que necesitas para administrar tu negocio y vender en Genesis.",
    introduction:
      "Genesis conecta a los clientes con restaurantes, tiendas y prestadores de servicios. Desde este espacio puedes aprender a configurar tu negocio, gestionar tus productos, recibir pedidos y controlar tu actividad.",
    businessTitle: "¿Qué tipo de negocio administras?",
    businessDescription:
      "Selecciona tu actividad para consultar las instrucciones correspondientes.",
    businessTypes: {
      restaurant: "Restaurante",
      shop: "Tienda",
      service: "Prestador de servicios",
    },
    sectionsTitle: "Herramientas para tu negocio",
    sectionsDescription:
      "Consulta las funciones disponibles para gestionar tu actividad.",
    commonTitle: "Funciones comunes",
    commonDescription:
      "Estas herramientas están disponibles para todos los comerciantes.",
    commonSections: [
      {
        title: "Perfil del negocio",
        description:
          "Configura la información que los clientes verán en Genesis.",
        icon: Store,
        color: "text-blue-700",
        background: "bg-blue-50",
        items: [
          {
            title: "Información general",
            description:
              "Edita el nombre comercial, la descripción, la dirección y los datos de contacto.",
          },
          {
            title: "Imágenes y presentación",
            description:
              "Añade el logotipo y fotografías para presentar tu negocio.",
          },
          {
            title: "Horarios de atención",
            description:
              "Define tus días y horarios de apertura, así como tus cierres excepcionales.",
          },
        ],
      },
      {
        title: "Gestión de pedidos",
        description: "Consulta y administra las solicitudes recibidas.",
        icon: ClipboardList,
        color: "text-violet-700",
        background: "bg-violet-50",
        items: [
          {
            title: "Recibir pedidos",
            description:
              "Consulta los nuevos pedidos y verifica sus detalles antes de aceptarlos.",
          },
          {
            title: "Actualizar estados",
            description:
              "Informa al cliente cuando el pedido ha sido aceptado, preparado o está listo.",
          },
          {
            title: "Historial",
            description:
              "Consulta los pedidos anteriores y revisa su información.",
          },
        ],
      },
      {
        title: "Pagos y finanzas",
        description: "Consulta las operaciones financieras de tu negocio.",
        icon: Wallet,
        color: "text-emerald-700",
        background: "bg-emerald-50",
        items: [
          {
            title: "Ventas",
            description:
              "Consulta los importes de tus ventas y el detalle de las operaciones.",
          },
          {
            title: "Comisiones",
            description:
              "Revisa las comisiones y los cargos aplicados a tus transacciones.",
          },
          {
            title: "Liquidaciones",
            description:
              "Consulta los pagos pendientes y las liquidaciones realizadas.",
          },
        ],
      },
      {
        title: "Equipo y usuarios",
        description: "Organiza el acceso de las personas que trabajan contigo.",
        icon: Users,
        color: "text-orange-700",
        background: "bg-orange-50",
        items: [
          {
            title: "Invitar colaboradores",
            description:
              "Añade a las personas que necesitan acceder al espacio de tu negocio.",
          },
          {
            title: "Roles y permisos",
            description:
              "Asigna permisos según las responsabilidades de cada colaborador.",
          },
          {
            title: "Seguridad",
            description:
              "Mantén protegidos los accesos y revisa los usuarios autorizados.",
          },
        ],
      },
      {
        title: "Estadísticas",
        description: "Comprende el rendimiento y la evolución de tu negocio.",
        icon: ChartNoAxesCombined,
        color: "text-cyan-700",
        background: "bg-cyan-50",
        items: [
          {
            title: "Actividad comercial",
            description: "Consulta la evolución de tus pedidos y ventas.",
          },
          {
            title: "Productos y servicios",
            description:
              "Identifica los productos o servicios con mayor actividad.",
          },
          {
            title: "Seguimiento",
            description:
              "Utiliza los indicadores disponibles para supervisar tu negocio.",
          },
        ],
      },
      {
        title: "Configuración",
        description:
          "Personaliza las opciones de funcionamiento de tu espacio.",
        icon: Settings,
        color: "text-slate-700",
        background: "bg-slate-100",
        items: [
          {
            title: "Datos de la cuenta",
            description: "Consulta y actualiza la información de tu cuenta.",
          },
          {
            title: "Notificaciones",
            description: "Configura las alertas relacionadas con tu actividad.",
          },
          {
            title: "Preferencias",
            description: "Gestiona las opciones disponibles para tu negocio.",
          },
        ],
      },
    ],
    activitySections: {
      restaurant: [
        {
          title: "Carta y menú",
          description: "Organiza la oferta gastronómica de tu restaurante.",
          icon: Utensils,
          color: "text-rose-700",
          background: "bg-rose-50",
          items: [
            {
              title: "Crear categorías",
              description:
                "Organiza tu carta en categorías como entradas, platos principales, postres y bebidas.",
            },
            {
              title: "Añadir productos",
              description:
                "Registra el nombre, la descripción, el precio y las fotografías de cada plato.",
            },
            {
              title: "Opciones y complementos",
              description:
                "Configura tamaños, ingredientes adicionales, acompañamientos y opciones disponibles.",
            },
            {
              title: "Disponibilidad",
              description:
                "Activa o desactiva productos según tus existencias y tu capacidad de preparación.",
            },
          ],
        },
        {
          title: "Preparación y cocina",
          description: "Organiza el trabajo de tu equipo durante el servicio.",
          icon: CookingPot,
          color: "text-amber-700",
          background: "bg-amber-50",
          items: [
            {
              title: "Control de pedidos",
              description:
                "Consulta los pedidos pendientes y organiza su preparación.",
            },
            {
              title: "Tiempos de preparación",
              description:
                "Indica los tiempos estimados para que los clientes reciban información adecuada.",
            },
            {
              title: "Pedidos listos",
              description:
                "Actualiza el estado cuando el pedido esté preparado para su entrega o recogida.",
            },
          ],
        },
        {
          title: "Entrega y recogida",
          description: "Define cómo reciben los clientes sus pedidos.",
          icon: Bike,
          color: "text-indigo-700",
          background: "bg-indigo-50",
          items: [
            {
              title: "Entrega a domicilio",
              description:
                "Configura las modalidades de entrega disponibles para tu restaurante.",
            },
            {
              title: "Recogida en el establecimiento",
              description:
                "Permite que los clientes recojan sus pedidos directamente en tu local.",
            },
            {
              title: "Coordinación",
              description:
                "Prepara los pedidos para facilitar su entrega al repartidor o al cliente.",
            },
          ],
        },
      ],
      shop: [
        {
          title: "Catálogo de productos",
          description: "Crea y organiza el catálogo de tu tienda.",
          icon: ShoppingBag,
          color: "text-fuchsia-700",
          background: "bg-fuchsia-50",
          items: [
            {
              title: "Crear categorías",
              description:
                "Organiza los productos por familias, tipos o departamentos.",
            },
            {
              title: "Añadir productos",
              description:
                "Registra nombres, descripciones, precios, fotografías y referencias.",
            },
            {
              title: "Variantes",
              description:
                "Configura las opciones disponibles, como tallas, colores o formatos.",
            },
          ],
        },
        {
          title: "Inventario y existencias",
          description: "Mantén actualizado el estado de tus productos.",
          icon: Package,
          color: "text-teal-700",
          background: "bg-teal-50",
          items: [
            {
              title: "Control de existencias",
              description: "Consulta y actualiza las cantidades disponibles.",
            },
            {
              title: "Productos agotados",
              description:
                "Desactiva temporalmente los productos que no estén disponibles.",
            },
            {
              title: "Actualización de precios",
              description:
                "Mantén los precios y las condiciones comerciales actualizados.",
            },
          ],
        },
        {
          title: "Promociones y ofertas",
          description: "Destaca productos y crea propuestas comerciales.",
          icon: Tag,
          color: "text-pink-700",
          background: "bg-pink-50",
          items: [
            {
              title: "Descuentos",
              description:
                "Configura descuentos y ofertas cuando esta función esté disponible.",
            },
            {
              title: "Combos",
              description:
                "Agrupa productos para ofrecer propuestas comerciales.",
            },
            {
              title: "Productos destacados",
              description:
                "Da visibilidad a los productos que deseas promocionar.",
            },
          ],
        },
      ],
      service: [
        {
          title: "Catálogo de servicios",
          description: "Presenta claramente los servicios que ofreces.",
          icon: BriefcaseBusiness,
          color: "text-purple-700",
          background: "bg-purple-50",
          items: [
            {
              title: "Crear servicios",
              description:
                "Registra el nombre, la descripción y el precio de cada servicio.",
            },
            {
              title: "Duración y condiciones",
              description:
                "Indica la duración estimada y las condiciones de prestación.",
            },
            {
              title: "Imágenes",
              description:
                "Añade fotografías para mostrar el resultado o el tipo de servicio.",
            },
          ],
        },
        {
          title: "Agenda y disponibilidad",
          description: "Organiza las reservas y los horarios de atención.",
          icon: CalendarDays,
          color: "text-blue-700",
          background: "bg-blue-50",
          items: [
            {
              title: "Horarios disponibles",
              description:
                "Define los horarios en los que puedes atender a tus clientes.",
            },
            {
              title: "Gestión de reservas",
              description:
                "Consulta las solicitudes y administra las reservas recibidas.",
            },
            {
              title: "Cambios y cancelaciones",
              description:
                "Consulta las condiciones aplicables a las modificaciones de una reserva.",
            },
          ],
        },
        {
          title: "Atención al cliente",
          description: "Gestiona la comunicación con tus clientes.",
          icon: Headphones,
          color: "text-emerald-700",
          background: "bg-emerald-50",
          items: [
            {
              title: "Solicitudes",
              description:
                "Consulta las solicitudes de información y de contratación.",
            },
            {
              title: "Seguimiento",
              description:
                "Mantén informado al cliente sobre el estado de su solicitud.",
            },
            {
              title: "Calidad del servicio",
              description:
                "Utiliza las opiniones recibidas para mejorar tu oferta.",
            },
          ],
        },
      ],
    },
    faqTitle: "Preguntas frecuentes",
    faqDescription:
      "Respuestas a algunas de las preguntas más habituales de los comerciantes.",
    faqs: [
      {
        question: "¿Cómo puedo registrar mi negocio?",
        answer:
          "Accede a tu espacio de comerciante y completa la información solicitada: datos del negocio, dirección, contacto y actividad. Según el tipo de negocio, también podrás configurar tu catálogo, carta o servicios.",
      },
      {
        question: "¿Cómo puedo modificar mis productos o servicios?",
        answer:
          "Accede a la sección correspondiente de tu espacio de gestión. Desde allí podrás actualizar las descripciones, los precios, las fotografías y la disponibilidad de los elementos de tu catálogo.",
      },
      {
        question: "¿Cómo sé si he recibido un pedido?",
        answer:
          "Los pedidos recibidos aparecen en la sección de gestión de pedidos. Si las notificaciones están habilitadas, también podrás recibir alertas sobre nuevas solicitudes.",
      },
      {
        question: "¿Puedo cerrar temporalmente mi negocio?",
        answer:
          "La disponibilidad de tu negocio y de tus productos puede gestionarse desde las opciones correspondientes, según las funciones habilitadas para tu cuenta.",
      },
      {
        question: "¿Dónde puedo consultar mis ventas?",
        answer:
          "Consulta las secciones de ventas, pagos o estadísticas de tu espacio de comerciante para revisar la información disponible.",
      },
      {
        question: "¿Cómo puedo añadir colaboradores?",
        answer:
          "Si tu cuenta dispone de gestión de equipo, podrás invitar colaboradores y asignarles los permisos correspondientes a sus responsabilidades.",
      },
    ],
    supportTitle: "¿Necesitas ayuda adicional?",
    supportDescription:
      "Si no encuentras la respuesta que buscas, ponte en contacto con el equipo de soporte de Genesis.",
    supportButton: "Consultar soporte",
    footer: "Genesis · Herramientas para gestionar y desarrollar tu negocio.",
    selectBusiness: "Selecciona tu actividad",
    showMore: "Ver instrucciones",
    showLess: "Ocultar instrucciones",
  },

  fr: {
    badge: "CENTRE D'AIDE · GENESIS",
    title: "Centre d'aide des commerçants",
    subtitle:
      "Tout ce dont vous avez besoin pour gérer votre activité sur Genesis.",
    introduction:
      "Genesis met en relation les clients avec les restaurants, les magasins et les prestataires de services. Cet espace vous accompagne dans la configuration de votre activité, la gestion de votre catalogue et le suivi de vos commandes.",
    businessTitle: "Quel type d'activité gérez-vous ?",
    businessDescription:
      "Sélectionnez votre activité pour consulter les instructions correspondantes.",
    businessTypes: {
      restaurant: "Restaurant",
      shop: "Magasin",
      service: "Prestataire de services",
    },
    sectionsTitle: "Les outils de votre activité",
    sectionsDescription:
      "Découvrez les fonctionnalités disponibles pour gérer votre activité.",
    commonTitle: "Fonctionnalités communes",
    commonDescription: "Ces outils sont disponibles pour tous les commerçants.",
    commonSections: [
      {
        title: "Profil de l'établissement",
        description: "Configurez les informations visibles par les clients.",
        icon: Store,
        color: "text-blue-700",
        background: "bg-blue-50",
        items: [
          {
            title: "Informations générales",
            description:
              "Modifiez le nom commercial, la description, l'adresse et les coordonnées.",
          },
          {
            title: "Images et présentation",
            description:
              "Ajoutez votre logo et des photos de votre établissement.",
          },
          {
            title: "Horaires d'ouverture",
            description: "Définissez vos jours et horaires d'ouverture.",
          },
        ],
      },
      {
        title: "Gestion des commandes",
        description: "Consultez et gérez les demandes reçues.",
        icon: ClipboardList,
        color: "text-violet-700",
        background: "bg-violet-50",
        items: [
          {
            title: "Réception des commandes",
            description:
              "Consultez les nouvelles commandes et vérifiez leurs détails.",
          },
          {
            title: "Mise à jour des statuts",
            description: "Informez le client de l'avancement de sa commande.",
          },
          {
            title: "Historique",
            description: "Consultez les commandes précédentes.",
          },
        ],
      },
      {
        title: "Paiements et finances",
        description: "Consultez les opérations financières.",
        icon: Wallet,
        color: "text-emerald-700",
        background: "bg-emerald-50",
        items: [
          {
            title: "Ventes",
            description: "Consultez le détail de vos ventes.",
          },
          {
            title: "Commissions",
            description: "Vérifiez les commissions appliquées.",
          },
          {
            title: "Versements",
            description: "Consultez les paiements et les versements réalisés.",
          },
        ],
      },
      {
        title: "Équipe et utilisateurs",
        description: "Organisez les accès de vos collaborateurs.",
        icon: Users,
        color: "text-orange-700",
        background: "bg-orange-50",
        items: [
          {
            title: "Inviter des collaborateurs",
            description:
              "Ajoutez les personnes autorisées à accéder à votre espace.",
          },
          {
            title: "Rôles et permissions",
            description:
              "Attribuez les permissions adaptées à chaque fonction.",
          },
          {
            title: "Sécurité",
            description: "Contrôlez les accès autorisés.",
          },
        ],
      },
      {
        title: "Statistiques",
        description: "Suivez les performances de votre activité.",
        icon: ChartNoAxesCombined,
        color: "text-cyan-700",
        background: "bg-cyan-50",
        items: [
          {
            title: "Activité commerciale",
            description: "Suivez l'évolution de vos commandes et ventes.",
          },
          {
            title: "Produits et services",
            description: "Identifiez les éléments les plus demandés.",
          },
          {
            title: "Suivi",
            description: "Utilisez les indicateurs disponibles.",
          },
        ],
      },
      {
        title: "Paramètres",
        description: "Personnalisez votre espace de gestion.",
        icon: Settings,
        color: "text-slate-700",
        background: "bg-slate-100",
        items: [
          {
            title: "Informations du compte",
            description:
              "Consultez et modifiez les informations de votre compte.",
          },
          {
            title: "Notifications",
            description: "Configurez les alertes liées à votre activité.",
          },
          {
            title: "Préférences",
            description: "Gérez les options disponibles.",
          },
        ],
      },
    ],
    activitySections: {
      restaurant: [
        {
          title: "Carte et menu",
          description: "Organisez votre offre gastronomique.",
          icon: Utensils,
          color: "text-rose-700",
          background: "bg-rose-50",
          items: [
            {
              title: "Créer des catégories",
              description: "Organisez entrées, plats, desserts et boissons.",
            },
            {
              title: "Ajouter des produits",
              description:
                "Enregistrez le nom, la description, le prix et les photos.",
            },
            {
              title: "Options et suppléments",
              description:
                "Configurez les tailles, ingrédients et accompagnements.",
            },
            {
              title: "Disponibilité",
              description:
                "Activez ou désactivez les produits selon vos stocks.",
            },
          ],
        },
        {
          title: "Préparation et cuisine",
          description: "Organisez le travail de votre équipe.",
          icon: CookingPot,
          color: "text-amber-700",
          background: "bg-amber-50",
          items: [
            {
              title: "Suivi des commandes",
              description: "Consultez les commandes à préparer.",
            },
            {
              title: "Temps de préparation",
              description: "Indiquez les délais estimés.",
            },
            {
              title: "Commandes prêtes",
              description: "Mettez à jour le statut des commandes préparées.",
            },
          ],
        },
        {
          title: "Livraison et retrait",
          description: "Définissez les modalités de réception.",
          icon: Bike,
          color: "text-indigo-700",
          background: "bg-indigo-50",
          items: [
            {
              title: "Livraison à domicile",
              description: "Configurez les modalités de livraison disponibles.",
            },
            {
              title: "Retrait sur place",
              description: "Permettez aux clients de récupérer leur commande.",
            },
            {
              title: "Coordination",
              description: "Préparez les commandes pour leur remise.",
            },
          ],
        },
      ],
      shop: [
        {
          title: "Catalogue de produits",
          description: "Créez et organisez votre catalogue.",
          icon: ShoppingBag,
          color: "text-fuchsia-700",
          background: "bg-fuchsia-50",
          items: [
            {
              title: "Catégories",
              description: "Organisez les produits par familles.",
            },
            {
              title: "Ajouter des produits",
              description:
                "Enregistrez les noms, descriptions, prix et photos.",
            },
            {
              title: "Variantes",
              description: "Configurez les tailles, couleurs et formats.",
            },
          ],
        },
        {
          title: "Stocks et inventaire",
          description: "Maintenez vos disponibilités à jour.",
          icon: Package,
          color: "text-teal-700",
          background: "bg-teal-50",
          items: [
            {
              title: "Gestion des stocks",
              description: "Consultez et actualisez les quantités disponibles.",
            },
            {
              title: "Produits épuisés",
              description:
                "Désactivez temporairement les produits indisponibles.",
            },
            {
              title: "Prix",
              description: "Maintenez vos tarifs à jour.",
            },
          ],
        },
        {
          title: "Promotions et offres",
          description: "Mettez en avant vos produits.",
          icon: Tag,
          color: "text-pink-700",
          background: "bg-pink-50",
          items: [
            {
              title: "Réductions",
              description: "Configurez les offres disponibles.",
            },
            {
              title: "Lots et assortiments",
              description: "Regroupez plusieurs produits.",
            },
            {
              title: "Produits mis en avant",
              description:
                "Valorisez les produits que vous souhaitez promouvoir.",
            },
          ],
        },
      ],
      service: [
        {
          title: "Catalogue de services",
          description: "Présentez les prestations proposées.",
          icon: BriefcaseBusiness,
          color: "text-purple-700",
          background: "bg-purple-50",
          items: [
            {
              title: "Créer des prestations",
              description: "Enregistrez le nom, la description et le prix.",
            },
            {
              title: "Durée et conditions",
              description:
                "Précisez la durée et les conditions de réalisation.",
            },
            {
              title: "Images",
              description: "Ajoutez des photos illustrant vos prestations.",
            },
          ],
        },
        {
          title: "Agenda et disponibilités",
          description: "Organisez les réservations et les horaires.",
          icon: CalendarDays,
          color: "text-blue-700",
          background: "bg-blue-50",
          items: [
            {
              title: "Horaires disponibles",
              description: "Définissez vos plages de disponibilité.",
            },
            {
              title: "Gestion des réservations",
              description: "Consultez et gérez les demandes.",
            },
            {
              title: "Modifications et annulations",
              description: "Consultez les conditions applicables.",
            },
          ],
        },
        {
          title: "Relation client",
          description: "Gérez les échanges avec vos clients.",
          icon: Headphones,
          color: "text-emerald-700",
          background: "bg-emerald-50",
          items: [
            {
              title: "Demandes",
              description:
                "Consultez les demandes d'information et de réservation.",
            },
            {
              title: "Suivi",
              description:
                "Informez vos clients de l'avancement de leur demande.",
            },
            {
              title: "Qualité de service",
              description: "Utilisez les avis pour améliorer votre offre.",
            },
          ],
        },
      ],
    },
    faqTitle: "Questions fréquentes",
    faqDescription: "Retrouvez les réponses aux questions les plus courantes.",
    faqs: [
      {
        question: "Comment enregistrer mon établissement ?",
        answer:
          "Accédez à votre espace commerçant et renseignez les informations demandées : coordonnées, adresse et activité. Vous pourrez ensuite configurer votre catalogue, votre carte ou vos prestations.",
      },
      {
        question: "Comment modifier mes produits ou services ?",
        answer:
          "Accédez à la rubrique correspondante de votre espace de gestion pour modifier les descriptions, les prix, les photos et les disponibilités.",
      },
      {
        question: "Comment savoir si j'ai reçu une commande ?",
        answer:
          "Les nouvelles commandes apparaissent dans la rubrique de gestion des commandes. Des alertes peuvent également être disponibles si les notifications sont activées.",
      },
      {
        question: "Puis-je fermer temporairement mon établissement ?",
        answer:
          "La disponibilité de votre établissement et de vos produits peut être gérée depuis les options prévues à cet effet, selon les fonctionnalités activées.",
      },
      {
        question: "Où consulter mes ventes ?",
        answer:
          "Consultez les rubriques ventes, paiements ou statistiques de votre espace commerçant.",
      },
      {
        question: "Comment ajouter des collaborateurs ?",
        answer:
          "Si votre compte dispose de la gestion d'équipe, vous pouvez inviter des collaborateurs et leur attribuer les permissions adaptées.",
      },
    ],
    supportTitle: "Besoin d'aide supplémentaire ?",
    supportDescription:
      "Si vous ne trouvez pas la réponse recherchée, contactez l'équipe d'assistance Genesis.",
    supportButton: "Contacter l'assistance",
    footer: "Genesis · Des outils pour gérer et développer votre activité.",
    selectBusiness: "Sélectionnez votre activité",
    showMore: "Voir les instructions",
    showLess: "Masquer les instructions",
  },

  en: {
    badge: "HELP CENTER · GENESIS",
    title: "Merchant Help Center",
    subtitle:
      "Everything you need to manage your business and sell on Genesis.",
    introduction:
      "Genesis connects customers with restaurants, shops and service providers. Use this space to learn how to configure your business, manage your catalog, receive orders and monitor your activity.",
    businessTitle: "What type of business do you manage?",
    businessDescription:
      "Select your business type to view the relevant instructions.",
    businessTypes: {
      restaurant: "Restaurant",
      shop: "Shop",
      service: "Service provider",
    },
    sectionsTitle: "Business tools",
    sectionsDescription:
      "Explore the features available to manage your business.",
    commonTitle: "Common features",
    commonDescription: "These tools are available to all merchants.",
    commonSections: [
      {
        title: "Business profile",
        description: "Configure the information customers can see.",
        icon: Store,
        color: "text-blue-700",
        background: "bg-blue-50",
        items: [
          {
            title: "General information",
            description:
              "Edit your business name, description, address and contact details.",
          },
          {
            title: "Images and presentation",
            description: "Add your logo and business photos.",
          },
          {
            title: "Opening hours",
            description: "Set your opening days and hours.",
          },
        ],
      },
      {
        title: "Order management",
        description: "View and manage incoming requests.",
        icon: ClipboardList,
        color: "text-violet-700",
        background: "bg-violet-50",
        items: [
          {
            title: "Receive orders",
            description: "View new orders and check their details.",
          },
          {
            title: "Update order status",
            description: "Keep customers informed about order progress.",
          },
          {
            title: "Order history",
            description: "Review previous orders.",
          },
        ],
      },
      {
        title: "Payments and finance",
        description: "Review your business transactions.",
        icon: Wallet,
        color: "text-emerald-700",
        background: "bg-emerald-50",
        items: [
          {
            title: "Sales",
            description: "Review sales amounts and transaction details.",
          },
          {
            title: "Commissions",
            description: "Review applicable commissions and fees.",
          },
          {
            title: "Payouts",
            description: "Review pending and completed payouts.",
          },
        ],
      },
      {
        title: "Team and users",
        description: "Manage access for your team.",
        icon: Users,
        color: "text-orange-700",
        background: "bg-orange-50",
        items: [
          {
            title: "Invite team members",
            description:
              "Add people who need access to your business workspace.",
          },
          {
            title: "Roles and permissions",
            description:
              "Assign permissions according to each person's responsibilities.",
          },
          {
            title: "Security",
            description: "Review authorized users and protect account access.",
          },
        ],
      },
      {
        title: "Analytics",
        description: "Monitor your business performance.",
        icon: ChartNoAxesCombined,
        color: "text-cyan-700",
        background: "bg-cyan-50",
        items: [
          {
            title: "Business activity",
            description: "Track orders and sales over time.",
          },
          {
            title: "Products and services",
            description: "Identify your most active products and services.",
          },
          {
            title: "Performance tracking",
            description: "Use available indicators to monitor your business.",
          },
        ],
      },
      {
        title: "Settings",
        description: "Customize your business workspace.",
        icon: Settings,
        color: "text-slate-700",
        background: "bg-slate-100",
        items: [
          {
            title: "Account details",
            description: "Review and update your account information.",
          },
          {
            title: "Notifications",
            description: "Configure alerts related to your business.",
          },
          {
            title: "Preferences",
            description: "Manage the options available to your business.",
          },
        ],
      },
    ],
    activitySections: {
      restaurant: [
        {
          title: "Menu management",
          description: "Organize your restaurant menu.",
          icon: Utensils,
          color: "text-rose-700",
          background: "bg-rose-50",
          items: [
            {
              title: "Create categories",
              description:
                "Organize starters, main courses, desserts and drinks.",
            },
            {
              title: "Add menu items",
              description: "Add names, descriptions, prices and photos.",
            },
            {
              title: "Options and extras",
              description: "Configure sizes, ingredients and sides.",
            },
            {
              title: "Availability",
              description:
                "Enable or disable items according to stock and kitchen capacity.",
            },
          ],
        },
        {
          title: "Kitchen operations",
          description: "Organize your team's preparation workflow.",
          icon: CookingPot,
          color: "text-amber-700",
          background: "bg-amber-50",
          items: [
            {
              title: "Order tracking",
              description: "Review orders waiting to be prepared.",
            },
            {
              title: "Preparation times",
              description: "Set estimated preparation times.",
            },
            {
              title: "Ready orders",
              description: "Update the status when an order is ready.",
            },
          ],
        },
        {
          title: "Delivery and pickup",
          description: "Set how customers receive their orders.",
          icon: Bike,
          color: "text-indigo-700",
          background: "bg-indigo-50",
          items: [
            {
              title: "Home delivery",
              description:
                "Configure the delivery options available to your restaurant.",
            },
            {
              title: "Store pickup",
              description:
                "Allow customers to collect orders at your location.",
            },
            {
              title: "Handover",
              description:
                "Prepare orders for collection by couriers or customers.",
            },
          ],
        },
      ],
      shop: [
        {
          title: "Product catalog",
          description: "Create and organize your product catalog.",
          icon: ShoppingBag,
          color: "text-fuchsia-700",
          background: "bg-fuchsia-50",
          items: [
            {
              title: "Create categories",
              description: "Organize products by category or department.",
            },
            {
              title: "Add products",
              description: "Add names, descriptions, prices and photos.",
            },
            {
              title: "Product variants",
              description: "Configure sizes, colors and formats.",
            },
          ],
        },
        {
          title: "Inventory",
          description: "Keep product availability up to date.",
          icon: Package,
          color: "text-teal-700",
          background: "bg-teal-50",
          items: [
            {
              title: "Stock control",
              description: "Review and update available quantities.",
            },
            {
              title: "Out-of-stock products",
              description: "Temporarily disable unavailable products.",
            },
            {
              title: "Pricing",
              description: "Keep product prices up to date.",
            },
          ],
        },
        {
          title: "Promotions and offers",
          description: "Highlight products and create offers.",
          icon: Tag,
          color: "text-pink-700",
          background: "bg-pink-50",
          items: [
            {
              title: "Discounts",
              description: "Configure available discounts and offers.",
            },
            {
              title: "Bundles",
              description: "Group products into commercial offers.",
            },
            {
              title: "Featured products",
              description: "Highlight the products you want to promote.",
            },
          ],
        },
      ],
      service: [
        {
          title: "Service catalog",
          description: "Present the services you offer.",
          icon: BriefcaseBusiness,
          color: "text-purple-700",
          background: "bg-purple-50",
          items: [
            {
              title: "Create services",
              description: "Add service names, descriptions and prices.",
            },
            {
              title: "Duration and conditions",
              description: "Specify estimated duration and service conditions.",
            },
            {
              title: "Images",
              description: "Add photos illustrating your services.",
            },
          ],
        },
        {
          title: "Schedule and availability",
          description: "Manage appointments and working hours.",
          icon: CalendarDays,
          color: "text-blue-700",
          background: "bg-blue-50",
          items: [
            {
              title: "Available hours",
              description: "Set the times when you can serve customers.",
            },
            {
              title: "Appointment management",
              description: "Review and manage incoming booking requests.",
            },
            {
              title: "Changes and cancellations",
              description: "Review the applicable booking conditions.",
            },
          ],
        },
        {
          title: "Customer support",
          description: "Manage communication with customers.",
          icon: Headphones,
          color: "text-emerald-700",
          background: "bg-emerald-50",
          items: [
            {
              title: "Requests",
              description: "Review information and booking requests.",
            },
            {
              title: "Follow-up",
              description: "Keep customers informed about their requests.",
            },
            {
              title: "Service quality",
              description: "Use customer feedback to improve your services.",
            },
          ],
        },
      ],
    },
    faqTitle: "Frequently asked questions",
    faqDescription: "Find answers to common merchant questions.",
    faqs: [
      {
        question: "How do I register my business?",
        answer:
          "Open your merchant workspace and complete the requested business information, including contact details, address and business type. You can then configure your catalog, menu or services.",
      },
      {
        question: "How can I edit my products or services?",
        answer:
          "Open the relevant section of your business workspace to update descriptions, prices, photos and availability.",
      },
      {
        question: "How do I know when I receive an order?",
        answer:
          "New orders appear in the order management section. Notifications may also be available if enabled.",
      },
      {
        question: "Can I temporarily close my business?",
        answer:
          "Business and product availability can be managed through the relevant settings, depending on the features enabled for your account.",
      },
      {
        question: "Where can I review my sales?",
        answer:
          "Open the sales, payments or analytics sections of your merchant workspace.",
      },
      {
        question: "How do I add team members?",
        answer:
          "If team management is available for your account, you can invite team members and assign permissions.",
      },
    ],
    supportTitle: "Need additional help?",
    supportDescription:
      "If you cannot find the answer you need, contact the Genesis support team.",
    supportButton: "Contact support",
    footer: "Genesis · Tools to manage and grow your business.",
    selectBusiness: "Select your business type",
    showMore: "View instructions",
    showLess: "Hide instructions",
  },
};

/* -------------------------------------------------------------------------- */
/* BUSINESS TYPES                                                             */
/* -------------------------------------------------------------------------- */

const businessTypes: {
  id: "restaurant" | "shop" | "service";
  icon: LucideIcon;
  color: string;
  activeColor: string;
}[] = [
  {
    id: "restaurant",
    icon: Utensils,
    color: "border-rose-200 bg-rose-50 text-rose-700 hover:border-rose-400",
    activeColor: "border-rose-500 bg-rose-100 ring-2 ring-rose-200",
  },
  {
    id: "shop",
    icon: ShoppingBag,
    color: "border-blue-200 bg-blue-50 text-blue-700 hover:border-blue-400",
    activeColor: "border-blue-500 bg-blue-100 ring-2 ring-blue-200",
  },
  {
    id: "service",
    icon: BriefcaseBusiness,
    color:
      "border-violet-200 bg-violet-50 text-violet-700 hover:border-violet-400",
    activeColor: "border-violet-500 bg-violet-100 ring-2 ring-violet-200",
  },
];

/* -------------------------------------------------------------------------- */
/* SUBCOMPONENTS                                                              */
/* -------------------------------------------------------------------------- */

function SectionCard({
  section,
  showMoreLabel,
  showLessLabel,
}: {
  section: HelpSection;
  showMoreLabel: string;
  showLessLabel: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const Icon = section.icon;

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="p-5">
        <div className="flex items-start gap-4">
          <div
            className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${section.background}`}
          >
            <Icon className={`size-6 ${section.color}`} aria-hidden="true" />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-base font-bold text-slate-900">
              {section.title}
            </h3>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              {section.description}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((current) => !current)}
          aria-expanded={expanded}
          className="mt-5 flex w-full items-center justify-between rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
        >
          <span>{expanded ? showLessLabel : showMoreLabel}</span>
          <ChevronDown
            className={`size-4 transition-transform ${
              expanded ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </button>
      </div>

      {expanded && (
        <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-4">
          <ul className="space-y-4">
            {section.items.map((item) => (
              <li key={item.title} className="flex gap-3">
                <CheckCircle2
                  className={`mt-0.5 size-4 shrink-0 ${section.color}`}
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {item.title}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    {item.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}

function FAQAccordion({ items }: { items: FAQItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
      {items.map((item, index) => {
        const isOpen = openIndex === index;

        return (
          <div key={item.question}>
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : index)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-slate-50"
            >
              <span className="flex items-center gap-3 text-sm font-semibold text-slate-800">
                <CircleHelp
                  className="size-5 shrink-0 text-indigo-600"
                  aria-hidden="true"
                />
                {item.question}
              </span>

              <ChevronDown
                className={`size-4 shrink-0 text-slate-500 transition-transform ${
                  isOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>

            {isOpen && (
              <div className="bg-slate-50 px-5 pb-5 pl-13">
                <p className="text-sm leading-7 text-slate-600">
                  {item.answer}
                </p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* MAIN COMPONENT                                                             */
/* -------------------------------------------------------------------------- */

export default function MerchantHelp({ locale = "fr" }: MerchantHelpProps) {
  const copy = translations[locale];

  const [selectedBusiness, setSelectedBusiness] = useState<
    "restaurant" | "shop" | "service"
  >("restaurant");

  const commonSections = copy.commonSections;
  const activitySections = copy.activitySections[selectedBusiness];

  return (
    <main className="w-full space-y-10">
      {/* HERO */}

      <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-indigo-800 to-violet-700 px-6 py-10 text-white shadow-lg sm:px-10 sm:py-12">
        <div className="absolute -right-16 -top-20 -z-10 size-72 rounded-full bg-violet-400/20 blur-3xl" />
        <div className="absolute -bottom-24 -left-16 -z-10 size-72 rounded-full bg-blue-400/20 blur-3xl" />

        <div className="relative max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold tracking-wider text-indigo-100">
            <ShieldCheck className="size-4" aria-hidden="true" />
            {copy.badge}
          </div>

          <h1 className="mt-6 text-3xl font-extrabold tracking-tight sm:text-4xl">
            {copy.title}
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-7 text-indigo-100 sm:text-lg">
            {copy.subtitle}
          </p>

          <p className="mt-5 max-w-2xl text-sm leading-7 text-indigo-100/90">
            {copy.introduction}
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <div className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-sm text-white">
              <Store className="size-4" aria-hidden="true" />
              <span>Genesis Business</span>
            </div>

            <div className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-sm text-white">
              <Smartphone className="size-4" aria-hidden="true" />
              <span>Gestión digital</span>
            </div>
          </div>
        </div>
      </section>

      {/* BUSINESS TYPE SELECTOR */}

      <section className="space-y-5">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            {copy.businessTitle}
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {copy.businessDescription}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {businessTypes.map((business) => {
            const Icon = business.icon;
            const isSelected = selectedBusiness === business.id;

            return (
              <button
                key={business.id}
                type="button"
                onClick={() => setSelectedBusiness(business.id)}
                aria-pressed={isSelected}
                className={`flex min-h-28 items-center gap-4 rounded-2xl border p-5 text-left transition ${
                  isSelected ? business.activeColor : business.color
                }`}
              >
                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm">
                  <Icon className="size-6" aria-hidden="true" />
                </div>

                <div className="min-w-0 flex-1">
                  <span className="block text-sm font-bold">
                    {copy.businessTypes[business.id]}
                  </span>

                  <span className="mt-1 block text-xs opacity-75">
                    {isSelected ? "✓" : copy.selectBusiness}
                  </span>
                </div>

                <ChevronRight className="size-5 shrink-0" aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </section>

      {/* ACTIVITY-SPECIFIC TOOLS */}

      <section className="space-y-5">
        <div className="flex items-start gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-indigo-100">
            <BriefcaseBusiness
              className="size-5 text-indigo-700"
              aria-hidden="true"
            />
          </div>

          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              {copy.sectionsTitle}
            </h2>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              {copy.sectionsDescription}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {activitySections.map((section) => (
            <SectionCard
              key={section.title}
              section={section}
              showMoreLabel={copy.showMore}
              showLessLabel={copy.showLess}
            />
          ))}
        </div>
      </section>

      {/* COMMON TOOLS */}

      <section className="space-y-5">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-emerald-100">
              <Settings
                className="size-5 text-emerald-700"
                aria-hidden="true"
              />
            </div>

            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              {copy.commonTitle}
            </h2>
          </div>

          <p className="mt-3 text-sm leading-6 text-slate-600">
            {copy.commonDescription}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {commonSections.map((section) => (
            <SectionCard
              key={section.title}
              section={section}
              showMoreLabel={copy.showMore}
              showLessLabel={copy.showLess}
            />
          ))}
        </div>
      </section>

      {/* FAQ */}

      <section className="space-y-5">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-amber-100">
            <CircleHelp className="size-5 text-amber-700" aria-hidden="true" />
          </div>

          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              {copy.faqTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{copy.faqDescription}</p>
          </div>
        </div>

        <FAQAccordion items={copy.faqs} />
      </section>

      {/* SUPPORT */}

      <section className="overflow-hidden rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-50 to-violet-50 p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm">
              <Headphones
                className="size-6 text-indigo-700"
                aria-hidden="true"
              />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {copy.supportTitle}
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
                {copy.supportDescription}
              </p>
            </div>
          </div>

          <a
            href="/support"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
          >
            <Headphones className="size-4" aria-hidden="true" />
            {copy.supportButton}
            <ChevronRight className="size-4" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* FOOTER */}

      <footer className="border-t border-slate-200 pt-5 text-center">
        <p className="text-xs leading-6 text-slate-500">{copy.footer}</p>
      </footer>
    </main>
  );
}