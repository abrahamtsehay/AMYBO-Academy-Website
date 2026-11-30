"use client";

import { useMemo, useState } from "react";
import clsx from "clsx";
import { Play } from "lucide-react";
import type { Video } from "@/lib/content/types";
import { BrandIcon } from "./icons";

export type VideoLabels = {
  play: string;
  watchOnYouTube: string;
  publishedOn: string;
  emptyCategory: string;
  categories: { all: string; google: string; ai: string; digital: string };
};

/**
 * Lightweight player: shows the thumbnail and only loads YouTube's player
 * (privacy-enhanced youtube-nocookie.com) after the visitor clicks Play.
 */
export function VideoPlayer({ id, title, thumbnail, playLabel }: { id: string; title: string; thumbnail?: string; playLabel: string }) {
  const [playing, setPlaying] = useState(false);
  if (playing) {
    return (
      <iframe
        className="absolute inset-0 h-full w-full"
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    );
  }
  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      className="group absolute inset-0 h-full w-full bg-[linear-gradient(135deg,#0b1a3f,#1f5cf0)]"
      aria-label={`${playLabel}: ${title}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- remote thumbnail, lazy loaded */}
      <img
        src={thumbnail || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
        alt=""
        loading="lazy"
        decoding="async"
        onError={(e) => {
          // If a thumbnail can't load, fall back to the branded gradient behind it.
          e.currentTarget.style.visibility = "hidden";
        }}
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
      />
      <span className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
      <span className="absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-[#0a1430] shadow-lg transition-transform group-hover:scale-110">
        <Play className="ml-0.5 size-6 fill-current" aria-hidden />
      </span>
    </button>
  );
}

export function VideoCard({ video, labels, dateLabel }: { video: Video; labels: VideoLabels; dateLabel: string }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
      <div className="relative aspect-video bg-black">
        <VideoPlayer id={video.id} title={video.title} thumbnail={video.thumbnail} playLabel={labels.play} />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs text-subtle">
          {labels.publishedOn} <time dateTime={video.publishedAt}>{dateLabel}</time>
        </p>
        <h3 className="mt-2 line-clamp-2 font-display text-base font-semibold leading-snug text-fg">{video.title}</h3>
        {video.description && <p className="mt-2 line-clamp-2 text-sm text-muted">{video.description}</p>}
        <a
          href={video.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto inline-flex items-center gap-2 pt-4 text-sm font-semibold text-fg hover:text-primary"
        >
          <BrandIcon name="youtube" className="size-4 text-[#FF0000]" />
          {labels.watchOnYouTube}
        </a>
      </div>
    </article>
  );
}

export function VideoBrowser({
  videos,
  labels,
  dates,
}: {
  videos: Video[];
  labels: VideoLabels;
  dates: Record<string, string>;
}) {
  const [cat, setCat] = useState<"all" | Video["category"]>("all");
  const shown = useMemo(() => (cat === "all" ? videos : videos.filter((v) => v.category === cat)), [cat, videos]);
  const counts = useMemo(() => {
    const c = { all: videos.length, google: 0, ai: 0, digital: 0 };
    videos.forEach((v) => c[v.category]++);
    return c;
  }, [videos]);

  return (
    <div>
      <div role="tablist" aria-label={labels.categories.all} className="mb-8 flex flex-wrap gap-2">
        {(["all", "google", "ai", "digital"] as const).filter((k) => k === "all" || counts[k] > 0).map((k) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={cat === k}
            onClick={() => setCat(k)}
            className={clsx(
              "rounded-full border px-4 py-2 text-sm font-medium transition-colors",
              cat === k ? "border-primary bg-primary text-primary-fg" : "border-line text-muted hover:border-primary hover:text-fg",
            )}
          >
            {labels.categories[k]} <span className="opacity-70">({counts[k]})</span>
          </button>
        ))}
      </div>
      {shown.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line-strong p-10 text-center text-muted">{labels.emptyCategory}</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" data-testid="video-grid">
          {shown.map((v) => (
            <VideoCard key={v.id} video={v} labels={labels} dateLabel={dates[v.id] ?? ""} />
          ))}
        </div>
      )}
    </div>
  );
}
