/*
path :           components/store/sites/SiteDialog.tsx
tag :            ["store", "sites", "create", "update", "dialog", "client"]
projectId:       <MiamMiamListo>
type:            component
generic:         false

role:            Dialogue client de création / édition d'un établissement. Gère
                 le formulaire (nom, slug auto-généré via slugify sauf édition
                 manuelle, adresse, ville, code postal, pays ISO-2, téléphone,
                 courriel, acceptation des commandes, temps de préparation
                 0–600 min), valide côté client, appelle createSite ou
                 updateSite, affiche un toast et rafraîchit la route. Gère les
                 états pending / succès / erreur.

flow:            SiteDialog → soumission form → handleSubmit → slugify(slug) +
                 validation (nom, slug ≥2, prepMinutes entier 0..600) →
                 si site : updateSite({ siteId, ... }) sinon
                 createSite({ workspaceId, ... }) → si !ok toast.error → sinon
                 toast.success + fermeture + router.refresh() → finally
                 setPending(false).

ecosystem:       Site = [
                   "@/app/store/[workspaceSlug]/sites/page.tsx",
                   "@/app/store/actions/site-actions.ts",
                   "@/components/store/sites/SiteDialog.tsx",
                   "@/components/store/sites/SiteTable.tsx",
                   "@/lib/server/store/workspaces/organization.ts",
                 ]
relatedFiles:    ["@/app/store/actions/site-actions.ts",
                  "@/components/store/sites/SiteTable.tsx"]
imports:         ["react (useState, FormEvent)",
                  "next/navigation (useRouter)",
                  "sonner (toast)",
                  "lucide-react (Pencil, Plus)",
                  "@/app/store/actions/site-actions (createSite, updateSite)",
                  "@/components/ui/button (Button)",
                  "@/components/ui/dialog (Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger)"]
exports:         ["SiteDialog", "SiteDialogRecord"]

useBy:           ["@/components/store/sites/SiteTable.tsx"]

userStories:     ["*en tant qu'administrateur je veux créer un établissement depuis la liste",
                  "*en tant qu'administrateur je veux modifier un établissement existant"]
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
import { Pencil, Plus } from "lucide-react";

import { createSite, updateSite } from "@/app/store/actions/site-actions";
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

export type SiteDialogRecord = {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly address: string | null;
  readonly city: string | null;
  readonly postalCode: string | null;
  readonly country: string | null;
  readonly phone: string | null;
  readonly email: string | null;
  readonly acceptingOrders: boolean;
  readonly avgPrepMinutes: number;
};

type SiteDialogProps = {
  readonly workspaceId: string;
  readonly site?: SiteDialogRecord;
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

export function SiteDialog({ workspaceId, site }: SiteDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [name, setName] = useState(site?.name ?? "");
  const [slug, setSlug] = useState(site?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(site));
  const [address, setAddress] = useState(site?.address ?? "");
  const [city, setCity] = useState(site?.city ?? "");
  const [postalCode, setPostalCode] = useState(site?.postalCode ?? "");
  const [country, setCountry] = useState(site?.country ?? "");
  const [phone, setPhone] = useState(site?.phone ?? "");
  const [email, setEmail] = useState(site?.email ?? "");
  const [acceptingOrders, setAcceptingOrders] = useState(
    site?.acceptingOrders ?? true,
  );
  const [avgPrepMinutes, setAvgPrepMinutes] = useState(
    String(site?.avgPrepMinutes ?? 20),
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const prepMinutes = Number(avgPrepMinutes);
    const normalizedSlug = slugify(slug);
    if (
      !name.trim() ||
      normalizedSlug.length < 2 ||
      !Number.isInteger(prepMinutes) ||
      prepMinutes < 0 ||
      prepMinutes > 600
    ) {
      toast.error(
        "Vérifiez le nom, le slug et le temps de préparation (0 à 600 minutes).",
      );
      return;
    }

    setPending(true);
    try {
      const result = site
        ? await updateSite({
            siteId: site.id,
            name: name.trim(),
            slug: normalizedSlug,
            address: address.trim() || null,
            city: city.trim() || null,
            postalCode: postalCode.trim() || null,
            country: country.trim().toUpperCase() || null,
            phone: phone.trim() || null,
            email: email.trim() || null,
            acceptingOrders,
            avgPrepMinutes: prepMinutes,
          })
        : await createSite({
            workspaceId,
            name: name.trim(),
            slug: normalizedSlug,
            address: address.trim() || undefined,
            city: city.trim() || undefined,
            postalCode: postalCode.trim() || undefined,
            country: country.trim().toUpperCase() || undefined,
            phone: phone.trim() || undefined,
            email: email.trim() || undefined,
            acceptingOrders,
            avgPrepMinutes: prepMinutes,
          });

      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(
        site ? "Établissement mis à jour." : "Établissement créé.",
      );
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
            variant={site ? "outline" : "default"}
          >
            {site ? (
              <Pencil className="mr-2 size-4" />
            ) : (
              <Plus className="mr-2 size-4" />
            )}
            {site ? "Modifier" : "Nouvel établissement"}
          </Button>
        }
      />
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {site ? "Modifier l'établissement" : "Créer un établissement"}
          </DialogTitle>
          <DialogDescription>
            Un établissement est un site physique de préparation, de retrait ou
            de livraison. Il peut accueillir plusieurs marques.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={handleSubmit}
          className="max-h-[70vh] space-y-4 overflow-y-auto pr-1"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="site-name" className={labelClass}>
                Nom *
              </label>
              <input
                id="site-name"
                className={inputClass}
                value={name}
                onChange={(event) => {
                  const next = event.target.value;
                  setName(next);
                  if (!slugEdited) setSlug(slugify(next));
                }}
                maxLength={200}
                required
                disabled={pending}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="site-slug" className={labelClass}>
                Slug *
              </label>
              <input
                id="site-slug"
                className={inputClass}
                value={slug}
                onChange={(event) => {
                  setSlug(event.target.value);
                  setSlugEdited(true);
                }}
                minLength={2}
                maxLength={80}
                pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                required
                disabled={pending}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="site-address" className={labelClass}>
              Adresse
            </label>
            <input
              id="site-address"
              className={inputClass}
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              maxLength={300}
              disabled={pending}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label htmlFor="site-city" className={labelClass}>
                Ville
              </label>
              <input
                id="site-city"
                className={inputClass}
                value={city}
                onChange={(event) => setCity(event.target.value)}
                maxLength={120}
                disabled={pending}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="site-postal" className={labelClass}>
                Code postal
              </label>
              <input
                id="site-postal"
                className={inputClass}
                value={postalCode}
                onChange={(event) => setPostalCode(event.target.value)}
                maxLength={20}
                disabled={pending}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="site-country" className={labelClass}>
                Pays (ISO-2)
              </label>
              <input
                id="site-country"
                className={inputClass}
                value={country}
                onChange={(event) => setCountry(event.target.value)}
                maxLength={2}
                disabled={pending}
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="site-phone" className={labelClass}>
                Téléphone
              </label>
              <input
                id="site-phone"
                className={inputClass}
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                maxLength={30}
                disabled={pending}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="site-email" className={labelClass}>
                Courriel
              </label>
              <input
                id="site-email"
                type="email"
                className={inputClass}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                maxLength={200}
                disabled={pending}
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="site-prep" className={labelClass}>
                Préparation moyenne (minutes)
              </label>
              <input
                id="site-prep"
                type="number"
                min={0}
                max={600}
                step={1}
                className={inputClass}
                value={avgPrepMinutes}
                onChange={(event) => setAvgPrepMinutes(event.target.value)}
                disabled={pending}
              />
            </div>
            <label className="flex items-center gap-2 self-end rounded-lg border border-border px-3 py-2.5 text-sm">
              <input
                type="checkbox"
                checked={acceptingOrders}
                onChange={(event) => setAcceptingOrders(event.target.checked)}
                disabled={pending}
                className="size-4"
              />
              Accepte les commandes
            </label>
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
                : site
                  ? "Enregistrer"
                  : "Créer l'établissement"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}