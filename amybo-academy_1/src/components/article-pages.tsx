import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { formatDate, pick, t, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import type { Article, ArticleKind } from "@/lib/content/types";
import { blogCategories, newsCategories } from "@/lib/content/taxonomy";
import { related } from "@/lib/content/repository";
import { readingMinutes } from "@/lib/content/utils";
import { filterLabelsFor } from "@/lib/labels";
import { jsonLd } from "@/lib/seo";
import { site } from "@/lib/site";
import { ArticleCard, Cover } from "./cards";
import { Filterable } from "./filterable";
import { Markdown, TranslationNotice } from "./sections";
import { ShareButtons } from "./share";
import { BrandIcon } from "./icons";
import { EmptyState, ExternalButton, PageHeader, Tag } from "./ui";

const catLabel = (dict: Dictionary, kind: ArticleKind, c: string) =>
  (kind === "news"
    ? dict.news.categories[c as keyof Dictionary["news"]["categories"]]
    : dict.blog.categories[c as keyof Dictionary["blog"]["categories"]]) ?? c;

export function ArticleIndex({
  kind,
  articles,
  locale,
  dict,
}: {
  kind: ArticleKind;
  articles: Article[];
  locale: Locale;
  dict: Dictionary;
}) {
  const copy = kind === "news" ? dict.news : dict.blog;
  const cats = kind === "news" ? newsCategories : blogCategories;
  const [lead, ...rest] = articles;
  const featured = articles.find((a) => a.featured) ?? lead;

  return (
    <>
      <PageHeader title={copy.title} intro={copy.intro} />
      <div className="container-page py-12">
        {articles.length === 0 ? (
          <EmptyState
            body={copy.empty}
            action={
              <ExternalButton href={site.social.telegram} variant="secondary">
                <BrandIcon name="telegram" className="size-4" /> {dict.community.telegram.cta}
              </ExternalButton>
            }
          />
        ) : (
          <>
            {kind === "news" && featured && (
              <section aria-label={dict.news.featured} className="mb-14">
                <FeaturedArticle article={featured} locale={locale} dict={dict} />
              </section>
            )}
            <Filterable
              entries={(kind === "news" ? articles.filter((a) => a.id !== featured?.id) : [lead, ...rest]).map((a) => ({
                id: a.id,
                filter: a.category,
                text: [a.title.en, a.title.am, a.excerpt.en, a.excerpt.am, ...a.tags].join(" "),
                node: <ArticleCard article={a} locale={locale} dict={dict} />,
              }))}
              options={cats
                .filter((c) => articles.some((a) => a.category === c))
                .map((c) => ({ value: c, label: catLabel(dict, kind, c) }))}
              labels={filterLabelsFor(dict, dict.search.label)}
            />
          </>
        )}
      </div>
    </>
  );
}

function FeaturedArticle({ article, locale, dict }: { article: Article; locale: Locale; dict: Dictionary }) {
  return (
    <article className="group relative grid overflow-hidden rounded-3xl border border-line bg-surface lg:grid-cols-2">
      <div className="relative aspect-[16/9] lg:aspect-auto">
        {article.image ? (
          <Image src={article.image} alt={t(article.imageAlt, locale)} fill sizes="(min-width:1024px) 600px, 100vw" className="object-cover" priority />
        ) : (
          <Cover group="ai" label={dict.news.featured} />
        )}
      </div>
      <div className="p-6 sm:p-10">
        <Tag>{dict.news.featured}</Tag>
        <h2 className="mt-4 font-display text-2xl font-semibold leading-tight text-fg sm:text-3xl">
          <Link href={`/${locale}/${article.kind}/${article.slug}`} className="after:absolute after:inset-0 group-hover:text-primary">
            {t(article.title, locale)}
          </Link>
        </h2>
        <p className="mt-3 text-muted">{t(article.excerpt, locale)}</p>
        <p className="mt-5 text-sm text-subtle">
          <time dateTime={article.publishedAt}>{formatDate(article.publishedAt, locale)}</time>
        </p>
      </div>
    </article>
  );
}

export function ArticleView({
  article,
  all,
  locale,
  dict,
}: {
  article: Article;
  all: Article[];
  locale: Locale;
  dict: Dictionary;
}) {
  const kind = article.kind;
  const copy = kind === "news" ? dict.news : dict.blog;
  const title = pick(article.title, locale);
  const body = pick(article.body, locale);
  const contentLang = body.fallback ? (locale === "am" ? "en" : "am") : locale;
  const url = `${site.url}/${locale}/${kind}/${article.slug}`;
  const more = related(article, all, 3);

  const ld = {
    "@context": "https://schema.org",
    "@type": kind === "news" ? "NewsArticle" : "BlogPosting",
    headline: title.value,
    description: t(article.excerpt, locale),
    datePublished: article.publishedAt,
    dateModified: article.updatedAt ?? article.publishedAt,
    inLanguage: contentLang,
    mainEntityOfPage: url,
    author: { "@type": article.author.name === site.name ? "Organization" : "Person", name: article.author.name },
    publisher: { "@type": "Organization", name: site.name, logo: { "@type": "ImageObject", url: `${site.url}/icon.svg` } },
    ...(article.image ? { image: [article.image] } : {}),
    keywords: article.tags.join(", "),
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
      <header className="border-b border-line bg-[linear-gradient(180deg,var(--hero-from),var(--hero-to))]">
        <div className="container-page max-w-4xl py-12 sm:py-16">
          <Link href={`/${locale}/${kind}`} className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-fg">
            <ArrowLeft className="size-4" aria-hidden /> {copy.title}
          </Link>
          <div className="mt-6">
            <Tag>{catLabel(dict, kind, article.category)}</Tag>
          </div>
          <h1 lang={title.fallback ? contentLang : undefined} className="mt-5 font-display text-3xl font-semibold leading-tight tracking-tight text-fg sm:text-5xl">
            {title.value}
          </h1>
          <p className="mt-4 text-lg text-muted">{t(article.excerpt, locale)}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-subtle">
            <span>
              {dict.common.by} <span className="font-medium text-fg">{article.author.name}</span>
            </span>
            <time dateTime={article.publishedAt}>{formatDate(article.publishedAt, locale)}</time>
            <span>
              {readingMinutes(body.value)} {dict.common.minRead}
            </span>
          </div>
        </div>
      </header>

      <div className="container-page max-w-4xl py-12">
        {article.image && (
          <div className="relative mb-10 aspect-[16/9] overflow-hidden rounded-2xl border border-line">
            <Image src={article.image} alt={t(article.imageAlt, locale)} fill sizes="(min-width: 900px) 860px, 100vw" className="object-cover" priority />
          </div>
        )}
        <div className="mb-8">
          <TranslationNotice show={body.fallback} locale={locale} dict={dict} />
        </div>
        <Markdown lang={contentLang}>{body.value}</Markdown>

        {kind === "news" && article.sourceUrl && (
          <p className="mt-10 rounded-xl border border-line bg-surface p-4 text-sm">
            <span className="font-semibold text-fg">{dict.news.source}: </span>
            <a href={article.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
              {article.sourceName || new URL(article.sourceUrl).hostname} <ExternalLink className="size-3.5" aria-hidden />
            </a>
          </p>
        )}

        {article.tags.length > 0 && (
          <div className="mt-10 flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-fg">{dict.common.tags}:</span>
            {article.tags.map((tag) => (
              <Tag key={tag}>{tag}</Tag>
            ))}
          </div>
        )}
        <div className="mt-8 border-t border-line pt-8">
          <ShareButtons url={url} title={title.value} labels={dict.common} />
        </div>
      </div>

      {more.length > 0 && (
        <section aria-labelledby="related" className="container-page pb-8">
          <h2 id="related" className="mb-6 font-display text-2xl font-semibold text-fg">
            {copy.relatedArticles}
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {more.map((m) => (
              <ArticleCard key={m.id} article={m} locale={locale} dict={dict} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
