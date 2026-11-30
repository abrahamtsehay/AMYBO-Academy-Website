export const locales = ["en", "am"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";
export const LOCALE_COOKIE = "NEXT_LOCALE";

export const hasLocale = (value: string | undefined | null): value is Locale =>
  !!value && (locales as readonly string[]).includes(value);

export const localeLabels: Record<Locale, { short: string; name: string; htmlLang: string; og: string }> = {
  en: { short: "EN", name: "English", htmlLang: "en", og: "en_US" },
  am: { short: "አማ", name: "አማርኛ", htmlLang: "am", og: "am_ET" },
};

/** Replace the locale prefix of a pathname, e.g. /en/blog -> /am/blog */
export function switchLocalePath(pathname: string, to: Locale): string {
  const parts = pathname.split("/");
  if (hasLocale(parts[1])) {
    parts[1] = to;
    return parts.join("/") || `/${to}`;
  }
  return `/${to}${pathname === "/" ? "" : pathname}`;
}

/** Localized text: each field can hold an English and/or Amharic version. */
export type LocalizedText = { en?: string | null; am?: string | null };

/**
 * Pick the text for a locale. If the requested language is missing we fall back
 * to the other language and report it, so the UI can say so instead of pretending.
 */
export function pick(text: LocalizedText | undefined | null, locale: Locale): { value: string; fallback: boolean } {
  const want = text?.[locale]?.trim();
  if (want) return { value: want, fallback: false };
  const other = text?.[locale === "en" ? "am" : "en"]?.trim();
  return { value: other ?? "", fallback: !!other };
}

export const t = (text: LocalizedText | undefined | null, locale: Locale) => pick(text, locale).value;

export function formatDate(iso: string | undefined | null, locale: Locale, opts?: Intl.DateTimeFormatOptions) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat(locale === "am" ? "am-ET" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
    ...opts,
  }).format(d);
}
