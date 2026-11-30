"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import clsx from "clsx";
import { Menu, Search, X } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { site } from "@/lib/site";
import { AmyboMark, BrandIcon } from "./icons";
import { LanguageSwitcher } from "./language-switcher";
import { ThemeToggle } from "./theme";

const NAV = [
  ["home", ""],
  ["about", "/about"],
  ["tutorials", "/tutorials"],
  ["videos", "/videos"],
  ["news", "/news"],
  ["blog", "/blog"],
  ["resources", "/resources"],
  ["contact", "/contact"],
] as const;

export function Header({ locale, nav }: { locale: Locale; nav: Dictionary["nav"] }) {
  const pathname = usePathname() || `/${locale}`;
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu after navigating (state adjusted during render), and with Escape.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (path: string) => {
    const full = `/${locale}${path}`;
    return path === "" ? pathname === full : pathname === full || pathname.startsWith(full + "/");
  };

  return (
    <header
      className={clsx(
        "sticky top-0 z-50 border-b transition-colors",
        scrolled || open ? "border-line bg-bg/85 backdrop-blur-xl" : "border-transparent bg-bg/40 backdrop-blur-md",
      )}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-white"
      >
        {nav.skipToContent}
      </a>
      <div className="container-page flex h-16 items-center gap-3 lg:h-[4.5rem]">
        <Link href={`/${locale}`} className="flex shrink-0 items-center gap-2.5" aria-label={`${site.name} — ${nav.home}`}>
          <AmyboMark className="size-9" />
          <span className="font-display text-[1.05rem] font-semibold leading-none tracking-tight text-fg">
            AMYBO<span className="ml-1 hidden font-normal text-muted min-[430px]:inline">Academy</span>
          </span>
        </Link>

        <nav aria-label={nav.mainNav} className="ml-2 hidden xl:block">
          <ul className="flex items-center gap-0.5">
            {NAV.map(([key, path]) => (
              <li key={key}>
                <Link
                  href={`/${locale}${path}`}
                  aria-current={isActive(path) ? "page" : undefined}
                  className={clsx(
                    "whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-medium transition-colors",
                    isActive(path) ? "bg-surface-2 text-fg" : "text-muted hover:text-fg",
                  )}
                >
                  {nav[key]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <Link
            href={`/${locale}/search`}
            aria-label={nav.search}
            className="hidden size-10 place-items-center rounded-full border border-line text-fg transition-colors hover:border-primary hover:text-primary sm:grid"
          >
            <Search className="size-[18px]" aria-hidden />
          </Link>
          <LanguageSwitcher current={locale} label={nav.language} />
          <ThemeToggle labels={{ toDark: nav.switchToDark, toLight: nav.switchToLight }} />
          <a
            href={site.youtube.subscribeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden h-10 items-center gap-2 rounded-full bg-[#D90000] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#B80000] md:inline-flex"
          >
            <BrandIcon name="youtube" className="size-4" />
            {nav.subscribe}
          </a>
          <button
            type="button"
            className="grid size-10 place-items-center rounded-full border border-line text-fg xl:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? nav.closeMenu : nav.openMenu}
            onClick={() => setOpen((o) => !o)}
            data-testid="menu-toggle"
          >
            {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </div>
      </div>

      <div
        id="mobile-nav"
        hidden={!open}
        className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-line bg-bg xl:hidden"
      >
        <nav aria-label={nav.mainNav} className="container-page py-4">
          <ul className="grid gap-1">
            {NAV.map(([key, path]) => (
              <li key={key}>
                <Link
                  href={`/${locale}${path}`}
                  aria-current={isActive(path) ? "page" : undefined}
                  className={clsx(
                    "block rounded-xl px-4 py-3 text-base font-medium",
                    isActive(path) ? "bg-surface-2 text-fg" : "text-muted hover:bg-surface-2 hover:text-fg",
                  )}
                >
                  {nav[key]}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href={`/${locale}/search`}
                className="flex items-center gap-2 rounded-xl px-4 py-3 text-base font-medium text-muted hover:bg-surface-2 hover:text-fg"
              >
                <Search className="size-4" aria-hidden /> {nav.search}
              </Link>
            </li>
          </ul>
          <a
            href={site.youtube.subscribeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 flex h-12 items-center justify-center gap-2 rounded-full bg-[#D90000] font-semibold text-white"
          >
            <BrandIcon name="youtube" className="size-5" /> {nav.subscribe}
          </a>
        </nav>
      </div>
    </header>
  );
}
