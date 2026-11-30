import "server-only";
import { t, type Locale } from "@/i18n/config";
import { getArticles, getResources, getTutorials } from "@/lib/content/repository";
import { categoryById } from "@/lib/content/taxonomy";
import { getChannelVideos } from "@/lib/youtube";

export type SearchType = "tutorial" | "video" | "blog" | "news" | "resource";
export type SearchHit = { type: SearchType; title: string; snippet: string; href: string; external?: boolean; score: number };

type Doc = { type: SearchType; title: string; snippet: string; href: string; external?: boolean; fields: [string, number][] };

const norm = (s: string | null | undefined) => (s ?? "").toLowerCase().normalize("NFC");
const strip = (md: string) => md.replace(/[#*_`>|\[\]()-]/g, " ").replace(/\s+/g, " ");

async function documents(locale: Locale): Promise<Doc[]> {
  const [tutorials, blog, news, resources, feed] = await Promise.all([
    getTutorials(),
    getArticles("blog"),
    getArticles("news"),
    getResources(),
    getChannelVideos(),
  ]);
  const docs: Doc[] = [];
  for (const x of tutorials) {
    const cat = categoryById(x.category);
    docs.push({
      type: "tutorial",
      title: t(x.title, locale),
      snippet: t(x.summary, locale),
      href: `/${locale}/tutorials/${x.slug}`,
      fields: [
        [`${x.title.en} ${x.title.am}`, 5],
        [`${cat?.label.en} ${cat?.label.am} ${x.tags.join(" ")}`, 3],
        [`${x.summary.en} ${x.summary.am}`, 2],
        [strip(`${x.body.en ?? ""} ${x.body.am ?? ""}`), 1],
      ],
    });
  }
  for (const a of [...blog, ...news]) {
    docs.push({
      type: a.kind,
      title: t(a.title, locale),
      snippet: t(a.excerpt, locale),
      href: `/${locale}/${a.kind}/${a.slug}`,
      fields: [
        [`${a.title.en} ${a.title.am}`, 5],
        [`${a.tags.join(" ")} ${a.category}`, 3],
        [`${a.excerpt.en} ${a.excerpt.am}`, 2],
        [strip(`${a.body.en ?? ""} ${a.body.am ?? ""}`), 1],
      ],
    });
  }
  for (const v of feed.videos) {
    docs.push({
      type: "video",
      title: v.title,
      snippet: v.description.slice(0, 180),
      href: v.url,
      external: true,
      fields: [
        [v.title, 5],
        [v.description, 1],
      ],
    });
  }
  for (const r of resources) {
    docs.push({
      type: "resource",
      title: t(r.title, locale),
      snippet: t(r.description, locale),
      href: r.url,
      external: true,
      fields: [
        [`${r.title.en} ${r.title.am}`, 5],
        [`${r.description.en} ${r.description.am} ${r.url}`, 2],
      ],
    });
  }
  return docs;
}

/** Every search term must appear somewhere; ranking weights titles over body text. */
export async function searchSite(query: string, locale: Locale): Promise<SearchHit[]> {
  const terms = norm(query).split(/\s+/).filter((x) => x.length > 0);
  if (!terms.length) return [];
  const docs = await documents(locale);
  const hits: SearchHit[] = [];
  for (const d of docs) {
    let score = 0;
    let all = true;
    for (const term of terms) {
      let termScore = 0;
      for (const [text, w] of d.fields) if (norm(text).includes(term)) termScore += w;
      if (!termScore) {
        all = false;
        break;
      }
      score += termScore;
    }
    if (all) hits.push({ type: d.type, title: d.title, snippet: d.snippet, href: d.href, external: d.external, score });
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, 50);
}
