"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { LOCALE_COOKIE, localeLabels, locales, switchLocalePath, type Locale } from "@/i18n/config";

function remember(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; SameSite=Lax`;
  try {
    localStorage.setItem("locale", locale);
  } catch {}
}

export function LanguageSwitcher({ current, label }: { current: Locale; label: string }) {
  const pathname = usePathname() || `/${current}`;
  return (
    <div
      role="group"
      aria-label={label}
      className="flex h-10 items-center rounded-full border border-line p-1 text-sm font-semibold"
      data-testid="lang-switch"
    >
      {locales.map((l, i) => (
        <span key={l} className="flex items-center">
          {i > 0 && <span aria-hidden className="px-0.5 text-subtle">|</span>}
          <Link
            href={switchLocalePath(pathname, l)}
            hrefLang={localeLabels[l].htmlLang}
            lang={localeLabels[l].htmlLang}
            aria-current={l === current ? "true" : undefined}
            aria-label={localeLabels[l].name}
            onClick={() => remember(l)}
            className={clsx(
              "rounded-full px-2.5 py-1 transition-colors",
              l === current ? "bg-primary text-primary-fg" : "text-muted hover:text-fg",
            )}
          >
            {localeLabels[l].short}
          </Link>
        </span>
      ))}
    </div>
  );
}
