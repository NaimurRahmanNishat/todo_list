// src/lib/theme.ts
export type BackgroundMode = "dark" | "custom" | "transparent";

export interface Theme {
  bg: BackgroundMode;
  /** Used only when bg === "custom" */
  bgColor: string;
  /** Headings, titles, numbers */
  textMain: string;
  /** Descriptions, labels, hints */
  textMuted: string;
}

export const DEFAULT_THEME: Theme = {
  bg: "dark",
  bgColor: "#0f172a",
  textMain: "#ffffff",
  textMuted: "#94a3b8",
};

export const THEME_STORAGE_KEY = "personal-todo-theme";

const HEX = /^#[0-9a-f]{6}$/i;

// Every CSS variable this file may set on <html>.
// Anything not produced by buildVars() is removed again (e.g. when
// switching from "custom" back to "dark").
const VAR_NAMES = [
  "--text-main",
  "--text-muted",
  "--background",
  "--surface",
  "--scheme",
  "--accent-violet",
  "--accent-emerald",
  "--accent-amber",
  "--accent-red",
  "--accent-red-soft",
] as const;

// Status/accent colours: pastel shades on dark pages, deep shades on light
// pages, so they stay readable whichever background the user picks.
const ACCENTS = {
  dark: {
    "--accent-violet": "#c4b5fd",
    "--accent-emerald": "#6ee7b7",
    "--accent-amber": "#fcd34d",
    "--accent-red": "#fca5a5",
    "--accent-red-soft": "#fecaca",
  },
  light: {
    "--accent-violet": "#6d28d9",
    "--accent-emerald": "#047857",
    "--accent-amber": "#b45309",
    "--accent-red": "#b91c1c",
    "--accent-red-soft": "#991b1b",
  },
} as const;

// WCAG relative luminance (0 = black, 1 = white)
function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// ~0.179 is the point where black and white text have equal contrast.
const isLight = (hex: string) => luminance(hex) > 0.179;

export function buildVars(theme: Theme): Record<string, string> {
  const vars: Record<string, string> = {
    "--text-main": theme.textMain,
    "--text-muted": theme.textMuted,
  };

  if (theme.bg === "custom") {
    // Modals use the same colour as the page so text stays readable.
    vars["--background"] = theme.bgColor;
    vars["--surface"] = theme.bgColor;
    vars["--scheme"] = isLight(theme.bgColor) ? "light" : "dark";
  } else {
    // "dark" and "transparent": pick a modal surface that contrasts
    // with the chosen text colour (light text -> dark surface).
    const lightText = isLight(theme.textMain);
    vars["--surface"] = lightText ? "#0f172a" : "#ffffff";
    vars["--scheme"] = lightText ? "dark" : "light";
  }

  return { ...vars, ...ACCENTS[vars["--scheme"] === "dark" ? "dark" : "light"] };
}

export function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  const vars = buildVars(theme);

  root.setAttribute("data-bg", theme.bg);

  for (const name of VAR_NAMES) {
    if (name in vars) {
      root.style.setProperty(name, vars[name]);
    } else {
      root.style.removeProperty(name);
    }
  }
}

export function loadTheme(): Theme {
  if (typeof window === "undefined") return DEFAULT_THEME;

  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (!raw) return DEFAULT_THEME;

    const parsed = JSON.parse(raw) as Partial<Theme>;
    const bg: BackgroundMode =
      parsed.bg === "custom" || parsed.bg === "transparent"
        ? parsed.bg
        : "dark";

    return {
      bg,
      bgColor: HEX.test(parsed.bgColor ?? "")
        ? (parsed.bgColor as string)
        : DEFAULT_THEME.bgColor,
      textMain: HEX.test(parsed.textMain ?? "")
        ? (parsed.textMain as string)
        : DEFAULT_THEME.textMain,
      textMuted: HEX.test(parsed.textMuted ?? "")
        ? (parsed.textMuted as string)
        : DEFAULT_THEME.textMuted,
    };
  } catch {
    return DEFAULT_THEME;
  }
}

export function saveTheme(theme: Theme): void {
  if (typeof window === "undefined") return;

  try {
    // The derived CSS variables are stored too, so the tiny init script
    // below can apply them without duplicating any of the logic above.
    localStorage.setItem(
      THEME_STORAGE_KEY,
      JSON.stringify({ ...theme, vars: buildVars(theme) })
    );
  } catch (error) {
    console.error("Failed to save theme:", error);
  }
}

export function clearTheme(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(THEME_STORAGE_KEY);
  } catch {
    // ignore
  }
}

// Runs synchronously in <head> before the first paint, so the saved
// theme is visible immediately (no flash of the default dark theme).
export const themeInitScript = `(function(){try{var s=JSON.parse(localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY
)})||"null");if(!s)return;var r=document.documentElement;if(s.bg)r.setAttribute("data-bg",s.bg);var v=s.vars||{};for(var k in v)r.style.setProperty(k,v[k])}catch(e){}})()`;
