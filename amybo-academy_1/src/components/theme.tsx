"use client";

import { useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { useServerInsertedHTML } from "next/navigation";
import { Moon, Sun } from "lucide-react";

/**
 * Runs in <head> before first paint: applies the saved theme, or the system
 * preference on a first visit, so there is never a flash of the wrong theme.
 */
export const themeScript = `(function(){try{var s=localStorage.getItem("theme");var t=(s==="light"||s==="dark")?s:(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");document.documentElement.setAttribute("data-theme",t);}catch(e){document.documentElement.setAttribute("data-theme","dark");}})();`;

type Theme = "light" | "dark";

/**
 * Inserts the theme script into the server-rendered <head> (via Next's
 * useServerInsertedHTML) so it runs before first paint. A hand-written <head>
 * in the layout caused intermittent hydration errors when the whole page
 * arrived in one burst (e.g. from a CDN cache).
 */
export function ThemeScript() {
  const inserted = useRef(false);
  useServerInsertedHTML(() => {
    if (inserted.current) return null;
    inserted.current = true;
    return <script id="theme-init" dangerouslySetInnerHTML={{ __html: themeScript }} />;
  });
  return null;
}

/**
 * Keeps the saved theme applied when the page shell re-renders on the client
 * (for example after switching language). Runs before paint, so no flash.
 */
export function ThemeSync() {
  useLayoutEffect(() => {
    try {
      const saved = localStorage.getItem("theme");
      const t = saved === "light" || saved === "dark" ? saved : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      if (document.documentElement.getAttribute("data-theme") !== t) document.documentElement.setAttribute("data-theme", t);
    } catch {}
  }, []);
  return null;
}

function subscribe(cb: () => void) {
  const obs = new MutationObserver(cb);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => obs.disconnect();
}
const getTheme = (): Theme => (document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark");

export function ThemeToggle({ labels }: { labels: { toDark: string; toLight: string } }) {
  // Server render has no access to the theme; the button renders a neutral state until mounted.
  const theme = useSyncExternalStore<Theme | null>(subscribe, getTheme, () => null);

  const toggle = () => {
    const next: Theme = getTheme() === "dark" ? "light" : "dark";
    const root = document.documentElement;
    root.classList.add("theme-transition");
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch {}
    window.setTimeout(() => root.classList.remove("theme-transition"), 300);
  };

  // In dark mode we show a sun (switch to light); in light mode a moon (switch to dark).
  const label = theme === "dark" ? labels.toLight : labels.toDark;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme ? label : labels.toDark}
      title={theme ? label : undefined}
      data-testid="theme-toggle"
      className="grid size-10 place-items-center rounded-full border border-line text-fg transition-colors hover:border-primary hover:text-primary"
    >
      {theme === "dark" ? <Sun className="size-[18px]" aria-hidden /> : <Moon className="size-[18px]" aria-hidden />}
    </button>
  );
}
