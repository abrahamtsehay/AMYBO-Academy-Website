import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { getArticles, getTutorials } from "@/lib/content/repository";
import { site } from "@/lib/site";

const alternates = (path: string) => ({
  languages: Object.fromEntries(locales.map((l) => [l, `${site.url}/${l}${path}`])),
});

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [tutorials, blog, news] = await Promise.all([getTutorials(), getArticles("blog"), getArticles("news")]);
  const staticPaths = ["", "/about", "/tutorials", "/videos", "/news", "/blog", "/resources", "/contact"];
  const entries: MetadataRoute.Sitemap = [];
  for (const l of locales) {
    for (const p of staticPaths) {
      entries.push({ url: `${site.url}/${l}${p}`, changeFrequency: p === "" || p === "/videos" ? "daily" : "weekly", priority: p === "" ? 1 : 0.7, alternates: alternates(p) });
    }
    for (const x of tutorials) {
      const p = `/tutorials/${x.slug}`;
      entries.push({ url: `${site.url}/${l}${p}`, lastModified: x.updatedAt ?? x.publishedAt, priority: 0.8, alternates: alternates(p) });
    }
    for (const a of [...blog, ...news]) {
      const p = `/${a.kind}/${a.slug}`;
      entries.push({ url: `${site.url}/${l}${p}`, lastModified: a.updatedAt ?? a.publishedAt, priority: 0.6, alternates: alternates(p) });
    }
  }
  return entries;
}
