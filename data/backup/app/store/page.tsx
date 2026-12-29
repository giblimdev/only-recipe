/*
path : app/store/page.tsx
Entrée espace pro
si aucun workspace : message "Vous n'avez pas encore de workspace. Créez-en un pour commencer à collaborer avec votre équipe."
si workspace(s) : liste des workspaces auxquels l'utilisateur a accès. cartes avec logo (image "WorkspaceSlug.png ou image par default"), nom, rôle et statut, plus un bouton Créer un workspace. 
Signaler aussi les invitations en attente reçues sur cet email. 
Accès : User connecté. et mise a jour du role.
Composants : workspace-list.tsx, 
workspace-card.tsx.

*/
import React from 'react'

function page() {
  return (
    <div>page</div>
  )
}

export default page