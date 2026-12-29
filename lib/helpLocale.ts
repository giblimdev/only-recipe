/*
path :           lib/helpLocale.ts
tag :            ["locale", "language", "i18n", "configuration", "validation"]
projectId :      <UltimateBaseApp>
type :           helper
generic :        true

role :           Référentiel central des langues de l'application.
                 Définit les langues disponibles, la langue par défaut, 
                 le nom du cookie et les fonctions de validation.
                 Ne dépend ni de React, ni de Next.js.

flow :           APP_LOCALES → AppLocale → validation isAppLocale()
                 → DEFAULT_LOCALE si la préférence est invalide.

ecosystem :      Internationalization = [
                   "@/lib/helpLocale.ts",
                   "@/components/layout/header/SelectLang.tsx",
                   "@/components/layout/AppHeader.tsx",
                 ]

relatedFiles :   [
                   "@/components/layout/header/SelectLang.tsx",
                   "@/components/layout/AppHeader.tsx",
                   "@/app/help/page.tsx",
                 ]

imports :        []

exports :        [
                   "APP_LOCALES",
                   "APP_LANGUAGES",
                   "APP_LOCALE_COOKIE",
                   "AppLocale",
                   "DEFAULT_LOCALE",
                   "isAppLocale",
                 ]

useBy :          [
                   "@/components/layout/header/SelectLang.tsx",
                   "@/components/layout/AppHeader.tsx",
                   "@/app/help/page.tsx",
                 ]

userStories :    [
                   "*en tant qu'utilisateur je veux disposer de plusieurs langues dans Genesis",
                   "*en tant que développeur je veux centraliser les codes linguistiques",
                 ]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

export const APP_LOCALES = ["fr", "es", "en"] as const;

export type AppLocale = (typeof APP_LOCALES)[number];

export const DEFAULT_LOCALE: AppLocale = "fr";

export const APP_LOCALE_COOKIE = "genesis-lang";

export const APP_LANGUAGES: ReadonlyArray<{
  readonly value: AppLocale;
  readonly nativeName: string;
  readonly label: string;
}> = [
  {
    value: "fr",
    nativeName: "Français",
    label: "Français",
  },
  {
    value: "es",
    nativeName: "Español",
    label: "Espagnol",
  },
  {
    value: "en",
    nativeName: "English",
    label: "Anglais",
  },
];

export function isAppLocale(value: unknown): value is AppLocale {
  return (
    typeof value === "string" && APP_LOCALES.some((locale) => locale === value)
  );
}
