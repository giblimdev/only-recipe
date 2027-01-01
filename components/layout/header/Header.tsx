/*
path :           components/layout/header/Header.tsx
tag :            ["layout", "header", "navigation", "logo", "user-menu",
                  "language", "server-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Header principal de l'application.
                 Compose le Logo (lien accueil), la navigation publique
                 provisoire (NavHeader), le sélecteur linguistique et le
                 menu utilisateur. Lit la préférence linguistique depuis
                 le cookie côté serveur.
                 [FIX] Intègre NavHeader entre Logo et SelectLang/UserMenu.

flow :           Header() → cookies() → lecture genesis-lang →
                 validation de la langue → rendu Logo + NavHeader +
                 SelectLang + UserMenu.

ecosystem :      Layout = [
                   "@/components/layout/header/Header.tsx",
                   "@/components/layout/header/Logo.tsx",
                   "@/components/layout/header/SelectLang.tsx",
                   "@/components/layout/header/UserMenu.tsx",
                   "@/components/layout/nav.ts",
                   "@/components/layout/NavHeader.tsx",
                 ]

relatedFiles :   [
                   "@/lib/helpLocale.ts",
                   "@/components/layout/header/Logo.tsx",
                   "@/components/layout/header/SelectLang.tsx",
                   "@/components/layout/header/UserMenu.tsx",
                   "@/components/layout/NavHeader.tsx",
                 ]

imports :        [
                   "next/headers",
                   "@/components/layout/header/Logo",
                   "@/components/layout/header/SelectLang",
                   "@/components/layout/header/UserMenu",
                   "@/components/layout/NavHeader",
                   "@/lib/helpLocale",
                 ]

exports :        ["default Header"]

useBy :          ["@/app/layout.tsx"]

userStories :    [
                   "*en tant qu'utilisateur je veux accéder au menu utilisateur depuis le Header",
                   "*en tant qu'utilisateur je veux changer la langue depuis le Header",
                   "*en tant qu'utilisateur je veux revenir à l'accueil via le logo",
                   "*en tant qu'utilisateur je veux naviguer entre les sections publiques",
                 ]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✘false
*/

import { cookies } from "next/headers";

import Logo from "@/components/layout/header/Logo";
import SelectLang from "@/components/layout/header/SelectLang";
import { UserMenu } from "@/components/layout/header/UserMenu";
import { NavHeader } from "@/components/layout/NavHeader";

import {
  APP_LOCALE_COOKIE,
  DEFAULT_LOCALE,
  isAppLocale,
} from "@/lib/helpLocale";

/* ------------------------------------------------------------------ */
/* Component                                                          */
/* ------------------------------------------------------------------ */

export default async function Header() {
  const cookieStore = await cookies();

  const savedLocale = cookieStore.get(APP_LOCALE_COOKIE)?.value;

  const initialLocale = isAppLocale(savedLocale) ? savedLocale : DEFAULT_LOCALE;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex min-h-14 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Logo />

        <NavHeader />

        <div className="flex shrink-0 items-center gap-3">
          <SelectLang initialLocale={initialLocale} />

          <div className="h-6 w-px bg-border" aria-hidden="true" />

          <UserMenu />
        </div>
      </div>
    </header>
  );
}