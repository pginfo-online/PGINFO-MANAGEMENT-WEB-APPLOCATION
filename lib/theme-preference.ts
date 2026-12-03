export const themeStorageKey = "pginfo-theme";

export type ThemePreference = "system" | "light" | "dark";

const themeChangeEvent = "pginfo-theme-change";
const systemThemeQuery = "(prefers-color-scheme: dark)";

function normalizeTheme(value: string | null | undefined): ThemePreference {
  return value === "light" || value === "dark" ? value : "system";
}

export function getThemePreference(): ThemePreference {
  return normalizeTheme(document.documentElement.dataset.themePreference);
}

export function getServerThemePreference(): ThemePreference {
  return "system";
}

function applyTheme(preference: ThemePreference) {
  const root = document.documentElement;
  root.dataset.themePreference = preference;
  root.dataset.theme = preference === "system"
    ? (window.matchMedia(systemThemeQuery).matches ? "dark" : "light")
    : preference;
}

export function setThemePreference(value: string) {
  const preference = normalizeTheme(value);
  applyTheme(preference);
  try {
    localStorage.setItem(themeStorageKey, preference);
  } catch {
    // The selected theme still applies for the current page.
  }
  window.dispatchEvent(new Event(themeChangeEvent));
}

export function subscribeToTheme(onChange: () => void) {
  const systemTheme = window.matchMedia(systemThemeQuery);
  function onSystemChange() {
    if (getThemePreference() === "system") applyTheme("system");
  }
  function onStorage(event: StorageEvent) {
    if (event.storageArea === window.localStorage && (event.key === themeStorageKey || event.key === null)) {
      applyTheme(normalizeTheme(event.newValue));
      onChange();
    }
  }
  window.addEventListener(themeChangeEvent, onChange);
  window.addEventListener("storage", onStorage);
  systemTheme.addEventListener("change", onSystemChange);
  return () => {
    window.removeEventListener(themeChangeEvent, onChange);
    window.removeEventListener("storage", onStorage);
    systemTheme.removeEventListener("change", onSystemChange);
  };
}

// Resolve the saved selection before the browser paints the workspace.
export const initializeTheme = `(() => {
  let preference = "system";
  try {
    const saved = localStorage.getItem(${JSON.stringify(themeStorageKey)});
    if (saved === "light" || saved === "dark") preference = saved;
  } catch {}
  const root = document.documentElement;
  root.dataset.themePreference = preference;
  root.dataset.theme = preference === "system"
    ? (matchMedia(${JSON.stringify(systemThemeQuery)}).matches ? "dark" : "light")
    : preference;
})();`;
