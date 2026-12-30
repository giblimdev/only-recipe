/*
path :           app/dev/schema/page.tsx
tag :            ["dev", "schema", "prisma", "analysis"]
projectId :      <MiamMiamListo>
type :           page
generic :        false

role :           Page de développement affichant l'analyse du schéma Prisma
                 (architecture, forces, risques, correctifs recommandés).
                 Contenu statique, aucune logique métier, aucun appel serveur.
                 Style inspiré Uber Eats / Rappi (cards, badges, header sticky).

flow :           rendu statique → header sticky → hero → architecture (grille)
                 → strengths (liste) → issues (cards avec badges) → summary
                 (tableau) → données inline (issues, fixes, badges).

ecosystem :      HelpDev = [
                   "@/app/dev/schema/page.tsx",
                 ]

relatedFiles :   ["@/prisma/schema.prisma"]

imports :        ["react"]

exports :        ["Page"]

useBy :          []

userStories :    ["*en tant que développeur je veux analyser le schéma Prisma"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

import React from "react";

function Page() {
  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-neutral-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-900 text-sm font-bold text-white">
              MM
            </div>
            <div>
              <p className="text-sm font-semibold leading-tight">
                MiamMiamListo
              </p>
              <p className="text-xs text-neutral-500">Schema review</p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
            Prisma · PostgreSQL
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {/* Hero */}
        <section className="mb-10">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Prisma Schema Analysis
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-600 sm:text-base">
            This is a comprehensive multi-tenant food delivery / restaurant
            platform schema. Here&apos;s a breakdown of the key architectural
            decisions and potential issues.
          </p>
        </section>

        {/* Architecture */}
        <section className="mb-10">
          <h2 className="mb-4 text-xl font-semibold tracking-tight">
            Architecture Overview
          </h2>
          <p className="mb-4 text-sm text-neutral-600">
            The schema models a 4-sided marketplace:
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              {
                title: "Customers",
                desc: "End users, including guest checkout",
                emoji: "👤",
              },
              {
                title: "Workspaces → Brands → Sites",
                desc: "Tenants / restaurant groups → brands → physical kitchens",
                emoji: "🏪",
              },
              {
                title: "Couriers",
                desc: "Delivery drivers with their own auth & documents",
                emoji: "🛵",
              },
              {
                title: "Platform",
                desc: "Admins, finance, support",
                emoji: "🛠️",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm transition hover:shadow-md"
              >
                <div className="mb-2 text-2xl">{card.emoji}</div>
                <p className="font-semibold">{card.title}</p>
                <p className="mt-1 text-sm text-neutral-600">{card.desc}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-neutral-600">
            Key domain flows: recipe → menu → cart → order → payment → delivery
            → ledger/payout, with stock reservations tied to orders.
          </p>
        </section>

        {/* Strengths */}
        <section className="mb-10">
          <h2 className="mb-4 text-xl font-semibold tracking-tight">
            Strengths
          </h2>
          <ul className="space-y-3">
            {[
              {
                title: "Idempotency everywhere",
                body: "Order.idempotencyKey, StockMovement.idempotencyKey, LedgerEntry.idempotencyKey, WebhookEvent(provider, eventId), Notification.dedupeKey — excellent for at-least-once delivery safety.",
              },
              {
                title: "Immutable ledgers",
                body: "LedgerEntry and StockMovement are append-only with signed amounts — correct accounting design.",
              },
              {
                title: "Snapshot pricing",
                body: "Order freezes commissionRate, addresses, and OrderItem copies name/unitPrice/taxRate — historical accuracy preserved.",
              },
              {
                title: "Soft deletes",
                body: "deletedAt on major entities.",
              },
              {
                title: "Stock reservation lifecycle",
                body: "ACTIVE → CONSUMED/RELEASED properly decoupled from Stock.quantity.",
              },
              {
                title: "Sensitive data handling",
                body: "CourierDocument.fileKey (private storage), Delivery.proofCodeHash (hashed), no card numbers in Payment.",
              },
            ].map((item) => (
              <li
                key={item.title}
                className="flex gap-3 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm"
              >
                <span className="mt-0.5 text-emerald-600">✓</span>
                <div>
                  <p className="font-semibold">{item.title}</p>
                  <p className="mt-1 text-sm text-neutral-600">{item.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Issues */}
        <section className="mb-10">
          <h2 className="mb-4 text-xl font-semibold tracking-tight">
            Issues &amp; Risks
          </h2>
          <div className="space-y-4">
            {issues.map((issue) => (
              <article
                key={issue.n}
                className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                <div className="mb-2 flex items-start justify-between gap-3">
                  <h3 className="text-base font-semibold">
                    {issue.n}. {issue.title}
                  </h3>
                  {issue.badge && (
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${issue.badge.className}`}
                    >
                      {issue.badge.label}
                    </span>
                  )}
                </div>
                {issue.code && (
                  <pre className="mb-3 overflow-x-auto rounded-xl bg-neutral-900 p-3 text-xs text-neutral-100">
                    <code>{issue.code}</code>
                  </pre>
                )}
                <p className="text-sm leading-relaxed text-neutral-600">
                  {issue.body}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Summary */}
        <section className="mb-10">
          <h2 className="mb-4 text-xl font-semibold tracking-tight">
            Summary of Recommended Fixes
          </h2>
          <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-neutral-100 text-xs uppercase tracking-wide text-neutral-500">
                <tr>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Fix</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {fixes.map((fix) => (
                  <tr key={fix.fix} className="hover:bg-neutral-50">
                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${fix.className}`}
                      >
                        {fix.priority}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-neutral-700">{fix.fix}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

type Badge = { label: string; className: string };

type Issue = {
  n: number;
  title: string;
  body: string;
  code?: string;
  badge?: Badge;
};

const HIGH: Badge = {
  label: "High",
  className: "bg-red-50 text-red-700 ring-red-200",
};
const MEDIUM: Badge = {
  label: "Medium",
  className: "bg-amber-50 text-amber-700 ring-amber-200",
};
const LOW: Badge = {
  label: "Low",
  className: "bg-neutral-100 text-neutral-600 ring-neutral-200",
};

const issues: Issue[] = [
  {
    n: 1,
    title: "Critical: Ingredient.slug is globally unique",
    badge: HIGH,
    code: "slug String @unique",
    body: "Every workspace must have globally unique ingredient slugs — but name is only unique per workspace (@@unique([workspaceId, name])). Inconsistent. Either make slug @@unique([workspaceId, slug]) or drop it.",
  },
  {
    n: 2,
    title: "Recipe.recipeSlug also globally unique",
    badge: HIGH,
    body: "Same problem — should be scoped to workspace.",
  },
  {
    n: 3,
    title: "Menu.menuSlug globally unique",
    badge: HIGH,
    body: "Same issue.",
  },
  {
    n: 4,
    title: "StockMovement.idempotencyKey is nullable + unique",
    badge: MEDIUM,
    body: "In Postgres, multiple NULLs are allowed in a unique column, so this works — but the comment says it's an anti-duplicate key. Ensure the application always sets it for order-driven movements; otherwise duplicates slip through.",
  },
  {
    n: 5,
    title: "Cart missing workspaceId relation",
    badge: HIGH,
    body: "Cart.workspaceId is a plain String with no relation to Workspace. Same for Cart.brandId (has relation) — but workspaceId is orphaned. Either add the relation or remove the column.",
  },
  {
    n: 6,
    title: "Cart.expiresAt has no index",
    badge: MEDIUM,
    body: "You index it (@@index([expiresAt])) — good. But there's no status index combined with expiry for cleanup jobs. Consider @@index([status, expiresAt]).",
  },
  {
    n: 7,
    title: "Order.cartId is @unique but nullable",
    badge: LOW,
    body: "Fine, but note that a Cart can only ever produce one Order. If you want cart reuse/retry, this blocks it. Probably intentional.",
  },
  {
    n: 8,
    title: "DeliveryZone is circular-only",
    badge: LOW,
    body: "Comment acknowledges this. Fine for v1, but radiusMeters + latitude/longitude on Site means distance calc is app-side. No PostGIS. Acceptable but document the haversine assumption.",
  },
  {
    n: 9,
    title: "SiteOpeningHour has no unique constraint",
    badge: MEDIUM,
    body: 'Multiple rows for the same (siteId, weekday) are allowed — the comment says "midi + soir = 2 lignes" so this is intentional. But there\'s no constraint preventing duplicate identical slots. Consider @@unique([siteId, weekday, opensAt]).',
  },
  {
    n: 10,
    title: "PromotionRedemption has no @@unique([promotionId, customerId])",
    badge: MEDIUM,
    body: "maxUsesPerCustomer is enforced only in app code. Race conditions can bypass it. Add a partial unique index or a counter table if strictness matters.",
  },
  {
    n: 11,
    title: "Modifier.quantity is Decimal? in defaultUnit",
    badge: MEDIUM,
    body: 'The comment says "quantité en defaultUnit" — but Modifier doesn\'t link to a unit. It relies on Ingredient.defaultUnit. If the ingredient is null, quantity is meaningless. Add a check constraint or make quantity required only when ingredientId is set (partial constraint).',
  },
  {
    n: 12,
    title: "OrderItemModifier.modifierId is nullable with SetNull",
    badge: MEDIUM,
    body: "Historical order lines lose the modifier link if the modifier is deleted. But name and priceDelta are copied — good. However, Modifier has no deletedAt, so deletion is hard-delete. Consider soft-delete on Modifier to preserve referential integrity for analytics.",
  },
  {
    n: 13,
    title: "RecipeComponent cycle prevention is app-only",
    badge: LOW,
    body: 'Comment says "Interdire les cycles en code." This is fragile. A recursive CTE check or a materialized path would be safer. At minimum, add a DB trigger.',
  },
  {
    n: 14,
    title: "RecipeIngredientLink.ingredientId nullable + SetNull",
    badge: MEDIUM,
    body: "Same pattern as #12 — name is copied, so history survives. But publication is blocked if null (per comment). Ensure the publish validation actually runs.",
  },
  {
    n: 15,
    title: "Workspace.commissionRate default 25%",
    badge: LOW,
    body: "Hardcoded default. Fine, but consider making it required (no default) to force explicit configuration at workspace creation.",
  },
  {
    n: 16,
    title: "Courier.phone is @unique but not linked to UserProfile.phone",
    badge: LOW,
    body: "A courier's phone is on Courier, but the same person's UserProfile.phone may differ. Two sources of truth. Consider a single phone field on User or UserProfile.",
  },
  {
    n: 17,
    title: "Customer.email and Customer.phone are nullable + unique",
    badge: LOW,
    body: "Guest customers have neither. That's fine (nulls allowed in unique). But Customer.userId is nullable + unique — a logged-in user maps to exactly one customer. Good.",
  },
  {
    n: 18,
    title: "Order.status vs Delivery.status duality",
    badge: LOW,
    body: "Documented in the enum comment, but there's no constraint ensuring consistency (e.g., Order.status = DELIVERED implies Delivery.status = DELIVERED). Add a check or an app-level invariant test.",
  },
  {
    n: 19,
    title: "Payment.orderId is Restrict on delete",
    badge: LOW,
    body: "Orders can't be deleted while payments exist. Combined with Order.workspaceId Restrict, this means workspaces with orders can't be deleted. Intentional for audit, but document it.",
  },
  {
    n: 20,
    title: "LedgerEntry has no @@unique on business key",
    badge: MEDIUM,
    body: "idempotencyKey is unique, but there's no constraint preventing two SALE entries for the same order. If the app generates idempotencyKey as sale:<orderId>, fine — but enforce it in a comment or check.",
  },
  {
    n: 21,
    title: "Notification.userId is required",
    badge: HIGH,
    body: 'Comment says "Pour un invité sans compte : envoyer par email/SMS depuis la file." But Notification requires a userId. Guest notifications can\'t be modeled here. Either make userId nullable with a guestEmail/guestPhone, or use a separate queue table.',
  },
  {
    n: 22,
    title: "AuditLog.workspaceId has no relation",
    badge: HIGH,
    body: "Like Cart.workspaceId, it's a plain string. Add the relation or accept the denormalization (acceptable for audit logs, but be explicit).",
  },
  {
    n: 23,
    title: "Missing indexes",
    badge: MEDIUM,
    body: "Order.workspaceId alone (covered by [workspaceId, createdAt] — OK). DeliveryOffer.status alone (covered by [status, expiresAt] — OK). Payment.status has @@index([status]) — OK. Promotion.code is unique — OK. Site.city is indexed with status — OK. StockReservation.status — not indexed. Add @@index([status]) for cleanup jobs.",
  },
  {
    n: 24,
    title:
      "IngredientCategory.workspaceId nullable + @@unique([workspaceId, name])",
    badge: LOW,
    body: "In Postgres, unique constraints treat NULLs as distinct, so two global categories with the same name are allowed. If global categories must be unique by name, add a partial unique index WHERE workspaceId IS NULL.",
  },
  {
    n: 25,
    title: "SiteOpeningHour.closesAt > 1440 convention",
    badge: MEDIUM,
    body: "No constraint enforcing closesAt > opensAt or closesAt <= 2880. Add a check constraint.",
  },
  {
    n: 26,
    title: "DeliveryZone.radiusMeters has no check > 0",
    badge: MEDIUM,
    body: "Same for baseFee >= 0, feePerKm >= 0, minimumOrder >= 0. Add check constraints.",
  },
  {
    n: 27,
    title: "Order.total has no check",
    badge: MEDIUM,
    body: "total = subtotal + deliveryFee + serviceFee + tip - discount is a comment, not a constraint. Consider a generated column or a check constraint.",
  },
];

type Fix = { priority: string; fix: string; className: string };

const fixes: Fix[] = [
  {
    priority: "🔴 High",
    className: HIGH.className,
    fix: "Scope Ingredient.slug, Recipe.recipeSlug, Menu.menuSlug to workspace",
  },
  {
    priority: "🔴 High",
    className: HIGH.className,
    fix: "Add relation for Cart.workspaceId and AuditLog.workspaceId",
  },
  {
    priority: "🔴 High",
    className: HIGH.className,
    fix: "Make Notification.userId nullable or add guest contact fields",
  },
  {
    priority: "🟠 Medium",
    className: MEDIUM.className,
    fix: "Add @@unique([promotionId, customerId]) or counter for PromotionRedemption",
  },
  {
    priority: "🟠 Medium",
    className: MEDIUM.className,
    fix: "Add @@index([status]) on StockReservation",
  },
  {
    priority: "🟠 Medium",
    className: MEDIUM.className,
    fix: "Add check constraints (opening hours, delivery zone, order total)",
  },
  {
    priority: "🟠 Medium",
    className: MEDIUM.className,
    fix: "Soft-delete Modifier to preserve order history",
  },
  {
    priority: "🟡 Low",
    className: LOW.className,
    fix: "Cycle detection for RecipeComponent at DB level",
  },
  {
    priority: "🟡 Low",
    className: LOW.className,
    fix: "Partial unique for global IngredientCategory names",
  },
  {
    priority: "🟡 Low",
    className: LOW.className,
    fix: "Phone single source of truth for couriers",
  },
];

export default Page;
