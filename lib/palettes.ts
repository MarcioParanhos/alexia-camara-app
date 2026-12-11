// Paletas de cores do sistema — cada usuário escolhe a sua.
// As cores são aplicadas como variáveis CSS (ver app/globals.css e
// tailwind.config.ts), então a escolha vale para o sistema inteiro.

export type PaletteVars = Record<string, string>;

export type Palette = {
  id: string;
  nome: string;
  descricao: string;
  vars: PaletteVars;
};

export const PALETTES: Palette[] = [
  {
    id: "verde",
    nome: "Verde jardim",
    descricao: "A paleta atual do sistema",
    vars: {
      "--bg": "#FAF8F3", "--surface": "#F1ECE1", "--surface-alt": "#EBE6D9",
      "--ink": "#22291F", "--ink-soft": "#5B6157", "--ink-faint": "#8A8F7F",
      "--primary": "#8EA66B", "--primary-mid": "#3F6B58", "--primary-dark": "#2C4B3E",
      "--primary-soft": "#DCE5DA", "--primary-soft-2": "#E4E7DE",
      "--accent": "#FFF9D6", "--accent-mid": "#B9812F", "--accent-dark": "#9A6A1E",
      "--accent-light": "#D9A441", "--accent-soft": "#8EA66B",
      "--accent-soft-2": "#F1E2C2", "--accent-soft-3": "#F6E7C6",
      "--line": "#DDD5C4",
    },
  },
  {
    id: "rosa",
    nome: "Rosa suave",
    descricao: "Rosé acolhedor com dourado",
    vars: {
      "--bg": "#FBF7F4", "--surface": "#F5EAE6", "--surface-alt": "#EFE0DA",
      "--ink": "#2E2226", "--ink-soft": "#66565C", "--ink-faint": "#9A888E",
      "--primary": "#C48B9A", "--primary-mid": "#9C5A6E", "--primary-dark": "#6E3B4C",
      "--primary-soft": "#F3DFE4", "--primary-soft-2": "#EFE3E6",
      "--accent": "#FFF3D6", "--accent-mid": "#B9812F", "--accent-dark": "#9A6A1E",
      "--accent-light": "#D9A441", "--accent-soft": "#C48B9A",
      "--accent-soft-2": "#F6E7C6", "--accent-soft-3": "#FAEED3",
      "--line": "#E4D2CC",
    },
  },
  {
    id: "azul",
    nome: "Azul sereno",
    descricao: "Azul calmo e confiável",
    vars: {
      "--bg": "#F6F8FA", "--surface": "#E9EFF4", "--surface-alt": "#DCE6EE",
      "--ink": "#1E2A33", "--ink-soft": "#52636E", "--ink-faint": "#8496A1",
      "--primary": "#7FA8C4", "--primary-mid": "#3E6E91", "--primary-dark": "#274A63",
      "--primary-soft": "#DCE9F2", "--primary-soft-2": "#E2EAF0",
      "--accent": "#FFF3D6", "--accent-mid": "#B9812F", "--accent-dark": "#9A6A1E",
      "--accent-light": "#D9A441", "--accent-soft": "#7FA8C4",
      "--accent-soft-2": "#F6E7C6", "--accent-soft-3": "#FAEED3",
      "--line": "#CBD9E2",
    },
  },
  {
    id: "lavanda",
    nome: "Lavanda",
    descricao: "Roxo delicado e elegante",
    vars: {
      "--bg": "#F9F7FC", "--surface": "#EEE9F6", "--surface-alt": "#E2D9F0",
      "--ink": "#282233", "--ink-soft": "#5E5670", "--ink-faint": "#9188A3",
      "--primary": "#A08BC4", "--primary-mid": "#6B5B95", "--primary-dark": "#463A66",
      "--primary-soft": "#E6DEF3", "--primary-soft-2": "#EAE5F2",
      "--accent": "#FDEBD2", "--accent-mid": "#B4762F", "--accent-dark": "#96601E",
      "--accent-light": "#D99A41", "--accent-soft": "#A08BC4",
      "--accent-soft-2": "#F6E3C6", "--accent-soft-3": "#FAECD3",
      "--line": "#D8CFE8",
    },
  },
  {
    id: "terracota",
    nome: "Terracota",
    descricao: "Terroso, quente e marcante",
    vars: {
      "--bg": "#FBF7F1", "--surface": "#F4E9DC", "--surface-alt": "#ECDCC8",
      "--ink": "#2F241C", "--ink-soft": "#6B5A4C", "--ink-faint": "#9C8A78",
      "--primary": "#C47B58", "--primary-mid": "#9C5636", "--primary-dark": "#6E3A22",
      "--primary-soft": "#F3DFD2", "--primary-soft-2": "#EFE4D8",
      "--accent": "#EAF0D8", "--accent-mid": "#7C8A3F", "--accent-dark": "#5F6B2E",
      "--accent-light": "#A3B45E", "--accent-soft": "#C47B58",
      "--accent-soft-2": "#E6EBCB", "--accent-soft-3": "#EFF2DC",
      "--line": "#E2D0BC",
    },
  },
  {
    id: "petroleo",
    nome: "Petróleo",
    descricao: "Verde-azulado profundo",
    vars: {
      "--bg": "#F5F9F9", "--surface": "#E6F0F0", "--surface-alt": "#D6E6E6",
      "--ink": "#1D2B2B", "--ink-soft": "#4E6363", "--ink-faint": "#7E9696",
      "--primary": "#6FA3AD", "--primary-mid": "#3F7C8C", "--primary-dark": "#26525E",
      "--primary-soft": "#D8EAEC", "--primary-soft-2": "#E0ECEC",
      "--accent": "#FFF3D6", "--accent-mid": "#B9812F", "--accent-dark": "#9A6A1E",
      "--accent-light": "#D9A441", "--accent-soft": "#6FA3AD",
      "--accent-soft-2": "#F6E7C6", "--accent-soft-3": "#FAEED3",
      "--line": "#C6DBDB",
    },
  },
];

