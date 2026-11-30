import Link from "next/link";
import { BookOpenCheck, Bot, Cpu, FileText, Globe2, ShieldCheck, Sparkles, Video as VideoIcon, Wand2, Image as ImageIcon, MessageSquareText } from "lucide-react";
import { formatDate, hasLocale, t } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { notFound } from "next/navigation";
import { site } from "@/lib/site";
import { getArticles, getResources, getTutorials } from "@/lib/content/repository";
import { categoryById } from "@/lib/content/taxonomy";
import { getChannelVideos } from "@/lib/youtube";
import { FidelLattice } from "@/components/fidel-lattice";
import { ArticleCard, ResourceLink, TutorialCard } from "@/components/cards";
import { VideoCard } from "@/components/video";
import { videoLabelsFor } from "@/lib/labels";
import { CommunitySection, SubscribeBand } from "@/components/sections";
import { BrandIcon } from "@/components/icons";
import { ButtonLink, EmptyState, ExternalButton, SectionHeading } from "@/components/ui";

const aiIcons = [Sparkles, MessageSquareText, Bot, VideoIcon, ImageIcon, Wand2];
const pillarIcons = [FileText, Cpu, ShieldCheck];

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const l = (p: string) => `/${locale}${p}`;

  const [tutorials, news, resources, feed] = await Promise.all([
    getTutorials(),
    getArticles("news"),
    getResources(),
    getChannelVideos(),
  ]);
  const featured = (tutorials.filter((x) => x.featured).length ? tutorials.filter((x) => x.featured) : tutorials).slice(0, 3);
  const google = tutorials.filter((x) => categoryById(x.category)?.group === "google").slice(0, 4);
  const latestVideos = feed.videos.slice(0, 3);
  const videoLabels = videoLabelsFor(dict);

  return (
    <>
      {/* Hero */}
      <section className="relative -mt-16 overflow-hidden bg-[radial-gradient(120%_80%_at_80%_0%,var(--hero-from),var(--hero-to)_70%)] pt-16 lg:-mt-[4.5rem] lg:pt-[4.5rem]">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(var(--line)_1px,transparent_1px),linear-gradient(90deg,var(--line)_1px,transparent_1px)] bg-[size:56px_56px] opacity-30 [mask-image:radial-gradient(70%_60%_at_50%_30%,#000,transparent)]" />
        <div className="container-page relative grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.1fr_1fr] lg:py-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3 py-1 text-sm font-medium text-muted backdrop-blur">
              <span className="size-1.5 rounded-full bg-accent shadow-[0_0_10px_var(--accent)]" />
              {site.name}
            </p>
            <h1 className="mt-6 font-display text-[2.6rem] font-semibold leading-[1.08] tracking-tight text-fg sm:text-6xl lg:text-[4.1rem]">
              {dict.home.heroTitle}
            </h1>
            <p
              lang={locale === "en" ? "am" : "en"}
              className="mt-4 font-display text-xl font-medium text-primary sm:text-2xl dark:text-accent"
            >
              {dict.home.heroTitleAlt}
            </p>
            <p className="mt-6 max-w-xl text-lg text-muted">{dict.home.heroIntro}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href={l("/tutorials")} size="lg">
                <BookOpenCheck className="size-5" aria-hidden /> {dict.home.exploreTutorials}
              </ButtonLink>
              <ExternalButton href={site.youtube.subscribeUrl} variant="youtube" size="lg">
                <BrandIcon name="youtube" className="size-5" /> {dict.common.subscribeOnYouTube}
              </ExternalButton>
            </div>
            <ul className="mt-10 flex flex-wrap gap-2" aria-label={dict.nav.tutorials}>
              {dict.home.heroTopics.map((topic) => (
                <li key={topic} className="rounded-full border border-line bg-surface/60 px-3 py-1 text-sm text-muted">
                  {topic}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative mx-auto w-full max-w-[560px]">
            <div aria-hidden className="absolute inset-[15%] rounded-full bg-primary/30 blur-[90px]" />
            <FidelLattice className="relative w-full" />
          </div>
        </div>
      </section>

      <div className="container-page grid gap-24 py-20 sm:gap-28">
        {/* 1. Welcome */}
        <section aria-labelledby="welcome" className="grid gap-12 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <h2 id="welcome" className="font-display text-3xl font-semibold tracking-tight text-fg sm:text-4xl">
              {dict.home.welcomeTitle}
            </h2>
            <p className="mt-5 text-lg text-muted">{dict.home.welcomeBody}</p>
            <Link href={l("/about")} className="mt-6 inline-block font-semibold text-primary hover:underline">
              {dict.nav.about}
            </Link>
          </div>
          <ul className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3 lg:grid-cols-1">
            {dict.home.pillars.map((p, i) => {
              const Icon = pillarIcons[i];
              return (
                <li key={p.title} className="flex gap-4 bg-surface p-6">
                  <Icon className="mt-1 size-6 shrink-0 text-primary" aria-hidden />
                  <div>
                    <h3 className="font-display font-semibold text-fg">{p.title}</h3>
                    <p className="mt-1 text-sm text-muted">{p.body}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        {/* 2. Featured tutorials */}
        <section aria-labelledby="featured">
          <SectionHeading
            id="featured"
            title={dict.home.featuredTitle}
            body={dict.home.featuredBody}
            action={<ButtonLink href={l("/tutorials")} variant="secondary" size="sm">{dict.common.viewAll}</ButtonLink>}
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((tu) => (
              <TutorialCard key={tu.id} tutorial={tu} locale={locale} dict={dict} />
            ))}
          </div>
        </section>

        {/* 3. Latest YouTube videos */}
        <section aria-labelledby="latest-videos">
          <SectionHeading
            id="latest-videos"
            title={dict.home.videosTitle}
            body={dict.home.videosBody}
            action={<ButtonLink href={l("/videos")} variant="secondary" size="sm">{dict.common.viewAll}</ButtonLink>}
          />
          {latestVideos.length ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {latestVideos.map((v) => (
                <VideoCard key={v.id} video={v} labels={videoLabels} dateLabel={formatDate(v.publishedAt, locale)} />
              ))}
            </div>
          ) : (
            <EmptyState
              title={dict.videos.unavailableTitle}
              body={dict.videos.unavailableBody}
              action={
                <ExternalButton href={site.youtube.channelUrl} variant="youtube">
                  <BrandIcon name="youtube" className="size-4" /> {dict.common.watchOnYouTube}
                </ExternalButton>
              }
            />
          )}
        </section>

        {/* 4. Google tutorials */}
        <section aria-labelledby="google-tutorials" className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <Globe2 className="size-8 text-primary" aria-hidden />
            <h2 id="google-tutorials" className="mt-4 font-display text-3xl font-semibold tracking-tight text-fg">
              {dict.home.googleTitle}
            </h2>
            <p className="mt-3 text-muted">{dict.home.googleBody}</p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {["google-docs", "google-sheets", "google-slides", "google-forms", "google-drive", "google-workspace"].map((id) => (
                <li key={id}>
                  <Link
                    href={`${l("/tutorials")}#${id}`}
                    className="inline-block rounded-full border border-line px-3 py-1 text-sm text-muted hover:border-primary hover:text-fg"
                  >
                    {t(categoryById(id)?.label, locale)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <ol className="divide-y divide-line rounded-2xl border border-line bg-surface">
            {google.map((tu) => (
              <li key={tu.id} className="group relative flex items-center gap-5 p-5">
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-surface-2 font-ethiopic text-xl font-bold text-primary">
                  {locale === "am" ? "ጎ" : "G"}
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-subtle">{t(categoryById(tu.category)?.label, locale)}</p>
                  <Link href={l(`/tutorials/${tu.slug}`)} className="font-semibold text-fg after:absolute after:inset-0 group-hover:text-primary">
                    {t(tu.title, locale)}
                  </Link>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* 5. AI tools and innovation */}
        <section aria-labelledby="ai-tools">
          <SectionHeading id="ai-tools" title={dict.home.aiTitle} body={dict.home.aiBody} />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {dict.home.aiTopics.map((topic, i) => {
              const Icon = aiIcons[i];
              return (
                <li key={topic.id}>
                  <Link
                    href={`${l("/tutorials")}#${topic.id}`}
                    className="group flex h-full gap-4 rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-primary/60"
                  >
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[linear-gradient(135deg,#0b1a3f,#1f5cf0)] text-white">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <span>
                      <span className="block font-display font-semibold text-fg group-hover:text-primary">{topic.title}</span>
                      <span className="mt-1 block text-sm text-muted">{topic.body}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        {/* 6. Latest news */}
        <section aria-labelledby="latest-news">
          <SectionHeading
            id="latest-news"
            title={dict.home.newsTitle}
            body={dict.home.newsBody}
            action={news.length ? <ButtonLink href={l("/news")} variant="secondary" size="sm">{dict.common.viewAll}</ButtonLink> : undefined}
          />
          {news.length ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {news.slice(0, 3).map((a) => (
                <ArticleCard key={a.id} article={a} locale={locale} dict={dict} />
              ))}
            </div>
          ) : (
            <EmptyState
              body={dict.home.newsEmpty}
              action={
                <ExternalButton href={site.social.telegram} variant="secondary">
                  <BrandIcon name="telegram" className="size-4" /> {dict.community.telegram.cta}
                </ExternalButton>
              }
            />
          )}
        </section>

        {/* 7. Resources */}
        <section aria-labelledby="resources-home">
          <SectionHeading
            id="resources-home"
            title={dict.home.resourcesTitle}
            body={dict.home.resourcesBody}
            action={<ButtonLink href={l("/resources")} variant="secondary" size="sm">{dict.common.viewAll}</ButtonLink>}
          />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {["r-google-workspace-learning", "r-gemini", "r-google-prompting", "r-khan-academy"]
              .map((id) => resources.find((r) => r.id === id))
              .filter((r) => !!r)
              .map((r) => (
                <ResourceLink key={r.id} resource={r} locale={locale} dict={dict} />
              ))}
          </ul>
        </section>

        {/* 8. Community */}
        <CommunitySection dict={dict} />

        {/* 9. Subscribe */}
        <SubscribeBand dict={dict} />
      </div>
    </>
  );
}
