import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale, locales, t } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { getArticle, getArticles } from "@/lib/content/repository";
import { pageMetadata } from "@/lib/seo";
import { ArticleView } from "@/components/article-pages";

export async function generateStaticParams() {
  const all = await getArticles("blog");
  // Cache Components needs at least one entry; "_" renders the 404 page.
  const slugs = all.length ? all.map((a) => a.slug) : ["_"];
  return locales.flatMap((locale) => slugs.map((slug) => ({ locale, slug })));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/blog/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!hasLocale(locale)) return {};
  const a = await getArticle("blog", slug);
  if (!a) return {};
  return pageMetadata({
    locale,
    path: `/blog/${slug}`,
    title: t(a.title, locale),
    description: t(a.excerpt, locale),
    image: a.image,
    type: "article",
    publishedTime: a.publishedAt,
  });
}

export default async function Page({ params }: PageProps<"/[locale]/blog/[slug]">) {
  const { locale, slug } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const [article, all] = await Promise.all([getArticle("blog", slug), getArticles("blog")]);
  if (!article) notFound();
  return <ArticleView article={article} all={all} locale={locale} dict={dict} />;
}