export const PALETTE_IDS = PALETTES.map((p) => p.id);

// --- cor personalizada: deriva a paleta inteira de uma cor principal ---

function hexToHsl(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l * 100];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
  else if (max === g) h = ((b - r) / d + 2) * 60;
  else h = ((r - g) / d + 4) * 60;
  return [h, s * 100, l * 100];
}

const hsl = (h: number, s: number, l: number) =>
  `hsl(${Math.round(((h % 360) + 360) % 360)} ${Math.round(Math.min(100, Math.max(0, s)))}% ${Math.round(Math.min(100, Math.max(0, l)))}%)`;

export function paletteFromColor(hex: string): PaletteVars {
  const [h, s] = hexToHsl(hex);
  const sat = Math.min(Math.max(s, 22), 62);
  const accentH = h + 42;
  return {
    "--bg": hsl(h, sat * 0.35, 97),
    "--surface": hsl(h, sat * 0.4, 92),
    "--surface-alt": hsl(h, sat * 0.42, 88),
    "--ink": hsl(h, Math.min(sat, 34), 15),
    "--ink-soft": hsl(h, Math.min(sat, 26), 38),
    "--ink-faint": hsl(h, Math.min(sat, 20), 56),
    "--primary": hsl(h, sat, 58),
    "--primary-mid": hsl(h, sat, 36),
    "--primary-dark": hsl(h, sat, 24),
    "--primary-soft": hsl(h, sat * 0.55, 88),
    "--primary-soft-2": hsl(h, sat * 0.4, 90),
    "--accent": hsl(accentH, 85, 90),
    "--accent-mid": hsl(accentH, 58, 44),
    "--accent-dark": hsl(accentH, 60, 35),
    "--accent-light": hsl(accentH, 62, 55),
    "--accent-soft": hsl(h, sat, 58),
    "--accent-soft-2": hsl(accentH, 62, 86),
    "--accent-soft-3": hsl(accentH, 66, 90),
    "--line": hsl(h, sat * 0.4, 82),
  };
}

export type CustomColors = { primary: string; accent: string; background: string };

export const DEFAULT_CUSTOM_COLORS: CustomColors = {
  primary: "#7C5CBF", accent: "#D9A441", background: "#F9F7FC",
};

