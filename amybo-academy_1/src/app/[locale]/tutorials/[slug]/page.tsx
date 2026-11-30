import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, GraduationCap } from "lucide-react";
import { formatDate, hasLocale, locales, pick, t } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { getTutorial, getTutorials, related } from "@/lib/content/repository";
import { categoryById } from "@/lib/content/taxonomy";
import { jsonLd, pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { TutorialCard } from "@/components/cards";
import { Markdown, TranslationNotice } from "@/components/sections";
import { ShareButtons } from "@/components/share";
import { VideoPlayer } from "@/components/video";
import { BrandIcon } from "@/components/icons";
import { Tag } from "@/components/ui";

export async function generateStaticParams() {
  const all = await getTutorials();
  // Cache Components needs at least one entry; "_" renders the 404 page.
  const slugs = all.length ? all.map((a) => a.slug) : ["_"];
  return locales.flatMap((locale) => slugs.map((slug) => ({ locale, slug })));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/tutorials/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!hasLocale(locale)) return {};
  const tu = await getTutorial(slug);
  if (!tu) return {};
  return pageMetadata({
    locale,
    path: `/tutorials/${slug}`,
    title: t(tu.title, locale),
    description: t(tu.summary, locale),
    image: tu.image || (tu.youtubeId ? `https://i.ytimg.com/vi/${tu.youtubeId}/hqdefault.jpg` : null),
    type: "article",
    publishedTime: tu.publishedAt,
  });
}

export default async function TutorialPage({ params }: PageProps<"/[locale]/tutorials/[slug]">) {
  const { locale, slug } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const [tu, all] = await Promise.all([getTutorial(slug), getTutorials()]);
  if (!tu) notFound();

  const cat = categoryById(tu.category);
  const title = pick(tu.title, locale);
  const body = pick(tu.body, locale);
  const contentLang = body.fallback ? (locale === "am" ? "en" : "am") : locale;
  const more = related(tu, all, 3);
  const url = `${site.url}/${locale}/tutorials/${tu.slug}`;

  const ld = {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name: title.value,
    description: t(tu.summary, locale),
    url,
    inLanguage: contentLang,
    educationalLevel: tu.level,
    datePublished: tu.publishedAt,
    provider: { "@type": "EducationalOrganization", name: site.name, url: site.url },
    ...(tu.youtubeId ? { video: { "@type": "VideoObject", name: title.value, embedUrl: `https://www.youtube.com/embed/${tu.youtubeId}`, thumbnailUrl: `https://i.ytimg.com/vi/${tu.youtubeId}/hqdefault.jpg`, uploadDate: tu.publishedAt } } : {}),
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
      <header className="border-b border-line bg-[linear-gradient(180deg,var(--hero-from),var(--hero-to))]">
        <div className="container-page py-12 sm:py-16">
          <Link href={`/${locale}/tutorials`} className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-fg">
            <ArrowLeft className="size-4" aria-hidden /> {dict.nav.tutorials}
          </Link>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <Tag>{t(cat?.label, locale)}</Tag>
            <Tag>
              <GraduationCap className="mr-1 size-3.5" aria-hidden /> {dict.common.level[tu.level]}
            </Tag>
            {tu.durationMinutes ? (
              <Tag>
                <Clock className="mr-1 size-3.5" aria-hidden /> {tu.durationMinutes} {dict.common.minutes}
              </Tag>
            ) : null}
          </div>
          <h1 lang={title.fallback ? contentLang : undefined} className="mt-5 max-w-3xl font-display text-3xl font-semibold leading-tight tracking-tight text-fg sm:text-5xl">
            {title.value}
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-muted">{t(tu.summary, locale)}</p>
          <p className="mt-4 text-sm text-subtle">
            {dict.common.published} <time dateTime={tu.publishedAt}>{formatDate(tu.publishedAt, locale)}</time>
          </p>
        </div>
      </header>

      <div className="container-page grid gap-12 py-12 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0">
          {tu.youtubeId && (
            <figure className="mb-10">
              <div className="relative aspect-video overflow-hidden rounded-2xl border border-line bg-black">
                <VideoPlayer id={tu.youtubeId} title={title.value} playLabel={dict.common.play} />
              </div>
              <figcaption className="mt-2 text-sm text-subtle">{dict.tutorials.relatedVideo}</figcaption>
            </figure>
          )}
          <div className="mb-8">
            <TranslationNotice show={body.fallback} locale={locale} dict={dict} />
          </div>
          <Markdown lang={contentLang}>{body.value}</Markdown>
          {tu.tags.length > 0 && (
            <div className="mt-10 flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-fg">{dict.common.tags}:</span>
              {tu.tags.map((tag) => (
                <Tag key={tag}>{tag}</Tag>
              ))}
            </div>
          )}
          <div className="mt-8 border-t border-line pt-8">
            <ShareButtons url={url} title={title.value} labels={dict.common} />
          </div>
        </div>

        <aside className="grid content-start gap-6">
          {(tu.youtubeId || tu.relatedVideoIds?.length) ? (
            <div className="rounded-2xl border border-line bg-surface p-5">
              <h2 className="font-display font-semibold text-fg">{dict.tutorials.relatedVideo}</h2>
              <ul className="mt-3 grid gap-2 text-sm">
                {[tu.youtubeId, ...(tu.relatedVideoIds ?? [])].filter(Boolean).map((id) => (
                  <li key={id}>
                    <a href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-primary hover:underline">
                      <BrandIcon name="youtube" className="size-4 text-[#FF0000]" /> {dict.common.watchOnYouTube}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="rounded-2xl border border-line bg-surface p-5">
              <p className="text-sm text-muted">{dict.home.videosBody}</p>
              <a href={site.youtube.channelUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
                <BrandIcon name="youtube" className="size-4 text-[#FF0000]" /> {dict.common.watchOnYouTube}
              </a>
            </div>
          )}
          <a
            href={site.youtube.subscribeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-full bg-[#D90000] px-5 py-3 text-sm font-semibold text-white hover:bg-[#B80000]"
          >
            <BrandIcon name="youtube" className="size-4" /> {dict.common.subscribeToAmybo}
          </a>
        </aside>
      </div>

      {more.length > 0 && (
        <section aria-labelledby="related" className="container-page pb-8">
          <h2 id="related" className="mb-6 font-display text-2xl font-semibold text-fg">
            {dict.tutorials.relatedTutorials}
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {more.map((m) => (
              <TutorialCard key={m.id} tutorial={m} locale={locale} dict={dict} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
