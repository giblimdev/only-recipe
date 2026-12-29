/* 
path : app/dev/link/reference/page.tsx

 Page de liens vers les sites de vente et de livraison.
 Références : concurrents, inspiration, marketplaces, outils.
*/
"use client";

import React, { useMemo, useState } from "react";

type Reference = {
  name: string;
  url: string;
  description: string;
  category:
    | "marketplace"
    | "restaurant"
    | "delivery"
    | "grocery"
    | "click-collect"
    | "inspiration"
    | "tech"
    | "franchise";
  country?: string;
  tags?: string[];
};

const REFERENCES: Reference[] = [
  // ============================================================
  // MARKETPLACES DE LIVRAISON (concurrents directs)
  // ============================================================
  {
    name: "Uber Eats",
    url: "https://www.ubereats.com",
    description: "Marketplace de livraison de repas (Uber).",
    category: "marketplace",
    country: "🌍",
    tags: ["global", "delivery"],
  },
  {
    name: "Deliveroo",
    url: "https://deliveroo.fr",
    description: "Marketplace de livraison de repas (UK, FR, EU).",
    category: "marketplace",
    country: "🇬🇧",
    tags: ["europe", "delivery"],
  },
  {
    name: "DoorDash",
    url: "https://www.doordash.com",
    description: "Marketplace de livraison de repas (US, Canada, Australie).",
    category: "marketplace",
    country: "🇺🇸",
    tags: ["usa", "delivery"],
  },
  {
    name: "Just Eat Takeaway",
    url: "https://www.just-eat.fr",
    description: "Marketplace de livraison de repas (EU).",
    category: "marketplace",
    country: "🇳🇱",
    tags: ["europe", "delivery"],
  },
  {
    name: "Grubhub",
    url: "https://www.grubhub.com",
    description: "Marketplace de livraison de repas (US).",
    category: "marketplace",
    country: "🇺🇸",
    tags: ["usa", "delivery"],
  },
  {
    name: "Rappi",
    url: "https://www.rappi.com",
    description: "Marketplace de livraison de repas (Amérique latine).",
    category: "marketplace",
    country: "🇨🇴",
    tags: ["latam", "delivery"],
  },
  {
    name: "Glovo",
    url: "https://glovoapp.com",
    description: "Marketplace de livraison de repas (EU, LatAm, Afrique).",
    category: "marketplace",
    country: "🇪🇸",
    tags: ["europe", "delivery"],
  },
  {
    name: "Wolt",
    url: "https://wolt.com",
    description: "Marketplace de livraison de repas (Nordics, EU).",
    category: "marketplace",
    country: "🇫🇮",
    tags: ["nordics", "delivery"],
  },
  {
    name: "Bolt Food",
    url: "https://food.bolt.eu",
    description: "Marketplace de livraison de repas (EU, Afrique).",
    category: "marketplace",
    country: "🇪🇪",
    tags: ["europe", "delivery"],
  },
  {
    name: "Swiggy",
    url: "https://www.swiggy.com",
    description: "Marketplace de livraison de repas (Inde).",
    category: "marketplace",
    country: "🇮🇳",
    tags: ["india", "delivery"],
  },
  {
    name: "Zomato",
    url: "https://www.zomato.com",
    description: "Marketplace de livraison de repas (Inde).",
    category: "marketplace",
    country: "🇮🇳",
    tags: ["india", "delivery"],
  },
  {
    name: "Meituan",
    url: "https://www.meituan.com",
    description: "Marketplace de livraison de repas (Chine).",
    category: "marketplace",
    country: "🇨🇳",
    tags: ["china", "delivery"],
  },
  {
    name: "Ele.me",
    url: "https://www.ele.me",
    description: "Marketplace de livraison de repas (Chine, Alibaba).",
    category: "marketplace",
    country: "🇨🇳",
    tags: ["china", "delivery"],
  },
  {
    name: "Foodpanda",
    url: "https://www.foodpanda.com",
    description: "Marketplace de livraison de repas (Asie, EU).",
    category: "marketplace",
    country: "🇩🇪",
    tags: ["asia", "delivery"],
  },
  {
    name: "iFood",
    url: "https://www.ifood.com.br",
    description: "Marketplace de livraison de repas (Brésil).",
    category: "marketplace",
    country: "🇧🇷",
    tags: ["brazil", "delivery"],
  },
  {
    name: "Talabat",
    url: "https://www.talabat.com",
    description: "Marketplace de livraison de repas (Moyen-Orient).",
    category: "marketplace",
    country: "🇦🇪",
    tags: ["middle-east", "delivery"],
  },
  {
    name: "Coupang Eats",
    url: "https://www.coupangeats.com",
    description: "Marketplace de livraison de repas (Corée du Sud).",
    category: "marketplace",
    country: "🇰🇷",
    tags: ["korea", "delivery"],
  },

  // ============================================================
  // RESTAURANTS / CHAÎNES (référence UX, menu, click & collect)
  // ============================================================
  {
    name: "McDonald's",
    url: "https://www.mcdonalds.fr",
    description: "Commande en ligne, click & collect, menu digital.",
    category: "restaurant",
    country: "🇺🇸",
    tags: ["fast-food", "click-collect"],
  },
  {
    name: "Burger King",
    url: "https://www.burgerking.fr",
    description: "Commande en ligne, click & collect.",
    category: "restaurant",
    country: "🇺🇸",
    tags: ["fast-food", "click-collect"],
  },
  {
    name: "KFC",
    url: "https://www.kfc.fr",
    description: "Commande en ligne, click & collect, livraison.",
    category: "restaurant",
    country: "🇺🇸",
    tags: ["fast-food", "delivery"],
  },
  {
    name: "Domino's Pizza",
    url: "https://www.dominos.fr",
    description: "Commande en ligne, livraison, tracker de commande.",
    category: "restaurant",
    country: "🇺🇸",
    tags: ["pizza", "tracker"],
  },
  {
    name: "Pizza Hut",
    url: "https://www.pizzahut.fr",
    description: "Commande en ligne, livraison, click & collect.",
    category: "restaurant",
    country: "🇺🇸",
    tags: ["pizza", "delivery"],
  },
  {
    name: "Subway",
    url: "https://www.subway.com",
    description: "Commande en ligne, click & collect.",
    category: "restaurant",
    country: "🇺🇸",
    tags: ["sandwich", "click-collect"],
  },
  {
    name: "Starbucks",
    url: "https://www.starbucks.fr",
    description: "Commande mobile, click & collect, fidélité.",
    category: "restaurant",
    country: "🇺🇸",
    tags: ["coffee", "loyalty"],
  },
  {
    name: "Pret A Manger",
    url: "https://www.pret.com",
    description: "Click & collect, abonnement boissons.",
    category: "restaurant",
    country: "🇬🇧",
    tags: ["coffee", "subscription"],
  },
  {
    name: "Chipotle",
    url: "https://www.chipotle.com",
    description: "Commande en ligne, personnalisation des plats.",
    category: "restaurant",
    country: "🇺🇸",
    tags: ["customization"],
  },
  {
    name: "Five Guys",
    url: "https://www.fiveguys.fr",
    description: "Commande en ligne, click & collect.",
    category: "restaurant",
    country: "🇺🇸",
    tags: ["burger", "click-collect"],
  },

  // ============================================================
  // LIVRAISON DE COURSES / PANIERS
  // ============================================================
  {
    name: "Instacart",
    url: "https://www.instacart.com",
    description: "Livraison de courses (US, Canada).",
    category: "grocery",
    country: "🇺🇸",
    tags: ["grocery", "delivery"],
  },
  {
    name: "Getir",
    url: "https://getir.com",
    description: "Livraison ultra-rapide de courses (EU, US).",
    category: "grocery",
    country: "🇹🇷",
    tags: ["quick-commerce"],
  },
  {
    name: "Gorillas",
    url: "https://gorillas.io",
    description: "Livraison ultra-rapide de courses (EU).",
    category: "grocery",
    country: "🇩🇪",
    tags: ["quick-commerce"],
  },
  {
    name: "Flink",
    url: "https://www.flink.com",
    description: "Livraison ultra-rapide de courses (EU).",
    category: "grocery",
    country: "🇩🇪",
    tags: ["quick-commerce"],
  },
  {
    name: "Cajoo",
    url: "https://www.cajoo.fr",
    description: "Livraison ultra-rapide de courses (France).",
    category: "grocery",
    country: "🇫🇷",
    tags: ["quick-commerce"],
  },
  {
    name: "Picard",
    url: "https://www.picard.fr",
    description: "Click & collect et livraison de produits surgelés.",
    category: "grocery",
    country: "🇫🇷",
    tags: ["frozen", "click-collect"],
  },
  {
    name: "Carrefour Courses",
    url: "https://www.carrefour.fr",
    description: "Courses en ligne, drive et livraison.",
    category: "grocery",
    country: "🇫🇷",
    tags: ["supermarket", "drive"],
  },

  // ============================================================
  // CLICK & COLLECT / DRIVE
  // ============================================================
  {
    name: "Chronodrive",
    url: "https://www.chronodrive.com",
    description: "Drive piéton et drive voiture.",
    category: "click-collect",
    country: "🇫🇷",
    tags: ["drive"],
  },
  {
    name: "Leclerc Drive",
    url: "https://www.leclercdrive.fr",
    description: "Drive et livraison à domicile.",
    category: "click-collect",
    country: "🇫🇷",
    tags: ["drive"],
  },
  {
    name: "Cdiscount à Volonté",
    url: "https://www.cdiscount.com",
    description: "Marketplace avec livraison rapide.",
    category: "click-collect",
    country: "🇫🇷",
    tags: ["marketplace", "delivery"],
  },

  // ============================================================
  // INSPIRATION UX / DESIGN
  // ============================================================
  {
    name: "Dribbble",
    url: "https://dribbble.com",
    description: "Inspiration design (UI, branding, mobile).",
    category: "inspiration",
    tags: ["design", "ui"],
  },
  {
    name: "Behance",
    url: "https://www.behance.net",
    description: "Portfolio et inspiration design.",
    category: "inspiration",
    tags: ["design", "portfolio"],
  },
  {
    name: "Mobbin",
    url: "https://mobbin.com",
    description: "Bibliothèque de screenshots d'apps mobiles et web.",
    category: "inspiration",
    tags: ["mobile", "screenshots"],
  },
  {
    name: "Land-book",
    url: "https://land-book.com",
    description: "Inspiration de landing pages.",
    category: "inspiration",
    tags: ["landing", "web"],
  },
  {
    name: "Awwwards",
    url: "https://www.awwwards.com",
    description: "Sites web primés (design, UX).",
    category: "inspiration",
    tags: ["web", "awards"],
  },
  {
    name: "Page Flows",
    url: "https://pageflows.com",
    description: "Enregistrements de parcours utilisateur (onboarding, checkout…).",
    category: "inspiration",
    tags: ["ux", "flows"],
  },
  {
    name: "UI Sources",
    url: "https://www.uisources.com",
    description: "Inspiration UI pour apps mobiles.",
    category: "inspiration",
    tags: ["mobile", "ui"],
  },

  // ============================================================
  // TECH / OUTILS DE LIVRAISON
  // ============================================================
  {
    name: "Stripe",
    url: "https://stripe.com",
    description: "Paiements en ligne, Connect (marketplaces), facturation.",
    category: "tech",
    tags: ["payment", "marketplace"],
  },
  {
    name: "Adyen",
    url: "https://www.adyen.com",
    description: "Paiements globaux pour marketplaces.",
    category: "tech",
    tags: ["payment", "global"],
  },
  {
    name: "Mangopay",
    url: "https://www.mangopay.com",
    description: "Paiements et wallets pour marketplaces (EU).",
    category: "tech",
    tags: ["payment", "marketplace", "eu"],
  },
  {
    name: "Onfido",
    url: "https://onfido.com",
    description: "Vérification d'identité (KYC) pour livreurs et restaurateurs.",
    category: "tech",
    tags: ["kyc", "identity"],
  },
  {
    name: "Mapbox",
    url: "https://www.mapbox.com",
    description: "Cartes, géocodage, itinéraires, navigation.",
    category: "tech",
    tags: ["maps", "geo"],
  },
  {
    name: "Google Maps Platform",
    url: "https://developers.google.com/maps",
    description: "Cartes, géocodage, Places, Directions.",
    category: "tech",
    tags: ["maps", "geo"],
  },
  {
    name: "Twilio",
    url: "https://www.twilio.com",
    description: "SMS, voix, notifications pour livreurs et clients.",
    category: "tech",
    tags: ["sms", "voice"],
  },
  {
    name: "Firebase Cloud Messaging",
    url: "https://firebase.google.com/products/cloud-messaging",
    description: "Notifications push (Android, iOS, web).",
    category: "tech",
    tags: ["push", "notifications"],
  },
  {
    name: "OneSignal",
    url: "https://onesignal.com",
    description: "Notifications push multi-plateformes.",
    category: "tech",
    tags: ["push", "notifications"],
  },
  {
    name: "Algolia",
    url: "https://www.algolia.com",
    description: "Recherche instantanée (restaurants, plats).",
    category: "tech",
    tags: ["search"],
  },
  {
    name: "Typesense",
    url: "https://typesense.org",
    description: "Recherche open-source (alternative Algolia).",
    category: "tech",
    tags: ["search", "open-source"],
  },
  {
    name: "Meilisearch",
    url: "https://www.meilisearch.com",
    description: "Recherche open-source rapide.",
    category: "tech",
    tags: ["search", "open-source"],
  },
  {
    name: "Cloudinary",
    url: "https://cloudinary.com",
    description: "Gestion et optimisation d'images (menus, logos).",
    category: "tech",
    tags: ["images", "cdn"],
  },
  {
    name: "Uploadthing",
    url: "https://uploadthing.com",
    description: "Upload de fichiers pour Next.js.",
    category: "tech",
    tags: ["upload", "nextjs"],
  },

  // ============================================================
  // FRANCHISES / GROUPES
  // ============================================================
  {
    name: "Bertrand Hospitality",
    url: "https://www.bertrand-hospitality.com",
    description: "Groupe de restauration français.",
    category: "franchise",
    country: "🇫🇷",
    tags: ["group"],
  },
  {
    name: "Groupe Flo",
    url: "https://www.groupeflo.fr",
    description: "Groupe de restauration français.",
    category: "franchise",
    country: "🇫🇷",
    tags: ["group"],
  },
  {
    name: "AmRest",
    url: "https://www.amrest.eu",
    description: "Groupe de restauration multi-marques (EU).",
    category: "franchise",
    country: "🇵🇱",
    tags: ["group", "multi-brand"],
  },
  {
    name: "Restaurant Brands International",
    url: "https://www.rbi.com",
    description: "Groupe multi-marques (Burger King, Tim Hortons, Popeyes).",
    category: "franchise",
    country: "🇨🇦",
    tags: ["group", "multi-brand"],
  },
  {
    name: "Yum! Brands",
    url: "https://www.yum.com",
    description: "Groupe multi-marques (KFC, Pizza Hut, Taco Bell).",
    category: "franchise",
    country: "🇺🇸",
    tags: ["group", "multi-brand"],
  },
];

const CATEGORIES: { id: Reference["category"]; label: string; emoji: string }[] = [
  { id: "marketplace", label: "Marketplaces de livraison", emoji: "🛵" },
  { id: "restaurant", label: "Restaurants / Chaînes", emoji: "🍔" },
  { id: "grocery", label: "Courses / Livraison", emoji: "🛒" },
  { id: "click-collect", label: "Click & Collect / Drive", emoji: "🚗" },
  { id: "inspiration", label: "Inspiration UX / Design", emoji: "🎨" },
  { id: "tech", label: "Tech / Outils", emoji: "⚙️" },
  { id: "franchise", label: "Franchises / Groupes", emoji: "🏢" },
];

export default function ReferencePage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Reference["category"] | "">("");

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    return REFERENCES.filter((r) => {
      if (category && r.category !== category) return false;
      if (q) {
        const haystack = [r.name, r.description, r.country ?? "", ...(r.tags ?? [])].join(" ").toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [query, category]);

  const grouped = useMemo(() => {
    const map = new Map<Reference["category"], Reference[]>();
    for (const r of filtered) {
      if (!map.has(r.category)) map.set(r.category, []);
      map.get(r.category)!.push(r);
    }
    return map;
  }, [filtered]);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-6xl">
        <header className="mb-6">
          <h1 className="text-3xl font-bold">🛵 Sites de vente et de livraison</h1>
          <p className="mt-1 text-sm text-gray-600">
            {REFERENCES.length} références : concurrents, inspiration, outils de livraison.
          </p>
        </header>

        {/* Filtres */}
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <input
            type="text"
            placeholder="Rechercher (nom, description, tag…)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm sm:w-80"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as Reference["category"] | "")}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="">Toutes les catégories</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.emoji} {c.label}
              </option>
            ))}
          </select>
          {(query || category) && (
            <button
              onClick={() => {
                setQuery("");
                setCategory("");
              }}
              className="rounded-md bg-gray-200 px-3 py-2 text-sm hover:bg-gray-300"
            >
              Réinitialiser
            </button>
          )}
        </div>

        <div className="mb-4 text-sm text-gray-600">
          {filtered.length} référence{filtered.length > 1 ? "s" : ""} trouvée{filtered.length > 1 ? "s" : ""}
        </div>

        {/* Liste groupée */}
        {CATEGORIES.map((cat) => {
          const list = grouped.get(cat.id);
          if (!list || list.length === 0) return null;
          return (
            <section key={cat.id} className="mb-8">
              <h2 className="mb-3 text-xl font-bold">
                {cat.emoji} {cat.label}{" "}
                <span className="text-sm font-normal text-gray-500">({list.length})</span>
              </h2>
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((r) => (
                  <li key={r.name}>
                    <a
                      href={r.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block h-full rounded-lg border bg-white p-4 transition hover:border-blue-400 hover:shadow-md"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold">{r.name}</span>
                        {r.country && <span className="text-lg">{r.country}</span>}
                      </div>
                      <p className="mt-1 text-sm text-gray-600">{r.description}</p>
                      {r.tags && r.tags.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {r.tags.map((t) => (
                            <span
                              key={t}
                              className="rounded bg-blue-50 px-2 py-0.5 text-xs text-blue-700"
                            >
                              #{t}
                            </span>
                          ))}
                        </div>
                      )}
                      <div className="mt-2 truncate text-xs text-blue-600">{r.url}</div>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}

        {filtered.length === 0 && (
          <div className="rounded-lg border bg-white p-8 text-center text-gray-500">
            Aucune référence ne correspond à ta recherche.
          </div>
        )}
      </div>
    </div>
  );
}