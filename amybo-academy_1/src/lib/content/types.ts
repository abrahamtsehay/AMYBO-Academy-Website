import type { LocalizedText } from "../../i18n/config.ts";
import type { BlogCategory, NewsCategory, ResourceCategory } from "./taxonomy.ts";

export type Level = "beginner" | "intermediate" | "advanced";
export type PublishStatus = "draft" | "in_review" | "published";

export type Tutorial = {
  id: string;
  slug: string;
  title: LocalizedText;
  summary: LocalizedText;
  /** Markdown body per language */
  body: LocalizedText;
  category: string;
  level: Level;
  durationMinutes?: number;
  /** Main YouTube video for this lesson (11-character video ID) */
  youtubeId?: string | null;
  relatedVideoIds?: string[];
  image?: string | null;
  tags: string[];
  featured?: boolean;
  status: PublishStatus;
  publishedAt: string;
  updatedAt?: string | null;
};

export type ArticleKind = "blog" | "news";

export type Article = {
  id: string;
  kind: ArticleKind;
  slug: string;
  title: LocalizedText;
  excerpt: LocalizedText;
  body: LocalizedText;
  category: BlogCategory | NewsCategory | string;
  tags: string[];
  image?: string | null;
  imageAlt?: LocalizedText;
  author: { name: string; role?: LocalizedText };
  /** News only: link to the original, primary source */
  sourceUrl?: string | null;
  sourceName?: string | null;
  featured?: boolean;
  status: PublishStatus;
  publishedAt: string;
  updatedAt?: string | null;
};

export type Resource = {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  url: string;
  category: ResourceCategory;
  free: boolean;
};

export type Video = {
  id: string;
  title: string;
  description: string;
  publishedAt: string;
  thumbnail: string;
  url: string;
  category: "google" | "ai" | "digital";
};
