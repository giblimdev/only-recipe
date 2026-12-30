/*
path :           components/layout/header/SelectLang.tsx
tag :            [
                   "layout", "header", "language", "locale",
                   "selector", "client-component", "accessibility",
                   "responsive", "dropdown", "internationalization"
                 ]
projectId :      <UltimateBaseApp>
type :           component
generic :        true

role :           Sélecteur de langue global de l'application.
                 Affiche les langues disponibles dans un menu déroulant
                 personnalisé avec drapeaux illustratifs.

                 Fonctionnalités :
                 - langue actuellement sélectionnée dans le Header ;
                 - drapeau illustratif associé à chaque langue ;
                 - nom natif de chaque langue ;
                 - indicateur visuel de sélection ;
                 - navigation clavier ;
                 - fermeture par Escape et clic extérieur ;
                 - persistance du choix dans le cookie genesis-lang ;
                 - actualisation des Server Components via router.refresh().

                 Direction artistique :
                 - design SaaS premium ;
                 - identité MiaMiamListo ;
                 - orange corail #FF5A36 ;
                 - menu blanc avec ombre douce ;
                 - fond corail très clair pour la sélection active ;
                 - typographie compacte et hiérarchie discrète ;
                 - intégration dans le Header global.

                 Les drapeaux sont illustratifs et ne représentent
                 pas nécessairement une affiliation nationale.
                 Le composant ne gère pas les traductions.

flow :           initialLocale
                   → initialisation du state local
                   → ouverture du menu
                   → sélection de langue
                   → validation via isAppLocale
                   → mise à jour du state
                   → écriture du cookie genesis-lang
                   → fermeture du menu
                   → router.refresh()
                   → actualisation des Server Components.

ecosystem :      Internationalization = [
                   "@/lib/helpLocale.ts",
                   "@/components/layout/header/SelectLang.tsx",
                   "@/components/layout/AppHeader.tsx",
                   "@/app/layout.tsx"
                 ]

relatedFiles :   [
                   "@/lib/helpLocale.ts",
                   "@/components/layout/AppHeader.tsx"
                 ]

imports :        [
                   "react",
                   "next/navigation",
                   "lucide-react",
                   "@/lib/helpLocale"
                 ]

exports :        [
                   "SelectLang",
                   "SelectLangProps",
                   "default"
                 ]

useBy :          [
                   "@/components/layout/AppHeader.tsx"
                 ]

userStories :    [
                   "*en tant qu'utilisateur je veux changer la langue depuis le Header",
                   "*en tant qu'utilisateur je veux conserver ma préférence linguistique",
                   "*en tant qu'utilisateur je veux identifier visuellement la langue sélectionnée",
                   "*en tant qu'utilisateur je veux reconnaître les langues grâce à leurs drapeaux",
                   "*en tant qu'utilisateur je veux naviguer au clavier dans le sélecteur",
                   "*en tant qu'utilisateur je veux fermer le menu avec Escape",
                   "*en tant qu'utilisateur je veux visualiser l'actualisation après changement de langue"
                 ]

constraints :    [
                   "Conserver le cookie genesis-lang",
                   "Conserver APP_LANGUAGES et isAppLocale",
                   "Conserver router.refresh()",
                   "Ne pas gérer les traductions dans ce composant",
                   "Ne pas modifier AppHeader.tsx",
                   "Ne pas ajouter de dépendance externe",
                   "Ne pas inventer de langues absentes de APP_LANGUAGES",
                   "Les drapeaux restent des illustrations visuelles",
                   "Préserver l'accessibilité clavier et lecteur d'écran",
                   "Conserver la propriété className pour la composition"
                 ]

design :         [
                   "Déclencheur transparent intégré au Header",
                   "Drapeau visible à côté du nom de la langue",
                   "Menu déroulant blanc de 260px maximum",
                   "Ombre légère et bordure discrète",
                   "Coins arrondis cohérents avec MiaMiamListo",
                   "Sélection active sur fond #FFF0EC",
                   "Coche de sélection #FF5A36",
                   "Survol neutre et transition douce",
                   "Zone tactile confortable",
                   "Adaptation responsive",
                   "Indicateur de chargement discret"
                 ]

status :         wip
pathChecked :    ✔true
metaDataChecked : ✔true
scriptChecked :  ✘false
*/

