/*
path :           app/store/onboarding/workspace-form.tsx
tag :            ["store", "workspace", "form", "onboarding", "client"]
projectId:       <MiamMiamListo>
type :           component
generic:         false

role:            Formulaire client de création de workspace. Nom, slug
                 (auto-généré depuis le nom, modifiable, vérifié en direct
                 avec debounce 400ms via checkWorkspaceSlug), description
                 facultative. Affiche un badge de disponibilité du slug
                 (disponible / indisponible / vérification). Bouton submit
                 désactivé si slug indisponible ou en cours de vérification.
                 À la soumission : createWorkspace() → router.push vers
                 /store/[slug]/onboarding/brand. "use client" justifié :
                 état local, debounce, appel Server Action.

flow:            WorkspaceForm → useState(name, slug, description, slugState) →
                 onNameChange → slugify(name) → setSlug → debounce 400ms →
                 checkWorkspaceSlug(slug) → setSlugState → onSubmit →
                 createWorkspace({ name, slug, description }) → si ok
                 router.push(/store/[slug]/onboarding/brand) → sinon toast
                 erreur.

ecosystem:       Store = [
                   "@/app/store/page.tsx",
                   "@/app/store/layout.tsx",
                   "@/app/store/onboarding/page.tsx",
                   "@/app/store/actions/check-slug.ts",
                   "@/app/store/actions/create-workspace.ts",
                   "@/lib/auth/session.ts",
                   "@/lib/validations/workspace.ts",
                 ]
relatedFiles:    ["@/app/store/actions/create-workspace.ts",
                  "@/app/store/actions/check-slug.ts",
                  "@/lib/validations/workspace.ts"]
imports:         ["react", "next/navigation", "sonner",
                  "@/app/store/actions/create-workspace",
                  "@/app/store/actions/check-slug",
                  "@/lib/validations/workspace",
                  "@/components/ui/button",
                  "@/components/ui/input",
                  "@/components/ui/label"]
exports:         ["WorkspaceForm"]
useBy:           ["@/app/store/onboarding/page.tsx"]

userStories:     ["*en tant que professionnel je veux que mon slug soit généré depuis le nom",
                  "*en tant que professionnel je veux savoir si mon slug est disponible en direct",
                  "*en tant que professionnel je veux créer mon workspace"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createWorkspace } from "@/app/store/actions/create-workspace";
import { checkWorkspaceSlug } from "@/app/store/actions/check-slug";
import { SLUG_REGEX } from "@/lib/validations/workspace";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type SlugState =
  | { status: "idle" }
  | { status: "checking" }
  | { status: "available" }
  | { status: "unavailable"; reason: string };

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

export function WorkspaceForm() {
  const router = useRouter();
  const [name, setName] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [slugTouched, setSlugTouched] = React.useState(false);
  const [description, setDescription] = React.useState("");
  const [slugState, setSlugState] = React.useState<SlugState>({ status: "idle" });
  const [pending, setPending] = React.useState(false);
  const debounceRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  // Auto-slug tant que l'utilisateur n'a pas touché le champ slug
  React.useEffect(() => {
    if (!slugTouched) {
      setSlug(slugify(name));
    }
  }, [name, slugTouched]);

  // Vérification du slug avec debounce
  React.useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    const value = slug.trim().toLowerCase();
    if (!value) {
      setSlugState({ status: "idle" });
      return;
    }
    if (value.length < 3) {
      setSlugState({ status: "unavailable", reason: "3 caractères minimum." });
      return;
    }
    if (!SLUG_REGEX.test(value)) {
      setSlugState({
        status: "unavailable",
        reason: "Minuscules, chiffres et tirets uniquement.",
      });
      return;
    }

    setSlugState({ status: "checking" });
    debounceRef.current = setTimeout(async () => {
      try {
        const result = await checkWorkspaceSlug(value);
        if (result.available) {
          setSlugState({ status: "available" });
        } else {
          setSlugState({ status: "unavailable", reason: result.reason });
        }
      } catch {
        setSlugState({
          status: "unavailable",
          reason: "Vérification impossible.",
        });
      }
    }, 400);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [slug]);

  const canSubmit =
    name.trim().length >= 2 &&
    slugState.status === "available" &&
    !pending;

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;

    setPending(true);
    const result = await createWorkspace({
      name,
      slug,
      description,
    });
    setPending(false);

    if (!result.ok) {
      toast.error(result.error);
      return;
    }

    toast.success("Workspace créé !");
    router.push(`/store/${result.slug}/onboarding/brand`);
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg sm:p-8"
    >
      <div className="flex flex-col gap-5">
        {/* Nom */}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="name" className="text-sm font-semibold">
            Nom du workspace
          </Label>
          <Input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ma super enseigne"
            autoComplete="organization"
            className="h-11 focus-visible:border-orange-500 focus-visible:ring-orange-500/40"
            disabled={pending}
          />
          <p className="text-xs text-muted-foreground">
            Le nom de votre entreprise ou de votre enseigne.
          </p>
        </div>

        {/* Slug */}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="slug" className="text-sm font-semibold">
            Identifiant (slug)
          </Label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
              /store/
            </span>
            <Input
              id="slug"
              type="text"
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(slugify(e.target.value));
              }}
              placeholder="ma-super-enseigne"
              className="h-11 pl-[68px] font-mono text-sm focus-visible:border-orange-500 focus-visible:ring-orange-500/40"
              disabled={pending}
              aria-describedby="slug-status"
            />
          </div>
          <div id="slug-status" className="min-h-[1.25rem] text-xs">
            {slugState.status === "checking" && (
              <span className="text-muted-foreground">Vérification…</span>
            )}
            {slugState.status === "available" && (
              <span className="inline-flex items-center gap-1 font-medium text-emerald-600">
                <svg className="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
                Disponible
              </span>
            )}
            {slugState.status === "unavailable" && (
              <span className="inline-flex items-center gap-1 font-medium text-red-600">
                <svg className="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
                {slugState.reason}
              </span>
            )}
            {slugState.status === "idle" && (
              <span className="text-muted-foreground">
                3 à 40 caractères, minuscules, chiffres et tirets.
              </span>
            )}
          </div>
        </div>

        {/* Description */}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="description" className="text-sm font-semibold">
            Description <span className="font-normal text-muted-foreground">(facultatif)</span>
          </Label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Quelques mots sur votre activité…"
            rows={3}
            maxLength={280}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:border-orange-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/40 disabled:opacity-50"
            disabled={pending}
          />
          <p className="text-xs text-muted-foreground text-right">
            {description.length}/280
          </p>
        </div>

        <Button
          type="submit"
          disabled={!canSubmit}
          className="mt-2 h-12 w-full bg-gradient-to-r from-red-600 to-orange-500 text-base font-bold text-white shadow-md hover:from-red-700 hover:to-orange-600 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {pending ? (
            "Création…"
          ) : (
            <>
              Créer mon workspace
              <svg className="ml-2 size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </>
          )}
        </Button>
      </div>
    </form>
  );
}