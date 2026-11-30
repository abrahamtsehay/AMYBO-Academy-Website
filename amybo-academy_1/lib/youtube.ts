import "server-only";
import { unstable_cache } from "next/cache";
import { site } from "@/lib/site";
import { readFile } from "node:fs/promises";
import { categorizeVideo, cleanDescription, parseYouTubeRss } from "./youtube-parse";
import type { Video } from "@/lib/content/types";

/**
 * Automatic YouTube integration.
 *
 * Two sources, in order:
 * 1. YouTube Data API v3 (when YOUTUBE_API_KEY is set): up to 50 latest uploads
 *    with full descriptions. The key stays on the server — it is never sent to
 *    the browser.
 * 2. The channel's public RSS feed (no key needed): the 15 latest uploads.
 *
 * Results are cached (refreshed every 30 minutes in the background), so new
 * uploads appear on the site automatically without hitting YouTube on every visit.
 */

export type VideoFeed = { videos: Video[]; source: "api" | "rss" | "none"; error?: string };

const channelId = () => process.env.YOUTUBE_CHANNEL_ID || site.youtube.channelId;
const TIMEOUT_MS = 8000;

async function fromRss(): Promise<Video[]> {
  // Testing only: read a saved copy of the feed (never set this in production).
  if (process.env.YOUTUBE_FEED_FIXTURE) {
    return parseYouTubeRss(await readFile(process.env.YOUTUBE_FEED_FIXTURE, "utf8"));
  }
  // YOUTUBE_RSS_URL: testing only, to serve a saved feed over HTTP (works on Node and Workers).
  const url = process.env.YOUTUBE_RSS_URL || `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId()}`;
  const res = await fetch(url, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: { "user-agent": "AMYBO-Academy-Website/1.0" },
  });
  if (!res.ok) throw new Error(`RSS ${res.status}`);
  return parseYouTubeRss(await res.text());
}

async function fromDataApi(key: string): Promise<Video[]> {
  const base = "https://www.googleapis.com/youtube/v3";
  const ch = await fetch(`${base}/channels?part=contentDetails&id=${channelId()}&key=${key}`, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!ch.ok) throw new Error(`channels ${ch.status}`);
  const uploads = (await ch.json())?.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
  if (!uploads) throw new Error("uploads playlist not found");
  const pl = await fetch(`${base}/playlistItems?part=snippet&maxResults=50&playlistId=${uploads}&key=${key}`, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!pl.ok) throw new Error(`playlistItems ${pl.status}`);
  const items: Array<{ snippet: Record<string, any> }> = (await pl.json())?.items ?? []; // eslint-disable-line @typescript-eslint/no-explicit-any
  return items
    .map(({ snippet: s }) => {
      const id = s?.resourceId?.videoId as string;
      const t = s?.thumbnails ?? {};
      return {
        id,
        title: s.title as string,
        description: cleanDescription((s.description as string) ?? ""),
        publishedAt: (s.publishedAt as string) ?? "",
        thumbnail: (t.maxres ?? t.standard ?? t.high ?? t.medium ?? t.default)?.url ?? `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
        url: `https://www.youtube.com/watch?v=${id}`,
        category: categorizeVideo(s.title ?? "", s.description ?? ""),
      } satisfies Video;
    })
    .filter((v) => v.id && v.title !== "Private video" && v.title !== "Deleted video");
}

export const YOUTUBE_REVALIDATE_SECONDS = 1800;

// Only successful fetches are cached; on failure the error is thrown and the
// next request tries YouTube again.
const cachedFeed = unstable_cache(
  async (): Promise<VideoFeed> => {
    const key = process.env.YOUTUBE_API_KEY;
    if (key) {
      try {
        return { videos: await fromDataApi(key), source: "api" };
      } catch (err) {
        console.warn("[youtube] Data API failed, falling back to RSS:", (err as Error).message);
      }
    }
    return { videos: await fromRss(), source: "rss" };
  },
  ["youtube-feed-v1"],
  { revalidate: YOUTUBE_REVALIDATE_SECONDS, tags: ["youtube"] },
);

export async function getChannelVideos(): Promise<VideoFeed> {
  try {
    return await cachedFeed();
  } catch (err) {
    console.warn("[youtube] feed unavailable:", (err as Error).message);
    return { videos: [], source: "none", error: (err as Error).message };
  }
}
