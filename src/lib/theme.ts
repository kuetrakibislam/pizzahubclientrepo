export type Theme = "light" | "dark" | "system"

const THEME_STORAGE_KEY = "pizzahub-theme"

export function applyTheme(theme: Theme) {
  if (typeof document === "undefined") return

  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches
  const isDark = theme === "dark" || (theme === "system" && prefersDark)

  document.documentElement.classList.toggle("dark", isDark)

  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    // Storage can be unavailable (e.g. private mode); the theme still applies
    // for the current visit.
  }
}

/**
 * Runs before paint so a saved theme never flashes the wrong colors.
 */
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");var d=t==="dark"||(t!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);}catch(e){}})();`
