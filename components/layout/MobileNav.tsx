/*
path :           components/layout/MobileNav.tsx
tag :            ["layout", "navigation", "mobile", "burger", "sheet", "accordion"]
projectId :      <UltimateBaseApp>
type :           component
generic :        true

role :           Menu burger mobile. Ouvre un Sheet avec une navigation
                 multi-niveaux en accordéon (collapse). Chaque niveau peut
                 se déplier/replier. Ferme le sheet au clic sur un lien final.
*/
"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { NavIcon } from "@/components/layout/NavIcon";
import type { NavItem } from "@/data/nav";

type MobileNavProps = {
  items: NavItem[];
};

function isActive(pathname: string, item: NavItem): boolean {
  if (!item.href) return false;
  if (item.exact || item.href === "/") return pathname === item.href;
  return pathname.startsWith(item.href);
}

export function MobileNav({ items }: MobileNavProps) {
  const [open, setOpen] = React.useState(false);
  const pathname = usePathname();

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="sm:hidden"
            aria-label="Ouvrir le menu"
          >
            <Menu className="size-5" aria-hidden="true" />
          </Button>
        }
      />
      <SheetContent side="right" className="w-80 overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Navigation</SheetTitle>
        </SheetHeader>
        <nav className="mt-4 flex flex-col gap-0.5">
          {items.map((item) => (
            <MobileBranch
              key={item.label}
              item={item}
              pathname={pathname}
              onNavigate={() => setOpen(false)}
            />
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}

function MobileBranch({
  item,
  pathname,
  onNavigate,
  depth = 0,
}: {
  item: NavItem;
  pathname: string;
  onNavigate: () => void;
  depth?: number;
}) {
  const [expanded, setExpanded] = React.useState(false);
  const active = isActive(pathname, item);
  const hasChildren = item.children && item.children.length > 0;

  if (hasChildren) {
    return (
      <div>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className={[
            "flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
            active
              ? "bg-accent text-accent-foreground"
              : "text-muted-foreground hover:bg-accent/50 hover:text-foreground",
          ].join(" ")}
          style={{ paddingLeft: `${12 + depth * 12}px` }}
        >
          <NavIcon name={item.icon} className="size-4" />
          <span className="flex-1 text-left">{item.label}</span>
          <ChevronDown
            className={[
              "size-4 transition-transform",
              expanded ? "rotate-180" : "",
            ].join(" ")}
            aria-hidden="true"
          />
        </button>
        {expanded && (
          <div className="mt-0.5 flex flex-col gap-0.5">
            {item.children!.map((child) => (
              <MobileBranch
                key={child.label}
                item={child}
                pathname={pathname}
                onNavigate={onNavigate}
                depth={depth + 1}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <Link
      href={item.href ?? "#"}
      target={item.external ? "_blank" : undefined}
      rel={item.external ? "noopener noreferrer" : undefined}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={[
        "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
        active
          ? "bg-accent text-accent-foreground"
          : "text-muted-foreground hover:bg-accent/50 hover:text-foreground",
      ].join(" ")}
      style={{ paddingLeft: `${12 + depth * 12}px` }}
    >
      <NavIcon name={item.icon} className="size-4" />
      <span className="flex-1">{item.label}</span>
      {item.badge && (
        <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
          {item.badge}
        </span>
      )}
    </Link>
  );
}