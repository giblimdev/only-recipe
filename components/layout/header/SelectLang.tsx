/*
path :           components/layout/header/SelectLang.tsx
tag :            ["layout", "header", "language", "locale", "selector",
                  "client-component", "accessibility"]
projectId :      <UltimateBaseApp>
type :           component
generic :        true

role :           Sélecteur de langue global de Genesis.
                 Affiche les langues disponibles dans un select natif.
                 Enregistre le choix dans le cookie genesis-lang.
                 Déclenche router.refresh() pour actualiser les
                 Server Components après modification.
                 Ne gère pas les traductions : il gère uniquement
                 la préférence linguistique.

flow :           initialLocale → initialisation locale → sélection →
                 validation du code → écriture cookie → router.refresh().

ecosystem :      Internationalization = [
                   "@/lib/helpLocale.ts",
                   "@/components/layout/header/SelectLang.tsx",
                   "@/components/layout/AppHeader.tsx",
                 ]

relatedFiles :   [
                   "@/lib/helpLocale.ts",
                   "@/components/layout/AppHeader.tsx",
                 ]

imports :        [
                   "react",
                   "next/navigation",
                   "lucide-react",
                   "@/lib/helpLocale",
                 ]

exports :        [
                   "SelectLang",
                   "SelectLangProps",
                 ]

useBy :          [
                   "@/components/layout/AppHeader.tsx",
                 ]

userStories :    [
                   "*en tant qu'utilisateur je veux changer la langue depuis le Header",
                   "*en tant qu'utilisateur je veux conserver ma préférence linguistique",
                 ]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Languages } from "lucide-react";

import {
  APP_LANGUAGES,
  APP_LOCALE_COOKIE,
  type AppLocale,
  isAppLocale,
} from "@/lib/helpLocale";

/* ------------------------------------------------------------------ */
/* Types                                                              */
/* ------------------------------------------------------------------ */

export interface SelectLangProps {
  readonly initialLocale: AppLocale;
  readonly className?: string;
}

/* ------------------------------------------------------------------ */
/* Component                                                          */
/* ------------------------------------------------------------------ */

export function SelectLang({ initialLocale, className }: SelectLangProps) {
  const router = useRouter();

  const [locale, setLocale] = useState<AppLocale>(initialLocale);
  const [isPending, startTransition] = useTransition();

  function handleChange(value: string): void {
    if (!isAppLocale(value) || value === locale) {
      return;
    }

    setLocale(value);

    document.cookie = [
      `${APP_LOCALE_COOKIE}=${value}`,
      "Path=/",
      "Max-Age=31536000",
      "SameSite=Lax",
    ].join("; ");

    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <div
      className={["flex shrink-0 items-center gap-2", className ?? ""].join(
        " ",
      )}
    >
      <Languages
        aria-hidden="true"
        className="size-4 shrink-0 text-muted-foreground"
      />

      <label htmlFor="genesis-language" className="sr-only">
        Choisir la langue
      </label>

      <select
        id="genesis-language"
        name="language"
        value={locale}
        onChange={(event) => handleChange(event.target.value)}
        disabled={isPending}
        aria-busy={isPending}
        className={[
          "h-9 min-w-0 max-w-32 cursor-pointer appearance-none",
          "rounded-lg border border-border bg-background",
          "px-3 text-sm font-medium text-foreground",
          "outline-none transition-colors",
          "hover:bg-accent",
          "focus-visible:ring-2 focus-visible:ring-ring",
          "disabled:cursor-wait disabled:opacity-60",
        ].join(" ")}
      >
        {APP_LANGUAGES.map((language) => (
          <option key={language.value} value={language.value}>
            {language.nativeName}
          </option>
        ))}
      </select>
    </div>
  );
}

export default SelectLang;
