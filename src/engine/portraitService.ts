import type { PortraitAsset } from "./types";
import { resolvePublicNpcCard } from "./loreArchivist";

const DB_NAME = "runebound_portrait_cache_v1";
const STORE_NAME = "portraits";

function openPortraitDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === "undefined") return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: "npcId" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function getCachedPortraitFromIdb(npcId: string): Promise<PortraitAsset | null> {
  const db = await openPortraitDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(npcId);
      req.onsuccess = () => resolve((req.result as PortraitAsset) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function savePortraitToIdb(asset: PortraitAsset): Promise<void> {
  const db = await openPortraitDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(asset);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

interface PortraitPalette {
  hair: string;
  coat: string;
  accent: string;
  skin: string;
  eyes: string;
  bg1: string;
  bg2: string;
}

const NPC_PALETTES: Record<string, PortraitPalette> = {
  npc_bram: {
    hair: "#8c6239",
    coat: "#263147",
    accent: "#d9a74a",
    skin: "#e8c2a0",
    eyes: "#4a7c59",
    bg1: "#182032",
    bg2: "#0d111d",
  },
  npc_korr: {
    hair: "#3c4354",
    coat: "#1c2740",
    accent: "#c59b52",
    skin: "#dfc0a8",
    eyes: "#5e859c",
    bg1: "#171d2e",
    bg2: "#0c0f19",
  },
  npc_gideon: {
    hair: "#4f3e34",
    coat: "#3d2c22",
    accent: "#e5a93c",
    skin: "#d4a987",
    eyes: "#d99226",
    bg1: "#211b19",
    bg2: "#0d0f17",
  },
  npc_noah: {
    hair: "#1e2330",
    coat: "#242a3d",
    accent: "#fb923c",
    skin: "#e5c3a8",
    eyes: "#64748b",
    bg1: "#1d1a26",
    bg2: "#0b0d14",
  },
  npc_moxie: {
    hair: "#b83a2d",
    coat: "#1d3630",
    accent: "#34d399",
    skin: "#ead0bc",
    eyes: "#2dd4bf",
    bg1: "#122624",
    bg2: "#0b0d14",
  },
  npc_isabel: {
    hair: "#59332a",
    coat: "#26334a",
    accent: "#f5c86b",
    skin: "#ecd0ba",
    eyes: "#5b86b0",
    bg1: "#182133",
    bg2: "#0b0d14",
  },
  npc_todd: {
    hair: "#d4af5a",
    coat: "#2d3845",
    accent: "#f59e0b",
    skin: "#dfb694",
    eyes: "#64748b",
    bg1: "#1a202b",
    bg2: "#0b0d14",
  },
  npc_tim: {
    hair: "#e2e8f0",
    coat: "#3b352c",
    accent: "#eab308",
    skin: "#d6ad8d",
    eyes: "#64748b",
    bg1: "#201e1c",
    bg2: "#0c0e15",
  },
  npc_lee: {
    hair: "#2c1419",
    coat: "#1b1d26",
    accent: "#f43f5e",
    skin: "#efe0d6",
    eyes: "#7dd3fc",
    bg1: "#1e151d",
    bg2: "#090a10",
  },
  npc_silvertide: {
    hair: "#cbd5e1",
    coat: "#202b42",
    accent: "#e2e8f0",
    skin: "#e8d2c3",
    eyes: "#93c5fd",
    bg1: "#1a2234",
    bg2: "#0b0d14",
  },
  npc_emily: {
    hair: "#e5ecf6",
    coat: "#1e2e4a",
    accent: "#7dd3fc",
    skin: "#f1dcd0",
    eyes: "#7dd3fc",
    bg1: "#142238",
    bg2: "#0b0d14",
  },
  npc_brayden: {
    hair: "#27272a",
    coat: "#182230",
    accent: "#94a3b8",
    skin: "#dfb99a",
    eyes: "#475569",
    bg1: "#181d26",
    bg2: "#090b10",
  },
  npc_karina: {
    hair: "#2e2438",
    coat: "#14302b",
    accent: "#cbd5e1",
    skin: "#ebd3c5",
    eyes: "#60a5fa",
    bg1: "#162426",
    bg2: "#0b0d14",
  },
  npc_neir: {
    hair: "#3f3f46",
    coat: "#27272a",
    accent: "#f59e0b",
    skin: "#d8b396",
    eyes: "#71717a",
    bg1: "#1c1d22",
    bg2: "#0b0d14",
  },
  npc_james: {
    hair: "#1f2430",
    coat: "#243044",
    accent: "#60a5fa",
    skin: "#e2be9f",
    eyes: "#4b5563",
    bg1: "#171f2e",
    bg2: "#0b0d14",
  },
};

const FALLBACK_PALETTE_POOL: PortraitPalette[] = [
  {
    hair: "#334155",
    coat: "#1e293b",
    accent: "#d9a74a",
    skin: "#e4bfa0",
    eyes: "#60a5fa",
    bg1: "#171f33",
    bg2: "#0b0d14",
  },
  {
    hair: "#5c2c2c",
    coat: "#272038",
    accent: "#f59e0b",
    skin: "#e8c8b0",
    eyes: "#38bdf8",
    bg1: "#1f1829",
    bg2: "#0b0d14",
  },
  {
    hair: "#22333b",
    coat: "#1e322e",
    accent: "#34d399",
    skin: "#dfb99a",
    eyes: "#93c5fd",
    bg1: "#142321",
    bg2: "#0b0d14",
  },
  {
    hair: "#d1d5db",
    coat: "#2c2233",
    accent: "#c084fc",
    skin: "#edd5c5",
    eyes: "#a78bfa",
    bg1: "#1d1626",
    bg2: "#0b0d14",
  },
];

function getDeterministicPalette(npcId: string): PortraitPalette {
  if (NPC_PALETTES[npcId]) return NPC_PALETTES[npcId];
  let hash = 0;
  for (let i = 0; i < npcId.length; i++) {
    hash = (hash * 31 + npcId.charCodeAt(i)) >>> 0;
  }
  return FALLBACK_PALETTE_POOL[hash % FALLBACK_PALETTE_POOL.length];
}

const FEMININE_NPC_IDS = new Set([
  "npc_korr",
  "npc_moxie",
  "npc_isabel",
  "npc_lee",
  "npc_emily",
  "npc_karina",
  "npc_contessa",
  "npc_renewal",
  "npc_sticky",
  "npc_garina",
]);

/**
 * Stylized cel-shaded Webtoon / Manhwa SVG portrait fallback when offline or without an image API key.
 */
export function buildStylizedWebtoonSvg(npcId: string, displayName: string): string {
  const pal = getDeterministicPalette(npcId);
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
  const isFeminine = FEMININE_NPC_IDS.has(npcId);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 400" width="320" height="400">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0.4" y2="1">
      <stop offset="0%" stop-color="${pal.bg1}"/>
      <stop offset="100%" stop-color="${pal.bg2}"/>
    </linearGradient>
    <radialGradient id="rim" cx="50%" cy="32%" r="55%">
      <stop offset="0%" stop-color="${pal.accent}" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="${pal.bg2}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="coatGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${pal.coat}"/>
      <stop offset="100%" stop-color="#0e121e"/>
    </linearGradient>
  </defs>
  <rect width="320" height="400" fill="url(#bg)"/>
  <rect width="320" height="400" fill="url(#rim)"/>
  <!-- Subtle Arbitage arch lines -->
  <path d="M 32 400 L 32 135 Q 160 30 288 135 L 288 400" fill="none" stroke="${pal.accent}" stroke-opacity="0.16" stroke-width="1.5"/>
  <circle cx="160" cy="146" r="96" fill="none" stroke="${pal.accent}" stroke-opacity="0.12" stroke-width="1" stroke-dasharray="6 6"/>

  <!-- Back hair for longer hairstyles -->
  ${
    isFeminine
      ? `<path d="M 96 150 Q 86 240 94 290 L 226 290 Q 234 240 224 150 Z" fill="${pal.hair}" stroke="#090b10" stroke-width="2.5"/>`
      : ""
  }

  <!-- Shoulders / Academy Coat -->
  <path d="M 48 400 C 56 312 96 274 160 274 C 224 274 264 312 272 400 Z" fill="url(#coatGrad)" stroke="#0a0c12" stroke-width="3"/>
  <!-- Lapels & Collar -->
  <path d="M 118 274 L 160 355 L 202 274" fill="#101522" stroke="${pal.accent}" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M 134 276 L 160 318 L 186 276" fill="#e8e4da" fill-opacity="0.14"/>
  <polygon points="160,312 167,326 160,340 153,326" fill="${pal.accent}" stroke="#0a0c12" stroke-width="1.4"/>

  <!-- Neck -->
  <path d="M 140 224 L 140 284 Q 160 296 180 284 L 180 224 Z" fill="${pal.skin}" stroke="#0b0d14" stroke-width="2.4"/>
  <path d="M 140 236 Q 160 250 180 236 L 180 224 L 140 224 Z" fill="#0b0d14" fill-opacity="0.22"/>

  <!-- Head & Jawline (Webtoon cel-shaded silhouette) -->
  <path d="M 106 146 C 106 102 214 102 214 146 C 214 196 196 234 160 246 C 124 234 106 196 106 146 Z" fill="${pal.skin}" stroke="#0b0d14" stroke-width="2.8"/>
  <!-- Cel-shade cheek shadow -->
  <path d="M 178 134 C 204 144 210 190 192 224 C 180 236 168 242 160 245 C 184 226 194 190 190 154 Z" fill="#0b0d14" fill-opacity="0.12"/>

  <!-- Eyes -->
  <g stroke="#0b0d14" stroke-width="2.2" stroke-linecap="round">
    <path d="M 122 166 Q 136 159 148 166" fill="none" stroke-width="2.8"/>
    <path d="M 172 166 Q 184 159 198 166" fill="none" stroke-width="2.8"/>
  </g>
  <ellipse cx="136" cy="171" rx="7.5" ry="5.5" fill="#f8fafc"/>
  <ellipse cx="184" cy="171" rx="7.5" ry="5.5" fill="#f8fafc"/>
  <circle cx="137" cy="171" r="4.2" fill="${pal.eyes}"/>
  <circle cx="183" cy="171" r="4.2" fill="${pal.eyes}"/>
  <circle cx="137" cy="171" r="2" fill="#0b0d14"/>
  <circle cx="183" cy="171" r="2" fill="#0b0d14"/>
  <circle cx="139" cy="169" r="1.3" fill="#ffffff"/>
  <circle cx="185" cy="169" r="1.3" fill="#ffffff"/>

  <!-- Eyebrows, nose, expression -->
  <path d="M 120 154 Q 136 149 149 154" fill="none" stroke="${pal.hair}" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M 171 154 Q 184 149 200 154" fill="none" stroke="${pal.hair}" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M 160 176 L 157 195 L 163 197" fill="none" stroke="#0b0d14" stroke-opacity="0.45" stroke-width="1.8" stroke-linecap="round"/>
  <path d="M 147 214 Q 160 220 174 213" fill="none" stroke="#0b0d14" stroke-opacity="0.72" stroke-width="2.2" stroke-linecap="round"/>

  <!-- Hair Crown & Bangs -->
  <path d="M 98 158 C 94 94 134 72 162 74 C 194 74 226 98 222 158 C 216 130 202 120 188 134 C 178 118 164 118 152 136 C 142 120 124 122 114 140 Z" fill="${pal.hair}" stroke="#090b10" stroke-width="2.6" stroke-linejoin="round"/>
  <path d="M 126 96 Q 158 84 192 98" fill="none" stroke="#ffffff" stroke-opacity="0.16" stroke-width="3" stroke-linecap="round"/>

  <!-- Subtle emblem monogram -->
  <circle cx="282" cy="38" r="18" fill="#0b0d14" fill-opacity="0.65" stroke="${pal.accent}" stroke-opacity="0.45" stroke-width="1.2"/>
  <text x="282" y="43" text-anchor="middle" font-family="Georgia, serif" font-size="12" font-weight="700" fill="${pal.accent}">${initials}</text>
</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

async function generatePortraitWithGemini(
  apiKey: string,
  fullPrompt: string
): Promise<string | null> {
  // 1. Primary: Imagen 3.0 endpoint
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        instances: [{ prompt: fullPrompt }],
        parameters: { sampleCount: 1, aspectRatio: "3:4" },
      }),
    });
    if (res.ok) {
      const data = await res.json();
      const b64 = data?.predictions?.[0]?.bytesBase64Encoded;
      if (b64) return `data:image/png;base64,${b64}`;
    }
  } catch {
    // Fall through to Gemini native image generation
  }

  // 2. Fallback: Gemini native image generation
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: fullPrompt }] }],
        generationConfig: {
          responseModalities: ["IMAGE"],
        },
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const parts = data?.candidates?.[0]?.content?.parts as
      | Array<{ inlineData?: { mimeType?: string; data?: string } }>
      | undefined;
    const imgPart = parts?.find((p) => p.inlineData?.data);
    if (imgPart?.inlineData?.data) {
      const mime = imgPart.inlineData.mimeType || "image/png";
      return `data:${mime};base64,${imgPart.inlineData.data}`;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Ensures every met named NPC (starter or canon across Books 1-10) gets one permanent
 * Webtoon / Manhwa face cached in IndexedDB + GameState.
 */
export async function ensureNpcPortrait(
  npcId: string,
  existingCache: Record<string, PortraitAsset>,
  geminiApiKey?: string,
  currentBook = 1
): Promise<PortraitAsset | null> {
  if (existingCache[npcId]) {
    return existingCache[npcId];
  }

  const fromIdb = await getCachedPortraitFromIdb(npcId);
  if (fromIdb) {
    return fromIdb;
  }

  const npc = resolvePublicNpcCard(npcId, currentBook);
  if (!npc) return null;

  const fullPrompt = `${npc.portraitStyleDirective} ${npc.webtoonPortraitPrompt}`;
  let imageUri: string | null = null;

  if (geminiApiKey?.trim()) {
    imageUri = await generatePortraitWithGemini(geminiApiKey.trim(), fullPrompt);
  }
  if (!imageUri) {
    imageUri = buildStylizedWebtoonSvg(npc.id, npc.displayName);
  }

  const asset: PortraitAsset = {
    npcId: npc.id,
    imageUrlOrDataUri: imageUri,
    styleTag: "webtoon_manhwa",
    generatedAtIso: new Date().toISOString(),
  };

  await savePortraitToIdb(asset);
  return asset;
}
