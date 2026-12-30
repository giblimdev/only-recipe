/*
path :           app/store/layout.tsx
tag :            ["store", "layout", "passthrough", "merchant", "design"]
projectId :      <MiamMiamListo>
type :           layout
generic :        false

role :           Layout racine de l'espace commerçant (/store).

                 Le root layout (app/layout.tsx) fournit déjà le
                 Header global de l'application (logo + UserMenu).

                 Ce layout définit uniquement l'identité visuelle
                 générale de l'espace commerçant :
                 - arrière-plan gris très clair ;
                 - couleur de texte anthracite ;
                 - continuité visuelle entre sélection et gestion.

                 Il ne fournit aucune navigation métier.

                 /store :
                   Page de sélection des Workspaces.

                 /store/[workspaceSlug] :
                   Layout spécifique au Workspace, responsable
                   du shell, de la sidebar et de la navigation
                   des modules de gestion.

flow :           app/layout.tsx
                   → StoreLayout
                     → app/store/page.tsx
                     → app/store/[workspaceSlug]/layout.tsx

ecosystem :      Store = [
                   "@/app/layout.tsx",
                   "@/app/store/page.tsx",
                   "@/app/store/[workspaceSlug]/layout.tsx",
                 ]

relatedFiles :   [
                   "@/app/layout.tsx",
                   "@/app/store/page.tsx",
                   "@/app/store/[workspaceSlug]/layout.tsx",
                 ]

imports :        ["react"]

exports :        ["default"]

useBy :          [
                   "app/store/page.tsx",
                   "app/store/[workspaceSlug]/layout.tsx",
                 ]

userStories :    [
                   "*en tant que professionnel je veux retrouver une identité visuelle cohérente dans mon espace commerçant",
                   "*en tant que professionnel je veux accéder à mes espaces sans navigation dupliquée"
                 ]

constraints :    [
                   "Ne pas dupliquer le Header global",
                   "Ne pas intégrer de sidebar dans ce layout",
                   "Ne pas confondre Workspace, Brand et Site",
                   "Laisser le layout [workspaceSlug] gérer la navigation métier"
                 ]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✔true
*/

import type { ReactNode } from "react";

type StoreLayoutProps = {
  children: ReactNode;
};

export default function StoreLayout({ children }: StoreLayoutProps) {
  return (
    <div className="min-h-screen bg-[#F6F7F9] text-[#20242D]">{children}</div>
  );
}
