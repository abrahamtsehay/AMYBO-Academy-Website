import "server-only";
import { unstable_cache } from "next/cache";
import { tutorials as localTutorials } from "@/content/tutorials";
import { blogPosts as localBlog, newsArticles as localNews } from "@/content/articles";
import { resources as localResources } from "@/content/resources";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createPublicClient } from "@/lib/supabase/server";
import type { Article, ArticleKind, Resource, Tutorial } from "./types";

/**
 * Content repository.
 * - With Supabase configured: published rows from the database (managed in /admin).
 * - Without it: the starter content in src/content/*.ts.
 * Results are cached and tagged "content"; admin edits revalidate that tag.
 */

const byDateDesc = <T extends { publishedAt: string }>(a: T, b: T) =>
  new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();

/* eslint-disable @typescript-eslint/no-explicit-any */
export function rowToTutorial(r: any): Tutorial {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title ?? {},
    summary: r.summary ?? {},
    body: r.body ?? {},
    category: r.category,
    level: r.level ?? "beginner",
    durationMinutes: r.duration_minutes ?? undefined,
    youtubeId: r.youtube_id,
    relatedVideoIds: r.related_video_ids ?? [],
    image: r.image,
    tags: r.tags ?? [],
    featured: r.featured ?? false,
    status: r.status,
    publishedAt: r.published_at ?? r.created_at,
    updatedAt: r.updated_at,
  };
}

export function rowToArticle(r: any): Article {
  return {
    id: r.id,
    kind: r.kind,
    slug: r.slug,
    title: r.title ?? {},
    excerpt: r.excerpt ?? {},
    body: r.body ?? {},
    category: r.category,
    tags: r.tags ?? [],
    image: r.image,
    imageAlt: r.image_alt ?? {},
    author: { name: r.author_name ?? "AMYBO Academy", role: r.author_role ?? undefined },
    sourceUrl: r.source_url,
    sourceName: r.source_name,
    featured: r.featured ?? false,
    status: r.status,
    publishedAt: r.published_at ?? r.created_at,
    updatedAt: r.updated_at,
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

/** Revalidate content at least hourly; admin edits revalidate the "content" tag instantly. */
export const CONTENT_REVALIDATE_SECONDS = 3600;

// unstable_cache only stores successful results: a failed query throws, so the
// next request retries instead of caching an empty list for an hour.
const cachedTutorials = unstable_cache(
  async (): Promise<Tutorial[]> => {
    const { data, error } = await createPublicClient()
      .from("tutorials")
      .select("*")
      .eq("status", "published")
      .order("published_at", { ascending: false });
    if (error || !data) throw new Error(error?.message ?? "no data");
    return data.map(rowToTutorial);
  },
  ["tutorials-v1"],
  { revalidate: CONTENT_REVALIDATE_SECONDS, tags: ["content", "tutorials"] },
);

export async function getTutorials(): Promise<Tutorial[]> {
  if (isSupabaseConfigured()) {
    try {
      return await cachedTutorials();
    } catch (err) {
      console.error("[content] tutorials query failed:", (err as Error).message);
      return [];
    }
  }
  return localTutorials.filter((t) => t.status === "published").sort(byDateDesc);
}

export async function getTutorial(slug: string) {
  const all = await getTutorials();
  return all.find((t) => t.slug === slug) ?? null;
}

const cachedArticles = unstable_cache(
  async (kind: ArticleKind): Promise<Article[]> => {
    const { data, error } = await createPublicClient()
      .from("articles")
      .select("*")
      .eq("kind", kind)
      .eq("status", "published")
      .order("published_at", { ascending: false });
    if (error || !data) throw new Error(error?.message ?? "no data");
    return data.map(rowToArticle);
  },
  ["articles-v1"],
  { revalidate: CONTENT_REVALIDATE_SECONDS, tags: ["content", "articles"] },
);

export async function getArticles(kind: ArticleKind): Promise<Article[]> {
  if (isSupabaseConfigured()) {
    try {
      return await cachedArticles(kind);
    } catch (err) {
      console.error(`[content] ${kind} query failed:`, (err as Error).message);
      return [];
    }
  }
  const local = kind === "blog" ? localBlog : localNews;
  return local.filter((a) => a.status === "published").sort(byDateDesc);
}

export async function getArticle(kind: ArticleKind, slug: string) {
  const all = await getArticles(kind);
  return all.find((a) => a.slug === slug) ?? null;
}

export async function getResources(): Promise<Resource[]> {
  return localResources;
}

export { related, readingMinutes } from "./utils";
