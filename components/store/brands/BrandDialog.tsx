/*
path :           components/store/brands/BrandDialog.tsx
tag :            ["store", "brands", "create", "update", "dialog", "client"]
projectId:       <MiamMiamListo>
type:            component
generic:         false

role:            Dialogue client de création / édition d'une marque. Gère le
                 formulaire (nom, slug auto-généré via slugify sauf édition
                 manuelle, description, site web, téléphone, courriel), appelle
                 createBrand ou updateBrand, affiche un toast et rafraîchit la
                 route. Gère les états pending / succès / erreur.

flow:            BrandDialog → soumission form → handleSubmit → slugify(slug)
                 → si brand : updateBrand({ brandId, ... }) sinon
                 createBrand({ workspaceId, ... }) → si !ok toast.error → sinon
                 toast.success + fermeture + router.refresh() → finally
                 setPending(false).

ecosystem:       Brand = [
                   "@/app/store/[workspaceSlug]/brands/page.tsx",
                   "@/app/store/actions/brand-actions.ts",
                   "@/components/store/brands/BrandArchiveDialog.tsx",
                   "@/components/store/brands/BrandDialog.tsx",
                   "@/components/store/brands/BrandTable.tsx",
                   "@/lib/server/store/workspaces/organization.ts",
                 ]
relatedFiles:    ["@/app/store/actions/brand-actions.ts",
                  "@/components/store/brands/BrandTable.tsx"]
imports:         ["react (useState, FormEvent)",
                  "next/navigation (useRouter)",
                  "sonner (toast)",
                  "lucide-react (Plus, Pencil)",
                  "@/app/store/actions/brand-actions (createBrand, updateBrand)",
                  "@/components/ui/button (Button)",
                  "@/components/ui/dialog (Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger)"]
exports:         ["BrandDialog", "BrandDialogRecord"]

useBy:           ["@/components/store/brands/BrandTable.tsx"]

userStories:     ["*en tant qu'administrateur je veux créer une marque depuis la liste",
                  "*en tant qu'administrateur je veux modifier une marque existante"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use client";
// "use client" : formulaire contrôlé (useState), hooks router/toast, gestion d'événements.

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Pencil } from "lucide-react";

import { createBrand, updateBrand } from "@/app/store/actions/brand-actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export type BrandDialogRecord = {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly description: string | null;
  readonly website: string | null;
  readonly phone: string | null;
  readonly email: string | null;
};

type BrandDialogProps = {
  readonly workspaceId: string;
  readonly brand?: BrandDialogRecord;
};

const inputClass =
  "h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A36] focus-visible:ring-offset-2";
const labelClass = "text-xs font-semibold text-foreground";

function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function BrandDialog({ workspaceId, brand }: BrandDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [name, setName] = useState(brand?.name ?? "");
  const [slug, setSlug] = useState(brand?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(brand));
  const [description, setDescription] = useState(brand?.description ?? "");
  const [website, setWebsite] = useState(brand?.website ?? "");
  const [phone, setPhone] = useState(brand?.phone ?? "");
  const [email, setEmail] = useState(brand?.email ?? "");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);

    try {
      const normalizedSlug = slugify(slug);
      if (!name.trim() || normalizedSlug.length < 2) {
        toast.error("Le nom et un slug valide sont requis.");
        return;
      }

      const result = brand
        ? await updateBrand({
            brandId: brand.id,
            name: name.trim(),
            slug: normalizedSlug,
            description: description.trim() || null,
            website: website.trim() || null,
            phone: phone.trim() || null,
            email: email.trim() || null,
          })
        : await createBrand({
            workspaceId,
            name: name.trim(),
            slug: normalizedSlug,
            description: description.trim() || undefined,
            website: website.trim() || undefined,
            phone: phone.trim() || undefined,
            email: email.trim() || undefined,
          });

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      toast.success(brand ? "Marque mise à jour." : "Marque créée.");
      setOpen(false);
      router.refresh();
    } catch {
      toast.error("Une erreur est survenue pendant l'enregistrement.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            type="button"
            size="sm"
            variant={brand ? "outline" : "default"}
          >
            {brand ? (
              <Pencil className="mr-2 size-4" />
            ) : (
              <Plus className="mr-2 size-4" />
            )}
            {brand ? "Modifier" : "Nouvelle marque"}
          </Button>
        }
      />
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>
            {brand ? "Modifier la marque" : "Créer une marque"}
          </DialogTitle>
          <DialogDescription>
            Une marque est une enseigne commerciale du Workspace. Elle peut être
            associée à plusieurs établissements.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="brand-name" className={labelClass}>
              Nom *
            </label>
            <input
              id="brand-name"
              className={inputClass}
              value={name}
              onChange={(event) => {
                const nextName = event.target.value;
                setName(nextName);
                if (!slugEdited) setSlug(slugify(nextName));
              }}
              required
              maxLength={200}
              disabled={pending}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="brand-slug" className={labelClass}>
              Slug *
            </label>
            <input
              id="brand-slug"
              className={inputClass}
              value={slug}
              onChange={(event) => {
                setSlug(event.target.value);
                setSlugEdited(true);
              }}
              required
              minLength={2}
              maxLength={80}
              pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
              disabled={pending}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="brand-description" className={labelClass}>
              Description
            </label>
            <textarea
              id="brand-description"
              className="min-h-20 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A36]"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={2000}
              disabled={pending}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="brand-website" className={labelClass}>
                Site web
              </label>
              <input
                id="brand-website"
                type="url"
                className={inputClass}
                value={website}
                onChange={(event) => setWebsite(event.target.value)}
                disabled={pending}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="brand-phone" className={labelClass}>
                Téléphone
              </label>
              <input
                id="brand-phone"
                className={inputClass}
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                maxLength={30}
                disabled={pending}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="brand-email" className={labelClass}>
              Courriel
            </label>
            <input
              id="brand-email"
              type="email"
              className={inputClass}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              maxLength={200}
              disabled={pending}
            />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={pending}
            >
              Annuler
            </Button>
            <Button type="submit" disabled={pending}>
              {pending
                ? "Enregistrement…"
                : brand
                  ? "Enregistrer"
                  : "Créer la marque"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}