/*
path :           app/store/[workspaceSlug]/onboarding/brand/brand-form.tsx
tag :            ["store", "onboarding", "brand", "form", "client"]
projectId:       <MiamMiamListo>
type :           component
generic:         false

role:            Formulaire client de création de marque. Nom, slug
                 (auto-généré depuis le nom tant que l'utilisateur n'a pas
                 touché le champ, vérifié en direct avec debounce),
                 description facultative, sélection de cuisines (tags).
                 L'auto-slug et la validation locale du slug sont DÉRIVÉS
                 dans le rendu (aucun useEffect). Seul l'appel réseau
                 checkBrandSlug est dans un effet avec debounce. "use client"
                 justifié : état local + debounce + Server Action.

flow:            BrandForm({ workspaceSlug }) → useState(name, slugInput,
                 description, cuisineTagIds) → slug = slugInput ?? slugify(name)
                 → localSlugState dérivé → useEffect(debounce 400ms) si format
                 valide → checkBrandSlug → setRemoteSlugState → onSubmit →
                 createBrand → router.push.

ecosystem:       Store = [
                   "@/app/store/page.tsx",
                   "@/app/store/layout.tsx",
                   "@/app/store/onboarding/page.tsx",
                   "@/app/store/[workspaceSlug]/layout.tsx",
                   "@/app/store/[workspaceSlug]/onboarding/layout.tsx",
                   "@/app/store/[workspaceSlug]/onboarding/brand/page.tsx",
                   "@/app/store/actions/create-brand.ts",
                   "@/lib/validations/brand.ts",
                 ]
relatedFiles:    ["@/app/store/actions/create-brand.ts",
                  "@/app/store/actions/check-brand-slug.ts"]
imports:         ["react", "next/navigation", "sonner",
                  "@/app/store/actions/create-brand",
                  "@/app/store/actions/check-brand-slug",
                  "@/lib/validations/workspace",
                  "@/components/ui/button",
                  "@/components/ui/input",
                  "@/components/ui/label"]
exports:         ["BrandForm", "BrandFormProps"]
useBy:           ["@/app/store/[workspaceSlug]/onboarding/brand/page.tsx"]

userStories:     ["*en tant que professionnel je veux que mon slug de marque soit auto-généré",
                  "*en tant que professionnel je veux savoir si mon slug de marque est disponible",
                  "*en tant que professionnel je veux associer des cuisines à ma marque"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createBrand } from "@/app/store/actions/create-brand";
import { checkBrandSlug } from "@/app/store/actions/check-brand-slug";
import { SLUG_REGEX } from "@/lib/validations/workspace";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export type BrandFormProps = {
  workspaceSlug: string;
};

type RemoteSlugState =
  | { status: "idle" }
  | { status: "checking" }
  | { status: "available" }
  | { status: "unavailable"; reason: string };

const CUISINE_PRESETS: { id: string; label: string; emoji: string }[] = [
  { id: "pizza", label: "Pizza", emoji: "🍕" },
  { id: "sushi", label: "Sushi", emoji: "🍣" },
  { id: "burger", label: "Burger", emoji: "🍔" },
  { id: "healthy", label: "Healthy", emoji: "🥗" },
  { id: "halal", label: "Halal", emoji: "🥙" },
  { id: "asian", label: "Asiatique", emoji: "🍜" },
  { id: "italian", label: "Italien", emoji: "🍝" },
  { id: "mexican", label: "Mexicain", emoji: "🌮" },
  { id: "dessert", label: "Dessert", emoji: "🍰" },
  { id: "coffee", label: "Café", emoji: "☕" },
];

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

type LocalSlugState =
  | { status: "idle" }
  | { status: "tooShort" }
  | { status: "invalidFormat" }
  | { status: "valid" };

function getLocalSlugState(slug: string): LocalSlugState {
  const value = slug.trim().toLowerCase();
  if (!value) return { status: "idle" };
  if (value.length < 3) return { status: "tooShort" };
  if (!SLUG_REGEX.test(value)) return { status: "invalidFormat" };
  return { status: "valid" };
}

export function BrandForm({ workspaceSlug }: BrandFormProps) {
  const router = useRouter();
  const [name, setName] = React.useState("");
  // null = pas touché → slug dérivé du nom ; string = valeur saisie
  const [slugInput, setSlugInput] = React.useState<string | null>(null);
  const [description, setDescription] = React.useState("");
  const [cuisineTagIds, setCuisineTagIds] = React.useState<string[]>([]);
  const [remoteSlugState, setRemoteSlugState] = React.useState<RemoteSlugState>(
    { status: "idle" },
  );
  const [pending, setPending] = React.useState(false);
  const debounceRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const requestIdRef = React.useRef(0);

  // Auto-slug : dérivé du nom tant que l'utilisateur n'a pas touché le champ.
  const slug = slugInput ?? slugify(name);

  const localSlugState = getLocalSlugState(slug);

  // Vérification réseau du slug, uniquement si le format local est valide.
  // Tous les setState sont dans le callback async → pas de cascade synchrone.
  React.useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (localSlugState.status !== "valid") {
      return;
    }

    const value = slug.trim().toLowerCase();
    const requestId = ++requestIdRef.current;

    debounceRef.current = setTimeout(async () => {
      setRemoteSlugState({ status: "checking" });
      try {
        const result = await checkBrandSlug(workspaceSlug, value);
        if (requestId !== requestIdRef.current) return;
        if (result.available) {
          setRemoteSlugState({ status: "available" });
        } else {
          setRemoteSlugState({
            status: "unavailable",
            reason: result.reason,
          });
        }
      } catch {
        if (requestId !== requestIdRef.current) return;
        setRemoteSlugState({
          status: "unavailable",
          reason: "Vérification impossible.",
        });
      }
    }, 400);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [slug, workspaceSlug, localSlugState.status]);

  function toggleCuisine(id: string) {
    setCuisineTagIds((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id],
    );
  }

  const isSlugAvailable =
    localSlugState.status === "valid" &&
    remoteSlugState.status === "available";

  const canSubmit =
    name.trim().length >= 2 && isSlugAvailable && !pending;

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;

    setPending(true);
    const result = await createBrand(workspaceSlug, {
      name,
      slug,
      description,
      cuisineTagIds,
    });
    setPending(false);

    if (!result.ok) {
      toast.error(result.error);
      return;
    }

    toast.success("Marque créée !");
    router.push(`/store/${workspaceSlug}/onboarding/site`);
  }

  let slugMessage: React.ReactNode = null;
  if (localSlugState.status === "tooShort") {
    slugMessage = (
      <span className="inline-flex items-center gap-1 font-medium text-red-600">
        <svg className="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
        3 caractères minimum.
      </span>
    );
  } else if (localSlugState.status === "invalidFormat") {
    slugMessage = (
      <span className="inline-flex items-center gap-1 font-medium text-red-600">
        <svg className="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
        Minuscules, chiffres et tirets uniquement.
      </span>
    );
  } else if (localSlugState.status === "idle") {
    slugMessage = (
      <span className="text-muted-foreground">
        3 à 40 caractères, minuscules, chiffres et tirets.
      </span>
    );
  } else if (remoteSlugState.status === "checking") {
    slugMessage = <span className="text-muted-foreground">Vérification…</span>;
  } else if (remoteSlugState.status === "available") {
    slugMessage = (
      <span className="inline-flex items-center gap-1 font-medium text-emerald-600">
        <svg className="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
        </svg>
        Disponible
      </span>
    );
  } else if (remoteSlugState.status === "unavailable") {
    slugMessage = (
      <span className="inline-flex items-center gap-1 font-medium text-red-600">
        <svg className="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
        {remoteSlugState.reason}
      </span>
    );
  } else {
    slugMessage = <span className="text-muted-foreground">Vérification…</span>;
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg sm:p-8"
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="name" className="text-sm font-semibold">
            Nom de la marque
          </Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Pizza Royale"
            autoComplete="organization"
            className="h-11 focus-visible:border-orange-500 focus-visible:ring-orange-500/40"
            disabled={pending}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="slug" className="text-sm font-semibold">
            Identifiant (slug)
          </Label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
              /store/{workspaceSlug}/
            </span>
            <Input
              id="slug"
              value={slug}
              onChange={(e) => setSlugInput(slugify(e.target.value))}
              placeholder="pizza-royale"
              className="h-11 pl-[190px] font-mono text-sm focus-visible:border-orange-500 focus-visible:ring-orange-500/40"
              disabled={pending}
            />
          </div>
          <div className="min-h-[1.25rem] text-xs">{slugMessage}</div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="description" className="text-sm font-semibold">
            Description <span className="font-normal text-muted-foreground">(facultatif)</span>
          </Label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Quelques mots sur votre marque…"
            rows={3}
            maxLength={280}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:border-orange-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/40 disabled:opacity-50"
            disabled={pending}
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label className="text-sm font-semibold">
            Types de cuisine <span className="font-normal text-muted-foreground">(facultatif)</span>
          </Label>
          <div className="flex flex-wrap gap-2">
            {CUISINE_PRESETS.map((c) => {
              const active = cuisineTagIds.includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => toggleCuisine(c.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? "border-orange-500 bg-orange-500 text-white shadow-md"
                      : "border-slate-200 bg-white text-slate-600 hover:border-orange-300 hover:text-orange-600"
                  }`}
                  disabled={pending}
                >
                  <span>{c.emoji}</span>
                  {c.label}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-muted-foreground">
            Aident les clients à découvrir votre marque.
          </p>
        </div>

        <Button
          type="submit"
          disabled={!canSubmit}
          className="mt-2 h-12 w-full bg-gradient-to-r from-red-600 to-orange-500 text-base font-bold text-white shadow-md hover:from-red-700 hover:to-orange-600 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {pending ? "Création…" : "Créer la marque et continuer"}
        </Button>
      </div>
    </form>
  );
}