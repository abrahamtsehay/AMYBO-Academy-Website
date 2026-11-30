import { XMLParser } from "fast-xml-parser";
import { tutorialCategories } from "./content/taxonomy.ts";
import type { Video } from "./content/types.ts";

/** Card-friendly description: drops links and promo arrows, keeps the teaching text. */
export function cleanDescription(text: string): string {
  return text
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[👉🔥🚀]/gu, "")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !/\b(sale|% off|discount|promo code)\b/i.test(l))
    .join(" ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/** Assign a video to Google / AI / Digital skills from its title and description. */
export function categorizeVideo(title: string, description: string): Video["category"] {
  const text = `${title} ${description}`.toLowerCase();
  const score = { google: 0, ai: 0, digital: 0 };
  for (const cat of tutorialCategories) {
    for (const kw of cat.keywords) {
      if (text.includes(kw.toLowerCase())) score[cat.group] += kw.length > 4 ? 2 : 1;
    }
  }
  if (/\b(ai|a\.i\.)\b|ሰው ሰራሽ|አርቴፊሻል/.test(text)) score.ai += 2;
  if (/\bgoogle\b|ጎግል/.test(text)) score.google += 1;
  const best = (Object.entries(score) as [Video["category"], number][]).sort((a, b) => b[1] - a[1])[0];
  return best[1] > 0 ? best[0] : "digital";
}

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_" });

/** Parse the YouTube channel Atom feed. Exported for tests. */
export function parseYouTubeRss(xml: string): Video[] {
  const doc = parser.parse(xml);
  const entries = doc?.feed?.entry;
  const list = Array.isArray(entries) ? entries : entries ? [entries] : [];
  return list
    .map((e: Record<string, unknown>) => {
      const id = String(e["yt:videoId"] ?? "");
      const group = (e["media:group"] ?? {}) as Record<string, unknown>;
      const title = String(e.title ?? group["media:title"] ?? "");
      const description = String(group["media:description"] ?? "");
      const thumb = (group["media:thumbnail"] as Record<string, string> | undefined)?.["@_url"];
      return {
        id,
        title,
        description: cleanDescription(description),
        publishedAt: String(e.published ?? ""),
        thumbnail: thumb || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
        url: `https://www.youtube.com/watch?v=${id}`,
        category: categorizeVideo(title, description),
      } satisfies Video;
    })
    .filter((v) => /^[\w-]{11}$/.test(v.id));
}

