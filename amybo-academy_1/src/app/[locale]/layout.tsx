import "@fontsource-variable/inter";
import "@fontsource-variable/sora";
import "@fontsource-variable/noto-sans-ethiopic";
import "../globals.css";
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { hasLocale, localeLabels, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ThemeScript, ThemeSync } from "@/components/theme";
import { site } from "@/lib/site";
import { jsonLd, pageMetadata } from "@/lib/seo";

// Pages are prebuilt and refreshed in the background at most every 30 minutes
// (new YouTube uploads); admin edits refresh content immediately via revalidateTag.
export const revalidate = 1800;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  return {
    metadataBase: new URL(site.url),
    applicationName: site.name,
    icons: { icon: "/icon.svg", apple: "/icon.svg" },
    ...pageMetadata({ locale, path: "" }),
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f8fd" },
    { media: "(prefers-color-scheme: dark)", color: "#050b1f" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = getDictionary(locale);

  const org = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: site.name,
    url: `${site.url}/${locale}`,
    logo: `${site.url}/icon.svg`,
    description: dict.meta.siteDescription,
    slogan: dict.meta.tagline,
    inLanguage: ["en", "am"],
    sameAs: Object.values(site.social),
  };

  return (
    <html lang={localeLabels[locale].htmlLang} suppressHydrationWarning>
      <body className="min-h-dvh">
        <ThemeScript />
        <ThemeSync />
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(org)} />
        <Header locale={locale} nav={dict.nav} />
        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Footer locale={locale} dict={dict} />
      </body>
    </html>
  );
}
