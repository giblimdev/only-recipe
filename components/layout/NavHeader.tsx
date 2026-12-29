/*
path :           components/layout/Nav.tsx
tag :            ["layout", "navigation", "nav", "links", "multi-level",
                  "dropdown", "icons", "active-state"]
projectId :      <UltimateBaseApp>
type :           component
generic :        true

role :           Navigation horizontale desktop avec support multi-niveaux.
                 - Niveau 1 : items horizontaux (icône + label).
                 - Niveau 2 : si l'item a des enfants → DropdownMenu.
                 - Niveau 3+ : sous-menus imbriqués (DropdownMenuSub).
                 L'état actif est calculé via usePathname (exact ou startsWith).
                 Le composant reçoit `items` déjà filtrés par rôle.
*/
"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { NavIcon } from "@/components/layout/NavIcon";
import { isNavItemActive, type NavItem } from "@/data/nav";

type NavProps = {
  items: NavItem[];
  className?: string;
};

function hasActiveChild(pathname: string, item: NavItem): boolean {
  if (item.href && isNavItemActive(pathname, item)) return true;
  return item.children?.some((c) => hasActiveChild(pathname, c)) ?? false;
}

export function Nav({ items, className }: NavProps) {
  const pathname = usePathname();

  return (
    <ul className={className ?? "flex items-center gap-1"}>
      {items.map((item) => {
        const active = hasActiveChild(pathname, item);

        // Item avec enfants → DropdownMenu
        if (item.children && item.children.length > 0) {
          return (
            <li key={item.label}>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="sm"
                      className={[
                        "gap-1.5",
                        active
                          ? "bg-accent text-accent-foreground"
                          : "text-muted-foreground hover:bg-accent/50 hover:text-foreground",
                      ].join(" ")}
                    />
                  }
                >
                  <NavIcon name={item.icon} className="size-4" />
                  <span>{item.label}</span>
                  <ChevronDown className="size-3.5 opacity-60" aria-hidden="true" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-56">
                  <NavBranch items={item.children} pathname={pathname} />
                </DropdownMenuContent>
              </DropdownMenu>
            </li>
          );
        }

        // Item simple → Link
        return (
          <li key={item.label}>
            <Link
              href={item.href ?? "#"}
              target={item.external ? "_blank" : undefined}
              rel={item.external ? "noopener noreferrer" : undefined}
              aria-current={active ? "page" : undefined}
              className={[
                "inline-flex h-9 items-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors",
                active
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:bg-accent/50 hover:text-foreground",
              ].join(" ")}
            >
              <NavIcon name={item.icon} className="size-4" />
              <span>{item.label}</span>
              {item.badge && (
                <span className="ml-1 rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                  {item.badge}
                </span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/* ─────────────────────────────────────────────
   Branche récursive (niveau 2+)
   ───────────────────────────────────────────── */

function NavBranch({ items, pathname }: { items: NavItem[]; pathname: string }) {
  return (
    <>
      {items.map((item) => {
        const active = item.href ? isNavItemActive(pathname, item) : false;
        const hasChildren = item.children && item.children.length > 0;

        if (hasChildren) {
          return (
            <DropdownMenuSub key={item.label}>
              <DropdownMenuSubTrigger>
                <NavIcon name={item.icon} className="size-4" />
                <span>{item.label}</span>
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-56">
                <NavBranch items={item.children!} pathname={pathname} />
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          );
        }

        return (
          <DropdownMenuItem
            key={item.label}
            render={
              item.href ? (
                <Link href={item.href} target={item.external ? "_blank" : undefined} />
              ) : undefined
            }
            disabled={!item.href}
            className={active ? "bg-accent" : undefined}
          >
            <NavIcon name={item.icon} className="size-4" />
            <span className="flex-1">{item.label}</span>
            {item.badge && (
              <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                {item.badge}
              </span>
            )}
          </DropdownMenuItem>
        );
      })}
    </>
  );
}