const HEX = /^#[0-9A-Fa-f]{6}$/;

export function parseCustomColors(raw: unknown, fallbackPrimary?: string | null): CustomColors {
  let obj: any = raw;
  if (typeof raw === "string") { try { obj = JSON.parse(raw); } catch { obj = null; } }
  const pick = (v: unknown, fb: string) => (typeof v === "string" && HEX.test(v) ? v : fb);
  return {
    primary: pick(obj?.primary, fallbackPrimary && HEX.test(fallbackPrimary) ? fallbackPrimary : DEFAULT_CUSTOM_COLORS.primary),
    accent: pick(obj?.accent, DEFAULT_CUSTOM_COLORS.accent),
    background: pick(obj?.background, DEFAULT_CUSTOM_COLORS.background),
  };
}

// Paleta criada pelo usuário: cor principal, cor de destaque e cor de fundo.
// Os tons derivados mantêm contraste e legibilidade.
export function paletteFromColors(colors: CustomColors): PaletteVars {
  const [h, s] = hexToHsl(colors.primary);
  const [ah, as] = hexToHsl(colors.accent);
  const [bh, bs, bl] = hexToHsl(colors.background);
  const sat = Math.min(Math.max(s, 22), 62);
  const accentSat = Math.min(Math.max(as, 30), 80);
  const bgSat = Math.min(bs, 45);
  const bgLight = Math.min(Math.max(bl, 90), 98);
  return {
    "--bg": hsl(bh, bgSat, bgLight),
    "--surface": hsl(bh, bgSat, bgLight - 5),
    "--surface-alt": hsl(bh, bgSat, bgLight - 9),
    "--ink": hsl(h, Math.min(sat, 34), 15),
    "--ink-soft": hsl(h, Math.min(sat, 26), 38),
    "--ink-faint": hsl(h, Math.min(sat, 20), 56),
    "--primary": hsl(h, sat, 58),
    "--primary-mid": hsl(h, sat, 36),
    "--primary-dark": hsl(h, sat, 24),
    "--primary-soft": hsl(h, sat * 0.55, 88),
    "--primary-soft-2": hsl(h, sat * 0.4, 90),
    "--accent": hsl(ah, accentSat, 90),
    "--accent-mid": hsl(ah, accentSat, 44),
    "--accent-dark": hsl(ah, accentSat, 35),
    "--accent-light": hsl(ah, accentSat, 55),
    "--accent-soft": hsl(h, sat, 58),
    "--accent-soft-2": hsl(ah, accentSat, 86),
    "--accent-soft-3": hsl(ah, accentSat, 90),
    "--line": hsl(bh, bgSat, bgLight - 15),
  };
}

export function varsFor(paletteId: string, customColor?: string | null, customColors?: CustomColors | string | null): PaletteVars {
  if (paletteId === "personalizada") {
    return paletteFromColors(parseCustomColors(customColors, customColor));
  }
  return (PALETTES.find((p) => p.id === paletteId) ?? PALETTES[0]).vars;
}

export const THEME_STORAGE_KEY = "alexia-tema";
// Avisado a cada applyTheme para navbar, Aparência e provider ficarem
// sincronizados quando o modo muda em qualquer lugar do sistema.
export const THEME_EVENT = "alexia-tema-mudou";
export type SavedTheme = { paletteId: string; customColor: string | null; customColors: CustomColors | null; mode: ThemeMode };
export function readSavedTheme(): SavedTheme | null {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw);
    if (!saved?.paletteId) return null;
    return {
      paletteId: saved.paletteId,
      customColor: saved.customColor ?? null,
      customColors: saved.customColors ?? null,
      mode: parseThemeMode(saved.mode),
    };
  } catch { return null; }
}

