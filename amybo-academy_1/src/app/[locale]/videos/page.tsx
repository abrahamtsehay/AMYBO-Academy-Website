import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { formatDate, hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { getChannelVideos } from "@/lib/youtube";
import { videoLabelsFor } from "@/lib/labels";
import { jsonLd, pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { VideoBrowser } from "@/components/video";
import { BrandIcon } from "@/components/icons";
import { EmptyState, ExternalButton, PageHeader } from "@/components/ui";
import { SubscribeBand } from "@/components/sections";

export async function generateMetadata({ params }: PageProps<"/[locale]/videos">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  const dict = getDictionary(locale);
  return pageMetadata({ locale, path: "/videos", title: dict.videos.title, description: dict.videos.intro });
}

export default async function VideosPage({ params }: PageProps<"/[locale]/videos">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const feed = await getChannelVideos();
  const dates = Object.fromEntries(feed.videos.map((v) => [v.id, formatDate(v.publishedAt, locale)]));

  const ld = feed.videos.length
    ? {
        "@context": "https://schema.org",
        "@type": "ItemList",
        itemListElement: feed.videos.slice(0, 20).map((v, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: {
            "@type": "VideoObject",
            name: v.title,
            description: v.description || v.title,
            thumbnailUrl: v.thumbnail,
            uploadDate: v.publishedAt,
            contentUrl: v.url,
            embedUrl: `https://www.youtube.com/embed/${v.id}`,
          },
        })),
      }
    : null;

  return (
    <>
      {ld && <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />}
      <PageHeader title={dict.videos.title} intro={dict.videos.intro}>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <ExternalButton href={site.youtube.subscribeUrl} variant="youtube">
            <BrandIcon name="youtube" className="size-4" /> {dict.common.subscribeToAmybo}
          </ExternalButton>
          <ExternalButton href={site.youtube.channelUrl} variant="secondary">
            {dict.common.watchOnYouTube}
          </ExternalButton>
          <span className="inline-flex items-center gap-1.5 text-sm text-subtle">
            <RefreshCw className="size-3.5" aria-hidden /> {dict.videos.autoUpdated}
          </span>
        </div>
      </PageHeader>
      <div className="container-page grid gap-20 py-12">
        {feed.videos.length ? (
          <VideoBrowser videos={feed.videos} labels={videoLabelsFor(dict)} dates={dates} />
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
        <SubscribeBand dict={dict} />
      </div>
    </>
  );
}
