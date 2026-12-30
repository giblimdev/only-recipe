/*
path :           app/api/auth/[...all]/route.ts
tag :            ["auth", "better-auth", "route", "api", "nextjs"]
projectId :      <MiamMiamListo>
type :           route
generic :        false

role :           Handler HTTP central de Better Auth pour toutes les
                 routes /api/auth/*. Transmet l'instance Better Auth
                 complète à l'adaptateur Next.js App Router.

flow :           GET / POST
                   → toNextJsHandler(auth)
                   → traitement Better Auth
                   → réponse HTTP et gestion des cookies.

ecosystem :      Auth = [
                   "@/app/api/auth/[...all]/route.ts",
                   "@/lib/auth/auth-client.ts",
                   "@/lib/auth/auth.ts",
                   "@/lib/auth/session.ts",
                   "@/lib/prisma.ts"
                 ]

relatedFiles :   ["@/lib/auth/auth.ts",
                  "@/lib/auth/session.ts"]

imports :        ["@/lib/auth/auth",
                  "better-auth/next-js"]

exports :        ["GET", "POST"]

useBy :          ["Client Better Auth",
                  "Navigateur",
                  "Better Auth API"]

constraints :    [
                   "Utiliser toNextJsHandler avec l'instance auth complète",
                   "Ne pas transmettre auth.handler à toNextJsHandler",
                   "Ne pas ajouter de logique métier dans cette route"
                 ]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✘false
*/

import { auth } from "@/lib/auth/auth";
import { toNextJsHandler } from "better-auth/next-js";

export const { GET, POST } = toNextJsHandler(auth);
