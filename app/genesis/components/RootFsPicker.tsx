// @/app/genesis/components/RootFsPicker.tsx
"use client";

import * as React from "react";
import {
  AlertCircle,
  CheckCircle2,
  FolderOpen,
  RotateCcw,
} from "lucide-react";
import {
  resolveRootAction,
  type ResolveRootResult,
} from "@/app/genesis/actions/resolveRoot";
import { FsBrowserModal } from "@/app/genesis/components/FsBrowserModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export type RootFsPickerProps = {
  value: string;
  onChange: (value: string) => void;
  label?: string;
};

export function RootFsPicker({
  value,
  onChange,
  label = "Dossier racine",
}: RootFsPickerProps) {
  const [resolved, setResolved] = React.useState<ResolveRootResult | null>(
    null,
  );
  const [loading, setLoading] = React.useState(false);
  const [browserOpen, setBrowserOpen] = React.useState(false);

  // Identifie la requête en cours pour ignorer les réponses obsolètes.
  const requestIdRef = React.useRef(0);

  // On évite de setState() de façon synchrone dans le corps de l'effet :
  // le setLoading(true) est fait dans le callback async qui appelle l'action,
  // pas avant. Le seul setState synchrone est le reset de `resolved` en cas
  // de changement de `value` — mais on le fait via un état dérivé.
  React.useEffect(() => {
    const requestId = ++requestIdRef.current;

    // On n'écrit pas dans le state ici : on lance juste l'action async.
    // setLoading(true) sera fait dans le microtask du then/catch (après await).
    Promise.resolve()
      .then(() => {
        if (requestId !== requestIdRef.current) return;
        setLoading(true);
      })
      .then(() => resolveRootAction(value || undefined))
      .then((res) => {
        if (requestId !== requestIdRef.current) return;
        setResolved(res);
        setLoading(false);
      })
      .catch((e: unknown) => {
        if (requestId !== requestIdRef.current) return;
        setResolved({
          ok: false,
          error: e instanceof Error ? e.message : "Erreur inconnue",
        });
        setLoading(false);
      });

    return () => {
      // Invalide la requête en cours si `value` change ou si on démonte.
      requestIdRef.current++;
    };
  }, [value]);

  // Narrowing : on sépare les cas ok / erreur pour accéder à "exists" sans TS2339.
  const okResult = resolved && resolved.ok ? resolved : null;
  const errorResult = resolved && !resolved.ok ? resolved : null;

  const isValid =
    okResult !== null && okResult.exists && okResult.isDirectory;
  const isInvalid = okResult !== null && !isValid;
  const hasError = errorResult !== null;

  function handleSelectFromBrowser(absolutePath: string) {
    setBrowserOpen(false);
    onChange(absolutePath);
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-1">
        <label htmlFor="root-fs" className="text-sm font-medium">
          {label}
        </label>
        <p className="text-xs text-muted-foreground">
          Clique sur « Parcourir » pour choisir un dossier, ou saisis un
          chemin manuellement (absolu ou relatif à la racine du projet).
        </p>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          id="root-fs"
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="(défaut : racine du projet)"
          className="min-w-0 flex-1 font-mono text-xs"
        />
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setBrowserOpen(true)}
          >
            <FolderOpen className="size-4" aria-hidden="true" />
            Parcourir
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => onChange("")}
            disabled={!value}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Racine projet
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {loading && (
          <Badge variant="outline" className="text-xs">
            Vérification…
          </Badge>
        )}

        {!loading && okResult && (
          <>
            <Badge
              variant="outline"
              className="gap-1 font-mono text-[11px] font-normal"
            >
              Racine effective : {okResult.effectiveRoot}
            </Badge>
            {isValid ? (
              <Badge
                variant="outline"
                className="gap-1 border-emerald-500/30 text-emerald-700 dark:text-emerald-400"
              >
                <CheckCircle2 className="size-3" aria-hidden="true" />
                Valide
              </Badge>
            ) : (
              <Badge
                variant="outline"
                className="gap-1 border-destructive/30 text-destructive"
              >
                <AlertCircle className="size-3" aria-hidden="true" />
                {okResult.isDirectory ? "Invalide" : "Pas un dossier"}
              </Badge>
            )}
          </>
        )}

        {!loading && hasError && errorResult && (
          <>
            <Badge
              variant="outline"
              className="gap-1 border-destructive/30 text-destructive"
            >
              <AlertCircle className="size-3" aria-hidden="true" />
              Introuvable
            </Badge>
            <span className="text-xs text-destructive">
              {errorResult.error}
            </span>
          </>
        )}
      </div>

      <FsBrowserModal
        open={browserOpen}
        initialPath={value || undefined}
        onSelect={handleSelectFromBrowser}
        onClose={() => setBrowserOpen(false)}
      />
    </div>
  );
}