/**
 * Lovable Design System — Theme Registry & Switcher
 */

export const DEFAULT_THEME = "rose-quartz";

export const THEME_PRESETS = [
  {
    id: "rose-quartz",
    label: "Rose Quartz",
    description: "Warm blush glassmorphism & coral-rose glow",
    swatch: ["#fff7f9", "#e11d63", "#fb7185"],
    mode: "light",
  },
  {
    id: "midnight-velvet",
    label: "Midnight Velvet",
    description: "Deep obsidian plum with glowing magenta accents",
    swatch: ["#120b18", "#f43f8e", "#c084fc"],
    mode: "dark",
  },
  {
    id: "champagne-gold",
    label: "Champagne Gold",
    description: "Editorial ivory & brushed champagne warmth",
    swatch: ["#fcf9f4", "#b87333", "#d97757"],
    mode: "light",
  },
  {
    id: "lavender-mist",
    label: "Lavender Mist",
    description: "Dreamy pastel violet & sky-tinted glass",
    swatch: ["#f8f6ff", "#7c3aed", "#ec4899"],
    mode: "light",
  },
];

const THEME_IDS = new Set(THEME_PRESETS.map((preset) => preset.id));

/**
 * Validates whether a theme identifier matches a known preset.
 * @param {string} themeId
 * @returns {boolean}
 */
export function isValidTheme(themeId) {
  return typeof themeId === "string" && THEME_IDS.has(themeId);
}

/**
 * Applies a design system theme to a target root element via `data-theme`.
 * @param {string} themeId
 * @param {HTMLElement} [targetEl=document.documentElement]
 * @returns {string} The applied valid theme ID.
 */
export function applyTheme(themeId, targetEl = document.documentElement) {
  const safeTheme = isValidTheme(themeId) ? themeId : DEFAULT_THEME;
  targetEl.setAttribute("data-theme", safeTheme);
  return safeTheme;
}

/**
 * Reads a persisted theme preference from localStorage safely.
 * @param {string} [storageKey="ds-theme"]
 * @returns {string}
 */
export function getStoredTheme(storageKey = "ds-theme") {
  try {
    const saved = window.localStorage.getItem(storageKey);
    return isValidTheme(saved) ? saved : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

/**
 * Persists a theme preference to localStorage safely.
 * @param {string} themeId
 * @param {string} [storageKey="ds-theme"]
 */
export function persistTheme(themeId, storageKey = "ds-theme") {
  const safeTheme = isValidTheme(themeId) ? themeId : DEFAULT_THEME;
  try {
    window.localStorage.setItem(storageKey, safeTheme);
  } catch {
    // Ignore storage quota or private-browsing errors.
  }
}
