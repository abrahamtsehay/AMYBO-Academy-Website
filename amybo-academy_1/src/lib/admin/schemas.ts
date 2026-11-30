import { z } from "zod";
import { blogCategories, newsCategories, tutorialCategories } from "@/lib/content/taxonomy";

const slug = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Slug must be at least 3 characters.")
  .max(120, "Slug must be 120 characters or fewer.")
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens only (e.g. google-docs-basics).");

const optText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => v || null);

const list = z
  .string()
  .default("")
  .transform((v) =>
    v
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 20),
  );

const status = z.enum(["draft", "in_review", "published"]);


export const tutorialForm = z
  .object({
    id: z.string().uuid().optional().or(z.literal("").transform(() => undefined)),
    slug,
    category: z.enum(tutorialCategories.map((c) => c.id) as [string, ...string[]], { message: "Choose a category." }),
    level: z.enum(["beginner", "intermediate", "advanced"]),
    duration_minutes: z.coerce.number().int().min(1).max(600).optional().or(z.literal("").transform(() => undefined)),
    youtube_id: z
      .string()
      .trim()
      .transform((v) => extractYouTubeId(v))
      .refine((v) => v === null || /^[\w-]{11}$/.test(v), "Paste a YouTube video link or the 11-character video ID."),
    related_video_ids: list.transform((ids) => ids.map(extractYouTubeId).filter((v): v is string => !!v)),
    tags: list,
    featured: z.literal("on").optional().transform((v) => v === "on"),
    status,
    published_at: optText(40),
    image: optText(500),
    title_en: optText(200),
    title_am: optText(200),
    summary_en: optText(500),
    summary_am: optText(500),
    body_en: optText(50000),
    body_am: optText(50000),
  })
  .refine((d) => d.title_en || d.title_am, { message: "Add a title in at least one language.", path: ["title_en"] })
  .refine((d) => d.status !== "published" || d.body_en || d.body_am, {
    message: "A published tutorial needs content in at least one language.",
    path: ["body_en"],
  });

export const articleForm = z
  .object({
    id: z.string().uuid().optional().or(z.literal("").transform(() => undefined)),
    kind: z.enum(["blog", "news"]),
    slug,
    category: z.string().min(1, "Choose a category."),
    tags: list,
    featured: z.literal("on").optional().transform((v) => v === "on"),
    status,
    reviewed: z.literal("on").optional().transform((v) => v === "on"),
    published_at: optText(40),
    image: optText(500),
    image_alt_en: optText(200),
    image_alt_am: optText(200),
    author_name: z.string().trim().min(1).max(100).default("AMYBO Academy"),
    source_url: optText(500).refine((v) => v === null || /^https?:\/\//.test(v), "Source must be a full https:// link."),
    source_name: optText(120),
    title_en: optText(200),
    title_am: optText(200),
    excerpt_en: optText(500),
    excerpt_am: optText(500),
    body_en: optText(50000),
    body_am: optText(50000),
  })
  .refine((d) => d.title_en || d.title_am, { message: "Add a title in at least one language.", path: ["title_en"] })
  .refine((d) => (d.kind === "news" ? (newsCategories as readonly string[]).includes(d.category) : (blogCategories as readonly string[]).includes(d.category)), {
    message: "Choose a valid category.",
    path: ["category"],
  })
  .refine((d) => !(d.kind === "news" && d.status === "published" && !d.reviewed), {
    message: "News can only be published after you confirm it has been reviewed and its facts checked.",
    path: ["reviewed"],
  })
  .refine((d) => !(d.kind === "news" && d.status === "published" && !d.source_url), {
    message: "Published news needs a link to the original source.",
    path: ["source_url"],
  });

export function extractYouTubeId(input: string): string | null {
  const v = input.trim();
  if (!v) return null;
  if (/^[\w-]{11}$/.test(v)) return v;
  try {
    const u = new URL(v);
    if (u.hostname.endsWith("youtu.be")) return u.pathname.slice(1, 12) || null;
    if (u.searchParams.get("v")) return u.searchParams.get("v");
    const m = u.pathname.match(/\/(?:shorts|embed|live)\/([\w-]{11})/);
    return m?.[1] ?? v;
  } catch {
    return v;
  }
}

export type FormState = { ok: boolean; message?: string; errors?: Record<string, string>; id?: string };

export const issuesToErrors = (e: z.ZodError) => {
  const out: Record<string, string> = {};
  for (const i of e.issues) {
    const k = String(i.path[0] ?? "form");
    if (!out[k]) out[k] = i.message;
  }
  return out;
};

