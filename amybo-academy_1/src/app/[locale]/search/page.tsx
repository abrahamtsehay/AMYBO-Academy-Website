import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ExternalLink, Search } from "lucide-react";
import { hasLocale, type Locale } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n";
import { searchSite } from "@/lib/search";
import { pageMetadata } from "@/lib/seo";
import { PageHeader, Tag } from "@/components/ui";

export async function generateMetadata({ params }: PageProps<"/[locale]/search">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  const dict = getDictionary(locale);
  return { ...pageMetadata({ locale, path: "/search", title: dict.search.title, description: dict.search.intro }), robots: { index: false, follow: true } };
}

export default async function SearchPage({ params, searchParams }: PageProps<"/[locale]/search">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = getDictionary(locale);
  return (
    <>
      <PageHeader title={dict.search.title} intro={dict.search.intro}>
        <Suspense fallback={<SearchForm dict={dict} locale={locale} q="" />}>
          {searchParams.then((sp) => (
            <SearchForm dict={dict} locale={locale} q={typeof sp.q === "string" ? sp.q : ""} />
          ))}
        </Suspense>
      </PageHeader>
      <div className="container-page py-12">
        <Suspense fallback={<p className="text-muted">…</p>}>
          {searchParams.then((sp) => (
            <Results q={typeof sp.q === "string" ? sp.q.slice(0, 100) : ""} locale={locale} dict={dict} />
          ))}
        </Suspense>
      </div>
    </>
  );
}

function SearchForm({ dict, locale, q }: { dict: Dictionary; locale: Locale; q: string }) {
  return (
    <form action={`/${locale}/search`} method="get" role="search" className="mt-8 flex max-w-2xl gap-2">
      <label className="relative flex-1">
        <span className="sr-only">{dict.search.label}</span>
        <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-subtle" aria-hidden />
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder={dict.common.searchPlaceholder}
          minLength={2}
          maxLength={100}
          className="h-13 w-full rounded-full border border-line-strong bg-surface pl-12 pr-4 text-fg placeholder:text-subtle focus:border-primary focus:outline-none"
        />
      </label>
      <button type="submit" className="h-13 rounded-full bg-primary px-6 font-semibold text-primary-fg hover:bg-primary-strong">
        {dict.search.button}
      </button>
    </form>
  );
}

async function Results({ q, locale, dict }: { q: string; locale: Locale; dict: Dictionary }) {
  if (q.trim().length < 2) return <p className="text-muted">{dict.search.prompt}</p>;
  const hits = await searchSite(q, locale);
  return (
    <section aria-labelledby="results-title">
      <h2 id="results-title" className="font-display text-xl font-semibold text-fg">
        {dict.search.resultsFor} “{q}” <span className="font-normal text-subtle">({hits.length})</span>
      </h2>
      {hits.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-line-strong p-8 text-muted" data-testid="no-results">
          {dict.search.noResults}
        </p>
      ) : (
        <ul className="mt-6 divide-y divide-line rounded-2xl border border-line bg-surface" data-testid="search-results">
          {hits.map((h) => (
            <li key={h.href} className="relative p-5">
              <Tag>{dict.search.types[h.type]}</Tag>
              {h.external ? (
                <a href={h.href} target="_blank" rel="noopener noreferrer" className="mt-2 flex items-center gap-1.5 font-display text-lg font-semibold text-fg after:absolute after:inset-0 hover:text-primary">
                  {h.title} <ExternalLink className="size-4 text-subtle" aria-hidden />
                </a>
              ) : (
                <Link href={h.href} className="mt-2 block font-display text-lg font-semibold text-fg after:absolute after:inset-0 hover:text-primary">
                  {h.title}
                </Link>
              )}
              {h.snippet && <p className="mt-1 line-clamp-2 text-sm text-muted">{h.snippet}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
