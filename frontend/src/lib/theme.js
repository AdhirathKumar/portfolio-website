// Light or dark theme. The site follows the system setting until the visitor uses the switch in
// the navbar. index.html applies the theme before the first paint, using the same key and rule.
import { useSyncExternalStore } from "react";

const KEY = "theme";
const inBrowser = typeof window !== "undefined"; // false in the build-time render
const systemDark = inBrowser ? window.matchMedia("(prefers-color-scheme: dark)") : null;
const listeners = new Set();

function savedTheme() {
  try {
    const saved = localStorage.getItem(KEY);
    return saved === "dark" || saved === "light" ? saved : null;
  } catch {
    return null;
  }
}

const systemTheme = () => (systemDark.matches ? "dark" : "light");
const currentTheme = () => (document.documentElement.classList.contains("dark") ? "dark" : "light");

function apply(theme) {
  const root = document.documentElement;
  // Without this, elements with colour transitions would change after the rest of the page
  root.classList.add("theme-switching");
  root.classList.toggle("dark", theme === "dark");
  const paper = getComputedStyle(root).getPropertyValue("--c-paper");
  setTimeout(() => root.classList.remove("theme-switching"), 50);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", `rgb(${paper})`);
  listeners.forEach((notify) => notify());
}

const sync = () => apply(savedTheme() ?? systemTheme());
if (inBrowser) {
  systemDark.addEventListener("change", sync);
  window.addEventListener("storage", (e) => e.key === KEY && sync()); // changed in another tab
}

export function toggleTheme() {
  const theme = currentTheme() === "dark" ? "light" : "dark";
  try {
    // Choosing what the system already uses goes back to following it
    if (theme === systemTheme()) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, theme);
  } catch {
    // storage unavailable: the choice lasts until the page is reloaded
  }
  apply(theme);
}

function subscribe(notify) {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

export const useTheme = () => useSyncExternalStore(subscribe, currentTheme, () => "light");
