(() => {
  "use strict";

  const STORAGE_KEY = "bytescale-theme";
  const THEME_COLORS = {
    light: "#fafafa",
    dark: "#0b0b0c"
  };

  function readStoredMode() {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "light" || saved === "dark") {
        return saved;
      }
    } catch {
      // Ignore storage access errors (private browsing / restricted origins)
    }
    return "auto";
  }

  function getSystemTheme() {
    try {
      if (
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches
      ) {
        return "dark";
      }
    } catch {
      // Fall back to light theme
    }
    return "light";
  }

  const mode = readStoredMode();
  const effective = mode === "auto" ? getSystemTheme() : mode;
  const root = document.documentElement;

  root.dataset.themeMode = mode;
  root.dataset.theme = effective;

  const meta =
    document.getElementById("themeColorMeta") ||
    document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", THEME_COLORS[effective]);
  }
})();
