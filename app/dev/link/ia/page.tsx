// @/app/dev/ai/page.tsx
//
// Page de liens vers les IA utiles pour le développement.
"use client"
import React from "react";

type AILink = {
  name: string;
  url: string;
  description: string;
  category: "chat" | "code" | "image" | "audio" | "video" | "docs" | "design" | "data";
  free?: boolean;
  tags?: string[];
};

const AIS: AILink[] = [
  // ============================================================
  // CHAT / ASSISTANTS GÉNÉRAUX
  // ============================================================
  {
    name: "ChatGPT",
    url: "https://chat.openai.com",
    description: "Assistant conversationnel d'OpenAI (GPT-4o, o1).",
    category: "chat",
    free: true,
    tags: ["openai", "general"],
  },
  {
    name: "Claude",
    url: "https://claude.ai",
    description: "Assistant d'Anthropic, très bon en code et en rédaction longue.",
    category: "chat",
    free: true,
    tags: ["anthropic", "general", "code"],
  },
  {
    name: "Gemini",
    url: "https://gemini.google.com",
    description: "Assistant de Google (Gemini 2.5 Pro).",
    category: "chat",
    free: true,
    tags: ["google", "general"],
  },
  {
    name: "Perplexity",
    url: "https://www.perplexity.ai",
    description: "Moteur de recherche IA avec sources citées.",
    category: "chat",
    free: true,
    tags: ["search", "research"],
  },
  {
    name: "Mistral Le Chat",
    url: "https://chat.mistral.ai",
    description: "Assistant de Mistral AI (modèles européens).",
    category: "chat",
    free: true,
    tags: ["mistral", "europe"],
  },
  {
    name: "DeepSeek",
    url: "https://chat.deepseek.com",
    description: "Assistant DeepSeek (R1, V3), très performant en code et en maths.",
    category: "chat",
    free: true,
    tags: ["deepseek", "code"],
  },

  // ============================================================
  // CODE / DÉVELOPPEMENT
  // ============================================================
  {
    name: "GitHub Copilot",
    url: "https://github.com/features/copilot",
    description: "Autocomplétion IA dans VS Code, JetBrains, Neovim.",
    category: "code",
    tags: ["github", "ide", "autocomplete"],
  },
  {
    name: "Cursor",
    url: "https://www.cursor.com",
    description: "IDE fork de VS Code avec IA intégrée (édition, chat, agents).",
    category: "code",
    free: true,
    tags: ["ide", "editor", "agent"],
  },
  {
    name: "Windsurf",
    url: "https://codeium.com/windsurf",
    description: "IDE IA de Codeium (agents, Cascade).",
    category: "code",
    free: true,
    tags: ["ide", "agent"],
  },
  {
    name: "Claude Code",
    url: "https://www.anthropic.com/claude-code",
    description: "CLI d'Anthropic pour coder avec Claude dans le terminal.",
    category: "code",
    tags: ["cli", "anthropic", "agent"],
  },
  {
    name: "v0",
    url: "https://v0.dev",
    description: "Génération d'UI React/Tailwind par Vercel.",
    category: "code",
    free: true,
    tags: ["vercel", "ui", "react"],
  },
  {
    name: "Bolt.new",
    url: "https://bolt.new",
    description: "Génère et déploie des apps full-stack dans le navigateur.",
    category: "code",
    free: true,
    tags: ["fullstack", "deploy"],
  },
  {
    name: "Lovable",
    url: "https://lovable.dev",
    description: "Génération d'apps web complètes à partir de prompts.",
    category: "code",
    free: true,
    tags: ["fullstack", "nocode"],
  },
  {
    name: "Replit Agent",
    url: "https://replit.com",
    description: "Agent Replit pour créer des apps de bout en bout.",
    category: "code",
    free: true,
    tags: ["replit", "agent"],
  },
  {
    name: "Codeium",
    url: "https://codeium.com",
    description: "Autocomplétion IA gratuite pour IDE.",
    category: "code",
    free: true,
    tags: ["autocomplete", "free"],
  },
  {
    name: "Tabnine",
    url: "https://www.tabnine.com",
    description: "Autocomplétion IA (peut tourner en local).",
    category: "code",
    tags: ["autocomplete", "local"],
  },
  {
    name: "Aider",
    url: "https://aider.chat",
    description: "CLI open-source pour coder avec LLM sur un repo Git.",
    category: "code",
    free: true,
    tags: ["cli", "open-source", "git"],
  },
  {
    name: "Continue",
    url: "https://www.continue.dev",
    description: "Extension open-source VS Code / JetBrains pour LLM locaux ou cloud.",
    category: "code",
    free: true,
    tags: ["open-source", "ide"],
  },
  {
    name: "OpenHands",
    url: "https://www.all-hands.dev",
    description: "Agent de développement open-source (ex-OpenDevin).",
    category: "code",
    free: true,
    tags: ["agent", "open-source"],
  },
  {
    name: "Devin",
    url: "https://devin.ai",
    description: "Agent de développement autonome de Cognition.",
    category: "code",
    tags: ["agent", "autonomous"],
  },

  // ============================================================
  // IMAGE
  // ============================================================
  {
    name: "Midjourney",
    url: "https://www.midjourney.com",
    description: "Génération d'images artistiques de haute qualité.",
    category: "image",
    tags: ["image", "art"],
  },
  {
    name: "DALL·E",
    url: "https://openai.com/dall-e-3",
    description: "Génération d'images d'OpenAI.",
    category: "image",
    tags: ["openai", "image"],
  },
  {
    name: "Stable Diffusion",
    url: "https://stability.ai",
    description: "Modèles open-source de génération d'images (Stability AI).",
    category: "image",
    free: true,
    tags: ["open-source", "image"],
  },
  {
    name: "Flux",
    url: "https://blackforestlabs.ai",
    description: "Modèles de génération d'images de Black Forest Labs.",
    category: "image",
    free: true,
    tags: ["image", "open-source"],
  },
  {
    name: "Leonardo AI",
    url: "https://leonardo.ai",
    description: "Génération d'images pour jeux vidéo et design.",
    category: "image",
    free: true,
    tags: ["image", "game"],
  },
  {
    name: "Ideogram",
    url: "https://ideogram.ai",
    description: "Génération d'images avec texte lisible.",
    category: "image",
    free: true,
    tags: ["image", "text"],
  },
  {
    name: "Recraft",
    url: "https://www.recraft.ai",
    description: "Génération d'images vectorielles (SVG) et de design.",
    category: "image",
    free: true,
    tags: ["image", "vector", "svg"],
  },
  {
    name: "Remove.bg",
    url: "https://www.remove.bg",
    description: "Suppression de fond d'image par IA.",
    category: "image",
    free: true,
    tags: ["image", "background"],
  },

  // ============================================================
  // AUDIO / VOIX
  // ============================================================
  {
    name: "ElevenLabs",
    url: "https://elevenlabs.io",
    description: "Synthèse vocale et clonage de voix.",
    category: "audio",
    free: true,
    tags: ["tts", "voice", "cloning"],
  },
  {
    name: "Suno",
    url: "https://suno.com",
    description: "Génération de musique et de chansons.",
    category: "audio",
    free: true,
    tags: ["music", "audio"],
  },
  {
    name: "Udio",
    url: "https://www.udio.com",
    description: "Génération de musique par IA.",
    category: "audio",
    free: true,
    tags: ["music", "audio"],
  },
  {
    name: "Whisper",
    url: "https://openai.com/research/whisper",
    description: "Transcription audio open-source d'OpenAI.",
    category: "audio",
    free: true,
    tags: ["stt", "transcription", "open-source"],
  },
  {
    name: "AssemblyAI",
    url: "https://www.assemblyai.com",
    description: "API de transcription et d'analyse audio.",
    category: "audio",
    free: true,
    tags: ["stt", "api"],
  },

  // ============================================================
  // VIDÉO
  // ============================================================
  {
    name: "Sora",
    url: "https://openai.com/sora",
    description: "Génération de vidéos d'OpenAI.",
    category: "video",
    tags: ["openai", "video"],
  },
  {
    name: "Runway",
    url: "https://runwayml.com",
    description: "Génération et édition vidéo par IA.",
    category: "video",
    free: true,
    tags: ["video", "editing"],
  },
  {
    name: "Kling",
    url: "https://klingai.com",
    description: "Génération de vidéos réalistes.",
    category: "video",
    free: true,
    tags: ["video"],
  },
  {
    name: "Pika",
    url: "https://pika.art",
    description: "Génération de vidéos courtes par IA.",
    category: "video",
    free: true,
    tags: ["video", "short"],
  },
  {
    name: "Luma Dream Machine",
    url: "https://lumalabs.ai/dream-machine",
    description: "Génération de vidéos par Luma Labs.",
    category: "video",
    free: true,
    tags: ["video"],
  },
  {
    name: "HeyGen",
    url: "https://www.heygen.com",
    description: "Avatars vidéo et traduction de vidéos.",
    category: "video",
    free: true,
    tags: ["avatar", "video"],
  },

  // ============================================================
  // DOCS / RECHERCHE
  // ============================================================
  {
    name: "NotebookLM",
    url: "https://notebooklm.google.com",
    description: "Assistant de recherche et de synthèse de documents (Google).",
    category: "docs",
    free: true,
    tags: ["google", "research", "docs"],
  },
  {
    name: "Elicit",
    url: "https://elicit.com",
    description: "Assistant de recherche scientifique.",
    category: "docs",
    free: true,
    tags: ["research", "science"],
  },
  {
    name: "Consensus",
    url: "https://consensus.app",
    description: "Recherche dans les publications scientifiques.",
    category: "docs",
    free: true,
    tags: ["research", "science"],
  },
  {
    name: "ChatPDF",
    url: "https://www.chatpdf.com",
    description: "Discuter avec un PDF.",
    category: "docs",
    free: true,
    tags: ["pdf", "chat"],
  },

  // ============================================================
  // DESIGN / UI
  // ============================================================
  {
    name: "Figma AI",
    url: "https://www.figma.com",
    description: "Fonctionnalités IA intégrées à Figma.",
    category: "design",
    free: true,
    tags: ["figma", "ui", "design"],
  },
  {
    name: "Framer AI",
    url: "https://www.framer.com",
    description: "Génération de sites web à partir de prompts.",
    category: "design",
    free: true,
    tags: ["web", "design"],
  },
  {
    name: "Uizard",
    url: "https://uizard.io",
    description: "Génération de maquettes UI par IA.",
    category: "design",
    free: true,
    tags: ["ui", "mockup"],
  },
  {
    name: "Galileo AI",
    url: "https://www.usegalileo.ai",
    description: "Génération d'UI designs à partir de texte.",
    category: "design",
    free: true,
    tags: ["ui", "design"],
  },

  // ============================================================
  // DATA / ANALYSE
  // ============================================================
  {
    name: "Julius AI",
    url: "https://julius.ai",
    description: "Analyse de données avec IA (CSV, Excel, SQL).",
    category: "data",
    free: true,
    tags: ["data", "analysis"],
  },
  {
    name: "Rows",
    url: "https://rows.com",
    description: "Tableur avec fonctions IA intégrées.",
    category: "data",
    free: true,
    tags: ["spreadsheet", "data"],
  },
  {
    name: "Hex Magic",
    url: "https://hex.tech",
    description: "Notebook data avec IA (SQL, Python).",
    category: "data",
    free: true,
    tags: ["data", "sql", "notebook"],
  },
];

