/*
path :           components/store/workspaces/WorkspaceLayoutFallback.tsx
tag :            ["store", "workspace", "fallback", "skeleton", "suspense"]
projectId:       <MiamMiamListo>
type:            component
generic:         false

role:            Fallback statique affiché pendant le chargement du layout
                 Workspace (sous Suspense). Ne contient aucune donnée dynamique
                 et ne transmet pas children.

flow:            WorkspaceLayoutFallback → rendu squelette sidebar + header +
                 contenu (animate-pulse).

ecosystem:       Workspace = [
                   "@/app/store/[workspaceSlug]/layout.tsx",
                   "@/app/store/[workspaceSlug]/page.tsx",
                   "@/components/store/workspaces/StoreWorkspaceShell.tsx",
                   "@/components/store/workspaces/WorkspaceLayoutFallback.tsx",
                   "@/components/store/workspaces/WorkspaceNavigation.tsx",
                   "@/components/store/workspaces/WorkspaceSidebar.tsx",
                   "@/components/store/workspaces/workspace-status.ts",
                   "@/lib/server/store/workspaces/queries.ts",
                   "@/lib/server/store/workspaces/runtime.ts",
                 ]
relatedFiles:    ["@/app/store/[workspaceSlug]/layout.tsx"]
imports:         []
exports:         ["WorkspaceLayoutFallback"]

useBy:           ["@/app/store/[workspaceSlug]/layout.tsx"]

userStories:     ["*en tant que professionnel je veux un chargement visuel cohérent"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

export function WorkspaceLayoutFallback() {
  return (
    <div className="min-h-screen bg-[#F6F7F9] text-[#20242D]">
      <div className="mx-auto w-full max-w-[1800px] px-3 py-4 sm:px-5 lg:px-7">
        <div className="grid min-w-0 gap-4 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-6">
          <aside
            aria-hidden="true"
            className="hidden overflow-hidden rounded-2xl bg-[#20242D] lg:block lg:h-[calc(100dvh-6rem)]"
          >
            <div className="flex h-[76px] items-center gap-3 border-b border-white/10 px-5">
              <div className="size-10 animate-pulse rounded-xl bg-[#FF5A36]/60" />
              <div className="space-y-2">
                <div className="h-4 w-32 animate-pulse rounded bg-white/15" />
                <div className="h-2 w-24 animate-pulse rounded bg-white/10" />
              </div>
            </div>
            <div className="space-y-7 p-5">
              {Array.from({ length: 4 }).map((_, groupIndex) => (
                <div key={groupIndex} className="space-y-3">
                  <div className="h-2 w-20 animate-pulse rounded bg-white/15" />
                  {Array.from({ length: groupIndex === 0 ? 1 : 3 }).map(
                    (_, itemIndex) => (
                      <div
                        key={itemIndex}
                        className="h-10 animate-pulse rounded-xl bg-white/[0.07]"
                      />
                    ),
                  )}
                </div>
              ))}
            </div>
          </aside>

          <div className="min-w-0 space-y-4">
            <div className="flex min-h-[72px] items-center justify-between rounded-2xl border border-[#EAECF0] bg-white px-5 shadow-sm">
              <div className="space-y-2">
                <div className="h-3 w-36 animate-pulse rounded bg-[#E9EBEF]" />
                <div className="h-4 w-48 animate-pulse rounded bg-[#E9EBEF]" />
              </div>
              <div className="h-8 w-20 animate-pulse rounded-full bg-[#E9EBEF]" />
            </div>
            <div className="space-y-5 rounded-2xl border border-[#EAECF0] bg-white p-6 shadow-sm">
              <div className="h-8 w-64 max-w-full animate-pulse rounded-lg bg-[#E9EBEF]" />
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: 8 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-28 animate-pulse rounded-2xl bg-[#F0F1F4]"
                  />
                ))}
              </div>
              <div className="h-32 animate-pulse rounded-2xl bg-[#F0F1F4]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}