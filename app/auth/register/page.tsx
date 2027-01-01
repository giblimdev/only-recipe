/*
path :           app/auth/register/page.tsx
tag :            ["auth", "register", "page", "form", "zod", "ux",
                  "password", "avatar", "terms", "controlled-checkbox"]
projectId :      <genesis>
type :           page
generic :        false

role :           Page d'inscription de MiamMiamListo. Contenu de la carte
                 fourni par auth/layout.tsx. Champs : avatar (upload + aperçu
                 80px + retirer), nom, email, mot de passe (toggle œil),
                 confirmation (toggle œil), case à cocher CGU + Privacy
                 OBLIGATOIRE via z.boolean().refine((v) => v === true).
                 acceptTerms est un boolean (false par défaut), compatible
                 avec react-hook-form et SubmitHandler<RegisterInput>. La
                 Checkbox Base UI est strictement contrôlée :
                 checked={field.value === true}. Règles mot de passe en
                 grille 2 colonnes colorées. Palette MiamMiamListo :
                 rouge corail (#e63946), orange (#ff8c42), bleu (#1d3557).
                 Logo en tête de carte. Séparateur + lien « Déjà un compte ?
                 Se connecter » en bas de carte.

flow :           useForm<RegisterInput> → onSubmit → signUp.email →
                 si avatar : updateUser({ image }) → router.push("/home").

ecosystem :      Auth = [
                   "@/app/(public)/auth/layout.tsx",
                   "@/app/(public)/auth/register/page.tsx",
                   "@/lib/auth/auth-client.ts",
                   "@/lib/validations/auth.ts",
                 ]
relatedFiles :   ["@/app/(public)/auth/login/page.tsx",
                  "@/lib/validations/auth.ts",
                  "@/lib/auth/auth-client.ts",
                  "@/components/layout/header/logo.tsx"]
imports :        ["react", "next/link", "next/navigation", "react-hook-form",
                  "@hookform/resolvers/zod", "sonner", "lucide-react",
                  "@/lib/validations/auth", "@/lib/auth/auth-client",
                  "@/components/layout/header/logo",
                  "@/components/ui/button", "@/components/ui/input",
                  "@/components/ui/label", "@/components/ui/checkbox"]
exports :        ["default RegisterPage"]
useBy :          []

userStories :    ["*en tant qu'utilisateur je veux créer un compte avec un avatar",
                  "*en tant qu'utilisateur je veux accepter les CGU et la politique de confidentialité",
                  "*en tant qu'utilisateur je veux un mot de passe robuste validé en temps réel",
                  "*en tant qu'utilisateur je veux accéder facilement au lien de connexion"]
status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/
"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Check, Eye, EyeOff, Upload, User, X } from "lucide-react";
import { registerSchema, type RegisterInput } from "@/lib/validations/auth";
import { authClient } from "@/lib/auth/auth-client";
import Logo from "@/components/layout/header/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

const PASSWORD_RULES = [
  {
    key: "min",
    label: "8 caractères min.",
    test: (v: string) => v.length >= 8,
  },
  {
    key: "lower",
    label: "Une minuscule",
    test: (v: string) => /[a-z]/.test(v),
  },
  {
    key: "upper",
    label: "Une majuscule",
    test: (v: string) => /[A-Z]/.test(v),
  },
  { key: "digit", label: "Un chiffre", test: (v: string) => /[0-9]/.test(v) },
  {
    key: "special",
    label: "Un caractère spécial",
    test: (v: string) => /[^a-zA-Z0-9]/.test(v),
  },
] as const;

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirm, setShowConfirm] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const [avatar, setAvatar] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    mode: "onChange",
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      acceptTerms: false,
    },
  });

  const passwordValue = form.watch("password") ?? "";
  const confirmValue = form.watch("confirmPassword") ?? "";
  const passwordsMatch =
    confirmValue.length > 0 && passwordValue === confirmValue;

  function onAvatarChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Le fichier doit être une image.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error("L'image ne doit pas dépasser 2 Mo.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setAvatar(reader.result as string);
    reader.readAsDataURL(file);
  }

  function removeAvatar() {
    setAvatar(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function onSubmit(data: RegisterInput) {
    setPending(true);
    const { error } = await authClient.signUp.email({
      name: data.name,
      email: data.email,
      password: data.password,
    });

    if (error) {
      setPending(false);
      toast.error(error.message ?? "Inscription impossible.");
      return;
    }

    if (avatar) {
      await authClient.updateUser({ image: avatar });
    }

    setPending(false);
    toast.success("Compte créé. Bienvenue sur MiamMiamListo !");
    router.push("/");
  }

  return (
    <div className="flex flex-col">
      {/* Bandeau supérieur avec logo MiamMiamListo + dégradé rouge/orange */}
      <div className="relative overflow-hidden border-b border-border bg-gradient-to-br from-red-500/10 via-orange-500/10 to-blue-500/10 px-6 py-6 sm:px-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-16 size-48 rounded-full bg-gradient-to-br from-red-400/20 to-orange-400/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 -left-16 size-48 rounded-full bg-gradient-to-br from-orange-400/20 to-blue-400/20 blur-3xl"
        />
        <div className="relative flex flex-col gap-4">
          <Logo />
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              Créer un compte
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Rejoignez MiamMiamListo et commencez à commander en quelques
              secondes.
            </p>
          </div>
        </div>
      </div>

      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex flex-col gap-5 p-6 sm:p-8"
      >
        {/* Avatar */}
        <div className="flex flex-col items-center gap-3">
          <div className="flex size-20 items-center justify-center overflow-hidden rounded-full border-2 border-border bg-gradient-to-br from-red-500/10 via-orange-500/10 to-blue-500/10 ring-4 ring-red-500/10">
            {avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatar}
                alt="Aperçu de l'avatar"
                className="size-full object-cover"
              />
            ) : (
              <User className="size-8 text-red-500/70" aria-hidden="true" />
            )}
          </div>
          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={onAvatarChange}
              className="hidden"
              id="avatar"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              className="border-orange-300/60 text-orange-700 hover:bg-orange-50 hover:text-orange-800 dark:border-orange-500/40 dark:text-orange-300 dark:hover:bg-orange-500/10"
            >
              <Upload className="mr-1.5 size-3.5" aria-hidden="true" />
              {avatar ? "Changer" : "Ajouter un avatar"}
            </Button>
            {avatar && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={removeAvatar}
                className="text-muted-foreground hover:text-red-600"
              >
                <X className="mr-1.5 size-3.5" aria-hidden="true" />
                Retirer
              </Button>
            )}
          </div>
          <p className="text-xs text-muted-foreground">PNG/JPG, 2 Mo max.</p>
        </div>

        {/* Nom */}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="name">Nom</Label>
          <Input
            id="name"
            autoComplete="name"
            className="focus-visible:ring-orange-500/40 focus-visible:border-orange-500"
            {...form.register("name")}
          />
          {form.formState.errors.name && (
            <p className="text-xs text-destructive">
              {form.formState.errors.name.message}
            </p>
          )}
        </div>

        {/* Email */}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            className="focus-visible:ring-orange-500/40 focus-visible:border-orange-500"
            {...form.register("email")}
          />
          {form.formState.errors.email && (
            <p className="text-xs text-destructive">
              {form.formState.errors.email.message}
            </p>
          )}
        </div>

        {/* Mot de passe */}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="password">Mot de passe</Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              className="pr-10 focus-visible:ring-orange-500/40 focus-visible:border-orange-500"
              {...form.register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={
                showPassword
                  ? "Masquer le mot de passe"
                  : "Afficher le mot de passe"
              }
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-orange-600"
            >
              {showPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>
          <ul className="mt-1 grid grid-cols-1 gap-x-4 gap-y-1 text-xs sm:grid-cols-2">
            {PASSWORD_RULES.map((rule) => {
              const ok = rule.test(passwordValue);
              return (
                <li
                  key={rule.key}
                  className={
                    ok
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-muted-foreground"
                  }
                >
                  <span className="inline-flex items-center gap-1.5">
                    {ok ? (
                      <Check className="size-3" />
                    ) : (
                      <X className="size-3" />
                    )}
                    {rule.label}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Confirmation */}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="confirmPassword">Confirmer le mot de passe</Label>
          <div className="relative">
            <Input
              id="confirmPassword"
              type={showConfirm ? "text" : "password"}
              autoComplete="new-password"
              className="pr-10 focus-visible:ring-orange-500/40 focus-visible:border-orange-500"
              {...form.register("confirmPassword")}
            />
            <button
              type="button"
              onClick={() => setShowConfirm((v) => !v)}
              aria-label={
                showConfirm
                  ? "Masquer la confirmation"
                  : "Afficher la confirmation"
              }
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-orange-600"
            >
              {showConfirm ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>
          {confirmValue.length > 0 && (
            <p
              className={
                passwordsMatch
                  ? "text-xs text-emerald-600 dark:text-emerald-400"
                  : "text-xs text-destructive"
              }
            >
              {passwordsMatch
                ? "Les mots de passe correspondent."
                : "Les mots de passe ne correspondent pas."}
            </p>
          )}
        </div>

        {/* Acceptation CGU + Privacy */}
        <Controller
          control={form.control}
          name="acceptTerms"
          render={({ field }) => (
            <div className="flex flex-col gap-1.5">
              <div className="flex items-start gap-2.5 rounded-lg border border-orange-200/60 bg-orange-50/50 p-3 dark:border-orange-500/20 dark:bg-orange-500/5">
                <Checkbox
                  id="acceptTerms"
                  checked={field.value === true}
                  onCheckedChange={(checked) =>
                    field.onChange(checked === true)
                  }
                  className="mt-0.5 border-orange-400 data-[state=checked]:border-orange-600 data-[state=checked]:bg-orange-600"
                />
                <Label
                  htmlFor="acceptTerms"
                  className="text-xs leading-relaxed font-normal text-muted-foreground"
                >
                  J&apos;accepte les{" "}
                  <Link
                    href="/legal/terms"
                    target="_blank"
                    className="font-medium text-orange-700 underline underline-offset-4 hover:text-orange-800 dark:text-orange-300"
                  >
                    CGU
                  </Link>{" "}
                  et la{" "}
                  <Link
                    href="/legal/privacy"
                    target="_blank"
                    className="font-medium text-orange-700 underline underline-offset-4 hover:text-orange-800 dark:text-orange-300"
                  >
                    politique de confidentialité
                  </Link>
                  .
                </Label>
              </div>
              {form.formState.errors.acceptTerms && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.acceptTerms.message}
                </p>
              )}
            </div>
          )}
        />

        <Button
          type="submit"
          disabled={pending || !form.formState.isValid}
          className="mt-1 h-11 bg-gradient-to-r from-red-600 via-orange-500 to-orange-500 text-white shadow-md transition-all hover:from-red-700 hover:via-orange-600 hover:to-orange-600 hover:shadow-lg"
        >
          {pending ? "Création…" : "Créer mon compte"}
        </Button>
      </form>

      {/* Séparateur + lien connexion */}
      <div className="border-t border-border bg-gradient-to-r from-red-500/5 via-orange-500/5 to-blue-500/5 px-6 py-4 text-center sm:px-8">
        <p className="text-sm text-muted-foreground">
          Déjà un compte ?{" "}
          <Link
            href="/auth/login"
            className="font-semibold text-orange-600 underline-offset-4 hover:text-orange-700 hover:underline dark:text-orange-400"
          >
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}
