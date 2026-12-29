/*
path :           components/layout/AppHeader.tsx
tag :            ["layout", "header", "navigation", "user-menu",
                  "language", "server-component"]
projectId :      <UltimateBaseApp>
type :           component
generic :        false

role :           Header principal de l'application.
                 Compose le sélecteur linguistique et le menu utilisateur.
                 Lit la préférence linguistique depuis le cookie côté serveur.
                 Ne contient pas encore la navigation principale Nav :
                 celle-ci sera intégrée ultérieurement.

flow :           AppHeader() → cookies() → lecture genesis-lang →
                 validation de la langue → rendu SelectLang + UserMenu.

ecosystem :      ApplicationLayout = [
                   "@/components/layout/AppHeader.tsx",
                   "@/components/layout/header/UserMenu.tsx",
                   "@/components/layout/header/SelectLang.tsx",
                 ]

relatedFiles :   [
                   "@/lib/helpLocale.ts",
                   "@/components/layout/header/UserMenu.tsx",
                   "@/components/layout/header/SelectLang.tsx",
                 ]

imports :        [
                   "next/headers",
                   "@/components/layout/header/UserMenu",
                   "@/components/layout/header/SelectLang",
                   "@/lib/helpLocale",
                 ]

exports :        [
                   "default AppHeader",
                 ]

useBy :          [
                   "@/app/layout.tsx",
                 ]

userStories :    [
                   "*en tant qu'utilisateur je veux accéder au menu utilisateur depuis le Header",
                   "*en tant qu'utilisateur je veux changer la langue depuis le Header",
                 ]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import { cookies } from "next/headers";

import { UserMenu } from "@/components/layout/header/UserMenu";
import SelectLang from "@/components/layout/header/SelectLang";

import {
  APP_LOCALE_COOKIE,
  DEFAULT_LOCALE,
  isAppLocale,
} from "@/lib/helpLocale";

/* ------------------------------------------------------------------ */
/* Component                                                          */
/* ------------------------------------------------------------------ */

export default async function AppHeader() {
  const cookieStore = await cookies();

  const savedLocale = cookieStore.get(APP_LOCALE_COOKIE)?.value;

  const initialLocale = isAppLocale(savedLocale) ? savedLocale : DEFAULT_LOCALE;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex min-h-14 w-full max-w-7xl items-center justify-end gap-3 px-4 sm:px-6 lg:px-8">
        <SelectLang initialLocale={initialLocale} />

        <div className="h-6 w-px bg-border" aria-hidden="true" />

        <UserMenu />
      </div>
    </header>
  );
}