// --- modo noturno: claro, escuro ou automático pelo aparelho ---
export type ThemeMode = "claro" | "escuro" | "automatico";
export const THEME_MODES: ThemeMode[] = ["claro", "escuro", "automatico"];
export function parseThemeMode(raw: unknown): ThemeMode {
  return raw === "escuro" || raw === "automatico" ? raw : "claro";
}
export function resolveDark(mode: ThemeMode): boolean {
  if (mode === "escuro") return true;
  if (mode === "claro") return false;
  return typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function hueSatOf(color: string): [number, number] {
  const m = color.match(/hsl\((\d+(?:\.\d+)?)[ ,]+(\d+(?:\.\d+)?)%/);
  if (m) return [parseFloat(m[1]), parseFloat(m[2])];
  if (/^#[0-9A-Fa-f]{6}$/.test(color)) { const [h, sat] = hexToHsl(color); return [h, sat]; }
  return [120, 30];
}

// Versão escura da paleta: mantém os matizes escolhidos e escurece
// fundos/superfícies, clareando textos e destaques para manter contraste.
export function darkVarsFor(paletteId: string, customColor?: string | null, customColors?: CustomColors | string | null): PaletteVars {
  const light = varsFor(paletteId, customColor, customColors);
  const [h, s] = hueSatOf(light["--primary-mid"]);
  const [ah, as] = hueSatOf(light["--accent-mid"]);
  const [bh, bs] = hueSatOf(light["--bg"]);
  const sat = Math.min(Math.max(s, 22), 62);
  const accentSat = Math.min(Math.max(as, 30), 80);
  const bgSat = Math.min(Math.max(bs, 8), 32);
  return {
    "--bg": hsl(bh, bgSat, 9),
    "--surface": hsl(bh, bgSat, 14),
    "--surface-alt": hsl(bh, bgSat, 18),
    "--card": hsl(bh, bgSat, 15),
    "--ink": hsl(h, Math.min(sat, 24), 93),
    "--ink-soft": hsl(h, Math.min(sat, 18), 79),
    "--ink-faint": hsl(h, Math.min(sat, 15), 63),
    "--primary": hsl(h, sat, 60),
    "--primary-mid": hsl(h, sat, 66),
    "--primary-dark": hsl(h, sat, 80),
    "--primary-soft": hsl(h, sat * 0.5, 23),
    "--primary-soft-2": hsl(h, sat * 0.42, 20),
    "--accent": hsl(ah, accentSat * 0.55, 20),
    "--accent-mid": hsl(ah, accentSat, 68),
    "--accent-dark": hsl(ah, accentSat, 80),
    "--accent-light": hsl(ah, accentSat, 64),
    "--accent-soft": hsl(h, sat, 60),
    "--accent-soft-2": hsl(ah, accentSat * 0.5, 24),
    "--accent-soft-3": hsl(ah, accentSat * 0.45, 21),
    "--line": hsl(bh, bgSat, 27),
    "--attention": "#F0957F",
    "--attention-soft": "#472A24",
  };
}

export function varsForMode(paletteId: string, customColor: string | null | undefined, customColors: CustomColors | string | null | undefined, dark: boolean): PaletteVars {
  return dark ? darkVarsFor(paletteId, customColor, customColors) : varsFor(paletteId, customColor, customColors);
}

export function applyTheme(paletteId: string, customColor?: string | null, customColors?: CustomColors | null, mode: ThemeMode = "claro") {
  if (typeof document === "undefined") return;
  const dark = resolveDark(mode);
  const vars = varsForMode(paletteId, customColor, customColors, dark);
  const root = document.documentElement;
  for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v);
  root.dataset.palette = paletteId;
  root.dataset.mode = dark ? "escuro" : "claro";
  root.dataset.themeMode = mode;
  root.style.colorScheme = dark ? "dark" : "light";
  try {
    localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify({ paletteId, customColor: customColor ?? null, customColors: customColors ?? null, mode }));
  } catch {}
  window.dispatchEvent(new CustomEvent<SavedTheme>(THEME_EVENT, {
    detail: { paletteId, customColor: customColor ?? null, customColors: customColors ?? null, mode },
  }));
}

export function applyPalette(paletteId: string, customColor?: string | null, customColors?: CustomColors | null, mode?: ThemeMode) {
  let saved: ThemeMode = "claro";
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw) saved = parseThemeMode(JSON.parse(raw)?.mode);
  } catch {}
  applyTheme(paletteId, customColor, customColors, mode ?? saved);
}
