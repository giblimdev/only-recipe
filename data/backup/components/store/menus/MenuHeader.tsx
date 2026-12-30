/*
path :           components/store/menus/MenuHeader.tsx
tag :            ["store", "menu", "header", "client-component"]
projectId :      <MiamMiamListo>
type :           component
generic :        false

role :           Header de l'éditeur de menu. Affiche nom, enseigne,
                 description et action Archiver. Client Component
                 justifié par onClick Server Action + toast.

flow :           handleArchive → archiveMenu → toast → router.push.

ecosystem :      Menu = [ ... identique à MenuTable.tsx ... ]

relatedFiles :   [
                   "@/app/store/[workspaceSlug]/menus/[menuSlug]/page.tsx",
                   "@/app/store/actions/menu-actions.ts",
                 ]

imports :        ["next/navigation", "sonner", "@/app/store/actions/menu-actions"]

exports :        ["MenuHeader"]

useBy :          ["@/app/store/[workspaceSlug]/menus/[menuSlug]/page.tsx"]

userStories :    ["*en tant que professionnel je veux archiver un menu"]

status :         planned
pathChecked :    ✘false
metaDataChecked : ✘false
scriptChecked :  ✘false
*/

"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { archiveMenu } from "@/app/store/actions/menu-actions";

type MenuDetailLite = {
  readonly id: string;
  readonly name: string;
  readonly MenuSlug: string;
  readonly description: string | null;
  readonly brand: { readonly id: string; readonly name: string; readonly slug: string };
};

export type MenuHeaderProps = {
  readonly menu: MenuDetailLite;
  readonly workspaceSlug: string;
};

export function MenuHeader({ menu, workspaceSlug }: MenuHeaderProps) {
  const router = useRouter();

  async function handleArchive() {
    const result = await archiveMenu({ menuId: menu.id });
    if (result.ok) {
      toast.success("Menu archivé");
      router.push(`/store/${workspaceSlug}/menus`);
    } else {
      toast.error(result.error);
    }
  }

  return (
    <header className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="truncate text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {menu.name}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{menu.brand.name}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleArchive}
            className="inline-flex h-9 items-center rounded-lg border border-destructive/40 bg-card px-3 text-sm font-medium text-destructive transition hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Archiver
          </button>
        </div>
      </div>

      {menu.description ? (
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
          {menu.description}
        </p>
      ) : null}
    </header>
  );
}

export default MenuHeader;