/* ------------------------------------------------------------------ */
/* Client component                                                   */
/* ------------------------------------------------------------------ */

"use client";

/* ------------------------------------------------------------------ */
/* Imports                                                            */
/* ------------------------------------------------------------------ */

import { useEffect, useId, useRef, useState, useTransition } from "react";

import { useRouter } from "next/navigation";

import { Check, ChevronDown, Globe2 } from "lucide-react";

import {
  APP_LANGUAGES,
  APP_LOCALE_COOKIE,
  type AppLocale,
  isAppLocale,
} from "@/lib/helpLocale";

/* ------------------------------------------------------------------ */
/* Types                                                              */
/* ------------------------------------------------------------------ */

export interface SelectLangProps {
  readonly initialLocale: AppLocale;
  readonly className?: string;
}

/* ------------------------------------------------------------------ */
/* Language flags                                                    */
/* ------------------------------------------------------------------ */

/**
 * Drapeaux conventionnels utilisés lorsqu'aucune région
 * spécifique n'est précisée dans le code de langue.
 *
 * Exemple :
 *   fr    → 🇫🇷
 *   en    → 🇬🇧
 *   es    → 🇪🇸
 *
 * Ces correspondances sont illustratives.
 */
const DEFAULT_LANGUAGE_FLAGS: Record<string, string> = {
  fr: "🇫🇷",
  en: "🇬🇧",
  es: "🇪🇸",
  pt: "🇵🇹",
  de: "🇩🇪",
  it: "🇮🇹",
  nl: "🇳🇱",
  ja: "🇯🇵",
  zh: "🇨🇳",
  ko: "🇰🇷",
  ar: "🇸🇦",
  ru: "🇷🇺",
};

/**
 * Convertit un code pays ISO alpha-2 en emoji drapeau.
 *
 * Exemple :
 *   FR → 🇫🇷
 *   CO → 🇨🇴
 *   US → 🇺🇸
 */
function countryCodeToFlag(countryCode: string): string | null {
  if (!/^[A-Z]{2}$/.test(countryCode)) {
    return null;
  }

  return Array.from(countryCode)
    .map((character) =>
      String.fromCodePoint(0x1f1e6 + character.charCodeAt(0) - 65),
    )
    .join("");
}

/**
 * Détermine le drapeau illustratif d'une langue.
 *
 * Les codes régionaux sont prioritaires :
 *   fr-FR → 🇫🇷
 *   fr-CA → 🇨🇦
 *   en-US → 🇺🇸
 *   en-GB → 🇬🇧
 *   es-CO → 🇨🇴
 *
 * Si aucune région n'est présente, on utilise
 * une correspondance conventionnelle par langue.
 */
function getLanguageFlag(locale: string): string {
  const parts = locale.replace(/_/g, "-").split("-");

  const language = (parts[0] ?? "").toLowerCase();

  const region = parts.slice(1).find((part) => /^[A-Za-z]{2}$/.test(part));

  if (region) {
    const flag = countryCodeToFlag(region.toUpperCase());

    if (flag) {
      return flag;
    }
  }

  return DEFAULT_LANGUAGE_FLAGS[language] ?? "🌐";
}

/* ------------------------------------------------------------------ */
/* Component                                                          */
/* ------------------------------------------------------------------ */

