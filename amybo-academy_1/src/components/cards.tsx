import Image from "next/image";
import Link from "next/link";
import { Clock, ExternalLink } from "lucide-react";
import { formatDate, pick, t, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { categoryById, type TutorialGroup } from "@/lib/content/taxonomy";
import type { Article, Resource, Tutorial } from "@/lib/content/types";
import { readingMinutes } from "@/lib/content/utils";
import { Tag } from "./ui";

const GROUP_STYLE: Record<TutorialGroup, { from: string; to: string; glyph: string }> = {
  google: { from: "#0d2a6b", to: "#1f5cf0", glyph: "ጎ" },
  ai: { from: "#081a45", to: "#0b8fd6", glyph: "አ" },
  digital: { from: "#101a3a", to: "#3b4fd8", glyph: "ዲ" },
};

/** Branded cover used when content has no image of its own. */
export function Cover({ group, label, className = "" }: { group: TutorialGroup; label: string; className?: string }) {
  const s = GROUP_STYLE[group];
  return (
    <div
      className={`relative isolate flex h-full w-full items-end overflow-hidden ${className}`}
      style={{ background: `linear-gradient(135deg, ${s.from}, ${s.to})` }}
      aria-hidden
    >
      <span className="absolute -right-3 -top-8 select-none font-ethiopic text-[9rem] font-bold leading-none text-white/10">
        {s.glyph}
      </span>
      <svg className="absolute inset-0 h-full w-full opacity-25" aria-hidden>
        <defs>
          <pattern id={`dots-${group}`} width="18" height="18" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" fill="#fff" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#dots-${group})`} />
      </svg>
      <span className="relative m-4 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
        {label}
      </span>
    </div>
  );
}

function TranslationBadge({ fallback, locale, dict }: { fallback: boolean; locale: Locale; dict: Dictionary }) {
  if (!fallback) return null;
  return (
    <Tag className="border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300">
      {locale === "am" ? dict.common.langBadgeEnOnly : dict.common.langBadgeAmOnly}
    </Tag>
  );
}

export function TutorialCard({ tutorial, locale, dict }: { tutorial: Tutorial; locale: Locale; dict: Dictionary }) {
  const cat = categoryById(tutorial.category);
  const title = pick(tutorial.title, locale);
  const body = pick(tutorial.body, locale);
  const catLabel = t(cat?.label, locale) || tutorial.category;
  const thumb = tutorial.image || (tutorial.youtubeId ? `https://i.ytimg.com/vi/${tutorial.youtubeId}/hqdefault.jpg` : null);
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-card transition-colors hover:border-primary/60">
      <div className="relative aspect-[16/9] overflow-hidden">
        {thumb ? (
          <Image
            src={thumb}
            alt=""
            fill
            sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <Cover group={cat?.group ?? "digital"} label={catLabel} />
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-subtle">
          {thumb && <Tag>{catLabel}</Tag>}
          <span>{dict.common.level[tutorial.level]}</span>
          {tutorial.durationMinutes ? (
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3.5" aria-hidden /> {tutorial.durationMinutes} {dict.common.minutes}
            </span>
          ) : null}
          <TranslationBadge fallback={body.fallback || title.fallback} locale={locale} dict={dict} />
        </div>
        <h3 className="mt-3 font-display text-lg font-semibold leading-snug text-fg">
          <Link href={`/${locale}/tutorials/${tutorial.slug}`} className="after:absolute after:inset-0">
            {title.value}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-sm text-muted">{t(tutorial.summary, locale)}</p>
      </div>
    </article>
  );
}

export function ArticleCard({
  article,
  locale,
  dict,
  layout = "card",
}: {
  article: Article;
  locale: Locale;
  dict: Dictionary;
  layout?: "card" | "row";
}) {
  const title = pick(article.title, locale);
  const body = pick(article.body, locale);
  const catLabel =
    (article.kind === "news"
      ? dict.news.categories[article.category as keyof typeof dict.news.categories]
      : dict.blog.categories[article.category as keyof typeof dict.blog.categories]) ?? article.category;
  const href = `/${locale}/${article.kind}/${article.slug}`;
  const group: TutorialGroup = article.kind === "news" ? "ai" : "digital";

  if (layout === "row") {
    return (
      <article className="group relative grid gap-5 border-b border-line py-6 sm:grid-cols-[200px_1fr]">
        <div className="relative aspect-[16/10] overflow-hidden rounded-xl">
          {article.image ? (
            <Image src={article.image} alt={t(article.imageAlt, locale)} fill sizes="200px" className="object-cover" />
          ) : (
            <Cover group={group} label={catLabel} />
          )}
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-subtle">
            <time dateTime={article.publishedAt}>{formatDate(article.publishedAt, locale)}</time>
            <span>{catLabel}</span>
            <TranslationBadge fallback={body.fallback || title.fallback} locale={locale} dict={dict} />
          </div>
          <h3 className="mt-2 font-display text-xl font-semibold leading-snug text-fg">
            <Link href={href} className="after:absolute after:inset-0 group-hover:text-primary">
              {title.value}
            </Link>
          </h3>
          <p className="mt-2 line-clamp-2 text-muted">{t(article.excerpt, locale)}</p>
        </div>
      </article>
    );
  }

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-card transition-colors hover:border-primary/60">
      <div className="relative aspect-[16/9] overflow-hidden">
        {article.image ? (
          <Image
            src={article.image}
            alt={t(article.imageAlt, locale)}
            fill
            sizes="(min-width: 1024px) 380px, 100vw"
            className="object-cover"
          />
        ) : (
          <Cover group={group} label={catLabel} />
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-subtle">
          <time dateTime={article.publishedAt}>{formatDate(article.publishedAt, locale)}</time>
          <span>
            {readingMinutes(body.value)} {dict.common.minRead}
          </span>
          <TranslationBadge fallback={body.fallback || title.fallback} locale={locale} dict={dict} />
        </div>
        <h3 className="mt-3 font-display text-lg font-semibold leading-snug text-fg">
          <Link href={href} className="after:absolute after:inset-0">
            {title.value}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-sm text-muted">{t(article.excerpt, locale)}</p>
      </div>
    </article>
  );
}

export function ResourceLink({ resource, locale, dict }: { resource: Resource; locale: Locale; dict: Dictionary }) {
  const host = new URL(resource.url).hostname.replace(/^www\./, "");
  return (
    <li>
      <a
        href={resource.url}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex h-full items-start justify-between gap-4 rounded-xl border border-line bg-surface p-4 transition-colors hover:border-primary/60"
      >
        <span>
          <span className="flex items-center gap-2 font-semibold text-fg group-hover:text-primary">
            {t(resource.title, locale)}
            {resource.free && <Tag className="text-[10px]">{dict.common.free}</Tag>}
          </span>
          <span className="mt-1 block text-sm text-muted">{t(resource.description, locale)}</span>
          <span className="mt-2 block text-xs text-subtle">{host}</span>
        </span>
        <ExternalLink className="mt-1 size-4 shrink-0 text-subtle group-hover:text-primary" aria-hidden />
        <span className="sr-only">({dict.common.externalLink})</span>
      </a>
    </li>
  );
}
