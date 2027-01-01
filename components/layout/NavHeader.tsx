/*
path :           components/layout/NavHeader.tsx
tag :            ["layout", "navigation", "nav", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        true

role :           Barre de navigation provisoire (desktop + mobile).
                 Rend NAV_ITEMS en liens horizontaux sur desktop, et un
                 bouton menu (drawer) sur mobile. Marque le lien actif
                 via usePathname. Client Component justifié par
                 usePathname + l'état du drawer mobile.

flow :           usePathname → active → NAV_ITEMS map → Link desktop ;
                 bouton Menu → drawer mobile (Sheet-like) → mêmes liens.

ecosystem :      Layout = [
                   "@/components/layout/header/Header.tsx",
                   "@/components/layout/header/Logo.tsx",
                   "@/components/layout/header/SelectLang.tsx",
                   "@/components/layout/header/UserMenu.tsx",
                   "@/components/layout/nav.ts",
                   "@/components/layout/NavHeader.tsx",
                 ]

relatedFiles :   [
                   "@/components/layout/nav.ts",
                   "@/components/layout/header/Header.tsx",
                 ]

imports :        [
                   "react",
                   "next/link",
                   "next/navigation",
                   "lucide-react",
                   "@/components/layout/nav",
                   "@/components/ui/button",
                 ]

exports :        ["NavHeader"]

useBy :          ["@/components/layout/header/Header.tsx"]

userStories :    ["*en tant qu'utilisateur je veux naviguer entre les sections publiques sur desktop et mobile"]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✘false
*/

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

import { NAV_ITEMS } from "@/components/layout/nav";
import { Button } from "@/components/ui/button";

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function NavHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Fermer le drawer à chaque changement de route (callback événementiel
  // déclenché par la navigation, pas un setState synchrone dans un effect).
  function handleNavigate() {
    setMobileOpen(false);
  }

  useEffect(() => {
    if (!mobileOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  return (
    <nav
      aria-label="Navigation principale"
      className="flex min-w-0 flex-1 items-center justify-end gap-2 lg:justify-center"
    >
      {/* Desktop */}
      <ul className="hidden items-center gap-1 lg:flex">
        {NAV_ITEMS.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={[
                  "inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium transition",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                ].join(" ")}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>

      {/* Mobile trigger */}
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="lg:hidden"
        aria-label={mobileOpen ? "Fermer le menu" : "Ouvrir le menu"}
        aria-expanded={mobileOpen}
        aria-controls="mobile-nav-drawer"
        onClick={() => setMobileOpen((v) => !v)}
      >
        {mobileOpen ? (
          <X className="size-5" aria-hidden="true" />
        ) : (
          <Menu className="size-5" aria-hidden="true" />
        )}
      </Button>

      {/* Mobile drawer */}
      {mobileOpen ? (
        <div
          id="mobile-nav-drawer"
          className="fixed inset-x-0 top-14 z-50 border-b border-border bg-background shadow-lg lg:hidden"
        >
          <ul className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3">
            {NAV_ITEMS.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={handleNavigate}
                    aria-current={active ? "page" : undefined}
                    className={[
                      "flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition",
                      active
                        ? "bg-primary text-primary-foreground"
                        : "text-foreground hover:bg-accent",
                    ].join(" ")}
                  >
                    <span>{item.label}</span>
                    {item.description ? (
                      <span className="text-xs text-muted-foreground">
                        {item.description}
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </nav>
  );
}

export default NavHeader;