export function SelectLang({ initialLocale, className }: SelectLangProps) {
  const router = useRouter();

  const componentId = useId();

  const menuId = `${componentId}-language-menu`;

  /* ------------------------------ */
  /* References                     */
  /* ------------------------------ */

  const containerRef = useRef<HTMLDivElement>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);

  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  /* ------------------------------ */
  /* State                          */
  /* ------------------------------ */

  const [locale, setLocale] = useState<AppLocale>(initialLocale);

  const [isOpen, setIsOpen] = useState(false);

  const [isPending, startTransition] = useTransition();

  /* ------------------------------ */
  /* Selected language              */
  /* ------------------------------ */

  const selectedLanguage = APP_LANGUAGES.find(
    (language) => language.value === locale,
  );

  const selectedName = selectedLanguage?.nativeName ?? locale;

  const selectedFlag = getLanguageFlag(locale);

  /* ---------------------------------------------------------------- */
  /* Synchronize server locale                                        */
  /* ---------------------------------------------------------------- */

  useEffect(() => {
    setLocale(initialLocale);
  }, [initialLocale]);

  /* ---------------------------------------------------------------- */
  /* Menu focus                                                       */
  /* ---------------------------------------------------------------- */

  useEffect(() => {
    if (isOpen) {
      optionRefs.current[0]?.focus();
    }
  }, [isOpen]);

  /* ---------------------------------------------------------------- */
  /* Outside click and Escape                                         */
  /* ---------------------------------------------------------------- */

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handlePointerDown(event: PointerEvent): void {
      const target = event.target;

      if (target instanceof Node && !containerRef.current?.contains(target)) {
        setIsOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  /* ---------------------------------------------------------------- */
  /* Language change                                                  */
  /* ---------------------------------------------------------------- */

  function handleLanguageChange(value: string): void {
    if (!isAppLocale(value) || value === locale || isPending) {
      setIsOpen(false);
      return;
    }

    setLocale(value);
    setIsOpen(false);

    document.cookie = [
      `${APP_LOCALE_COOKIE}=${value}`,
      "Path=/",
      "Max-Age=31536000",
      "SameSite=Lax",
    ].join("; ");

    triggerRef.current?.focus();

    startTransition(() => {
      router.refresh();
    });
  }

  /* ---------------------------------------------------------------- */
  /* Keyboard navigation                                              */
  /* ---------------------------------------------------------------- */

  function handleOptionKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ): void {
    const count = APP_LANGUAGES.length;

    if (count === 0) {
      return;
    }

    switch (event.key) {
      case "ArrowDown": {
        event.preventDefault();

        const nextIndex = (index + 1) % count;

        optionRefs.current[nextIndex]?.focus();
        break;
      }

      case "ArrowUp": {
        event.preventDefault();

        const previousIndex = (index - 1 + count) % count;

        optionRefs.current[previousIndex]?.focus();
        break;
      }

      case "Home": {
        event.preventDefault();
        optionRefs.current[0]?.focus();
        break;
      }

      case "End": {
        event.preventDefault();
        optionRefs.current[count - 1]?.focus();
        break;
      }

      case "Tab": {
        setIsOpen(false);
        break;
      }

      default:
        break;
    }
  }

  /* ---------------------------------------------------------------- */
  /* Trigger keyboard interaction                                     */
  /* ---------------------------------------------------------------- */

  function handleTriggerKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>,
  ): void {
    if (
      event.key === "ArrowDown" ||
      event.key === "ArrowUp" ||
      event.key === "Enter" ||
      event.key === " "
    ) {
      event.preventDefault();

      if (!isOpen) {
        setIsOpen(true);
      }
    }
  }

  /* ---------------------------------------------------------------- */
  /* Rendering                                                        */
  /* ---------------------------------------------------------------- */

  return (
    <div
      ref={containerRef}
      className={["relative inline-flex shrink-0", className ?? ""].join(" ")}
    >
      {/* ============================================================ */}
      {/* HEADER TRIGGER                                               */}
      {/* ============================================================ */}

      <button
        ref={triggerRef}
        type="button"
        aria-label={`Langue de l'application : ${selectedName}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={menuId}
        aria-busy={isPending}
        disabled={isPending}
        onClick={() => setIsOpen((current) => !current)}
        onKeyDown={handleTriggerKeyDown}
        className="
          group inline-flex h-10
          items-center justify-center gap-2
          rounded-xl px-2.5
          text-sm font-medium
          text-[#454B56]
          transition-colors duration-150

          hover:bg-[#F6F7F9]
          hover:text-[#20242D]

          focus-visible:outline-none
          focus-visible:ring-2
          focus-visible:ring-[#FF5A36]
          focus-visible:ring-offset-2

          disabled:cursor-wait
          disabled:opacity-70

          sm:px-3
        "
      >
        {/* Selected flag */}

        <span
          aria-hidden="true"
          className="
            flex size-6 shrink-0
            items-center justify-center
            overflow-hidden rounded-full
            text-[19px] leading-none
          "
        >
          {selectedFlag}
        </span>

        {/* Selected language name */}

        <span className="hidden sm:inline">{selectedName}</span>

        {/* Loading / chevron */}

        {isPending ? (
          <span
            aria-hidden="true"
            className="
              size-3.5 animate-spin
              rounded-full
              border-2 border-[#FF5A36]/20
              border-t-[#FF5A36]
            "
          />
        ) : (
          <ChevronDown
            aria-hidden="true"
            size={15}
            strokeWidth={2}
            className={[
              "shrink-0 text-[#9299A5]",
              "transition-transform duration-200",
              isOpen ? "rotate-180" : "",
            ].join(" ")}
          />
        )}
      </button>

      {/* ============================================================ */}
      {/* LANGUAGE DROPDOWN                                            */}
      {/* ============================================================ */}

      {isOpen && (
        <div
          id={menuId}
          role="menu"
          aria-label="Choisir la langue de l'application"
          className="
            absolute right-0 top-full z-50
            mt-2 w-[min(260px,calc(100vw-24px))]
            origin-top-right
            overflow-hidden
            rounded-2xl
            border border-[#EAECF0]
            bg-white
            p-2
            shadow-[0_12px_40px_rgba(32,36,45,0.14)]
            animate-in fade-in-0 zoom-in-95
            duration-150
          "
        >
          {/* Dropdown heading */}

          <div className="flex items-center gap-3 px-3 py-3">
            <span
              aria-hidden="true"
              className="
                flex size-9 shrink-0
                items-center justify-center
                rounded-xl bg-[#FFF0EC]
                text-[#FF5A36]
              "
            >
              <Globe2 size={18} strokeWidth={1.9} />
            </span>

            <div className="min-w-0">
              <p className="text-sm font-bold text-[#20242D]">Langue</p>

              <p className="mt-0.5 text-[11px] text-[#9299A5]">
                Choisissez votre langue
              </p>
            </div>
          </div>

          {/* Separator */}

          <div aria-hidden="true" className="mx-2 border-t border-[#EEF0F3]" />

          {/* Language options */}

          <div className="mt-2 space-y-1">
            {APP_LANGUAGES.map((language, index) => {
              const isSelected = language.value === locale;

              const flag = getLanguageFlag(language.value);

              return (
                <button
                  key={language.value}
                  ref={(element) => {
                    optionRefs.current[index] = element;
                  }}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isSelected}
                  disabled={isPending}
                  onClick={() => handleLanguageChange(language.value)}
                  onKeyDown={(event) => handleOptionKeyDown(event, index)}
                  className={[
                    "flex min-h-11 w-full",
                    "items-center justify-between",
                    "gap-3 rounded-xl px-3 py-2",
                    "text-left transition-colors duration-150",

                    isSelected
                      ? "bg-[#FFF0EC] text-[#E94F2D]"
                      : "text-[#454B56] hover:bg-[#F6F7F9]",

                    "focus-visible:outline-none",
                    "focus-visible:ring-2",
                    "focus-visible:ring-inset",
                    "focus-visible:ring-[#FF5A36]",

                    "disabled:cursor-wait",
                    "disabled:opacity-60",
                  ].join(" ")}
                >
                  {/* Flag + native name */}

                  <span className="flex min-w-0 items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="
                        flex size-8 shrink-0
                        items-center justify-center
                        rounded-lg bg-white
                        text-xl leading-none
                        shadow-sm ring-1 ring-[#EAECF0]
                      "
                    >
                      {flag}
                    </span>

                    <span
                      className={[
                        "truncate text-sm",
                        isSelected ? "font-bold" : "font-medium",
                      ].join(" ")}
                    >
                      {language.nativeName}
                    </span>
                  </span>

                  {/* Selected indicator */}

                  {isSelected && (
                    <Check
                      aria-hidden="true"
                      size={17}
                      strokeWidth={2.5}
                      className="shrink-0 text-[#FF5A36]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Dropdown footer */}

          <div className="mt-2 border-t border-[#EEF0F3] px-3 py-2">
            <p className="text-[10px] leading-4 text-[#A0A6AF]">
              La préférence linguistique sera conservée pour vos prochaines
              visites.
            </p>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* SCREEN READER FEEDBACK                                       */}
      {/* ============================================================ */}

      <span className="sr-only" role="status" aria-live="polite">
        {isPending ? "Actualisation de la langue en cours" : ""}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Default export                                                     */
/* ------------------------------------------------------------------ */

export default SelectLang;