const CATEGORIES: { id: AILink["category"]; label: string; emoji: string }[] = [
  { id: "chat", label: "Chat / Assistants", emoji: "💬" },
  { id: "code", label: "Code / Développement", emoji: "💻" },
  { id: "image", label: "Image", emoji: "🎨" },
  { id: "audio", label: "Audio / Voix", emoji: "🎵" },
  { id: "video", label: "Vidéo", emoji: "🎬" },
  { id: "docs", label: "Docs / Recherche", emoji: "📚" },
  { id: "design", label: "Design / UI", emoji: "🎯" },
  { id: "data", label: "Data / Analyse", emoji: "📊" },
];

export default function AIPage() {
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState<AILink["category"] | "">("");
  const [freeOnly, setFreeOnly] = React.useState(false);

  const filtered = React.useMemo(() => {
    const q = query.toLowerCase().trim();
    return AIS.filter((ai) => {
      if (category && ai.category !== category) return false;
      if (freeOnly && !ai.free) return false;
      if (q) {
        const haystack = [ai.name, ai.description, ...(ai.tags ?? [])].join(" ").toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [query, category, freeOnly]);

  const grouped = React.useMemo(() => {
    const map = new Map<AILink["category"], AILink[]>();
    for (const ai of filtered) {
      if (!map.has(ai.category)) map.set(ai.category, []);
      map.get(ai.category)!.push(ai);
    }
    return map;
  }, [filtered]);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-6xl">
        <header className="mb-6">
          <h1 className="text-3xl font-bold">🤖 Liens vers les IA</h1>
          <p className="mt-1 text-sm text-gray-600">
            {AIS.length} outils IA utiles pour le développement, le design, la création de contenu.
          </p>
        </header>

        {/* Filtres */}
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <input
            type="text"
            placeholder="Rechercher (nom, description, tag…)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm sm:w-80"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as AILink["category"] | "")}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="">Toutes les catégories</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.emoji} {c.label}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 rounded-md border border-gray-300 px-3 py-2 text-sm">
            <input
              type="checkbox"
              checked={freeOnly}
              onChange={(e) => setFreeOnly(e.target.checked)}
            />
            Gratuit uniquement
          </label>
          {(query || category || freeOnly) && (
            <button
              onClick={() => {
                setQuery("");
                setCategory("");
                setFreeOnly(false);
              }}
              className="rounded-md bg-gray-200 px-3 py-2 text-sm hover:bg-gray-300"
            >
              Réinitialiser
            </button>
          )}
        </div>

        <div className="mb-4 text-sm text-gray-600">
          {filtered.length} outil{filtered.length > 1 ? "s" : ""} trouvé{filtered.length > 1 ? "s" : ""}
        </div>

        {/* Liste groupée */}
        {CATEGORIES.map((cat) => {
          const list = grouped.get(cat.id);
          if (!list || list.length === 0) return null;
          return (
            <section key={cat.id} className="mb-8">
              <h2 className="mb-3 text-xl font-bold">
                {cat.emoji} {cat.label}{" "}
                <span className="text-sm font-normal text-gray-500">({list.length})</span>
              </h2>
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((ai) => (
                  <li key={ai.name}>
                    <a
                      href={ai.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block h-full rounded-lg border bg-white p-4 transition hover:border-blue-400 hover:shadow-md"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold">{ai.name}</span>
                        {ai.free && (
                          <span className="rounded bg-green-100 px-2 py-0.5 text-xs text-green-800">
                            Free
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-sm text-gray-600">{ai.description}</p>
                      {ai.tags && ai.tags.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {ai.tags.map((t) => (
                            <span
                              key={t}
                              className="rounded bg-blue-50 px-2 py-0.5 text-xs text-blue-700"
                            >
                              #{t}
                            </span>
                          ))}
                        </div>
                      )}
                      <div className="mt-2 truncate text-xs text-blue-600">{ai.url}</div>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}

        {filtered.length === 0 && (
          <div className="rounded-lg border bg-white p-8 text-center text-gray-500">
            Aucun outil ne correspond à ta recherche.
          </div>
        )}
      </div>
    </div>
  );
}