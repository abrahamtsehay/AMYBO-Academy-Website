import type { Metadata } from "next";
import { localeLabels, locales, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { site } from "./site";

export function pageMetadata({
  locale,
  path,
  title,
  description,
  image,
  type = "website",
  publishedTime,
}: {
  locale: Locale;
  /** path after the locale prefix, e.g. "/tutorials" or "" for home */
  path: string;
  title?: string;
  description?: string;
  image?: string | null;
  type?: "website" | "article";
  publishedTime?: string;
}): Metadata {
  const dict = getDictionary(locale);
  const desc = description || dict.meta.siteDescription;
  const url = `${site.url}/${locale}${path}`;
  const languages = Object.fromEntries(locales.map((l) => [localeLabels[l].htmlLang, `${site.url}/${l}${path}`]));
  const ogImage = image || `${site.url}/${locale}/opengraph-image`;
  return {
    title: title ? { absolute: `${title} | ${site.name}` } : { absolute: `${site.name} — ${dict.meta.tagline}` },
    description: desc,
    alternates: { canonical: url, languages: { ...languages, "x-default": `${site.url}/en${path}` } },
    openGraph: {
      type,
      url,
      siteName: site.name,
      title: title ?? `${site.name} — ${dict.meta.tagline}`,
      description: desc,
      locale: localeLabels[locale].og,
      alternateLocale: locales.filter((l) => l !== locale).map((l) => localeLabels[l].og),
      images: [{ url: ogImage, width: 1200, height: 630, alt: site.name }],
      ...(publishedTime ? { publishedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: title ?? site.name,
      description: desc,
      images: [ogImage],
    },
  };
}

/** Serialize JSON-LD safely for a <script type="application/ld+json"> tag. */
export const jsonLd = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });
