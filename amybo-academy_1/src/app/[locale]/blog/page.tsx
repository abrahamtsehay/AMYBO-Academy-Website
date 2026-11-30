import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { getArticles } from "@/lib/content/repository";
import { pageMetadata } from "@/lib/seo";
import { ArticleIndex } from "@/components/article-pages";

export async function generateMetadata({ params }: PageProps<"/[locale]/blog">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  const dict = getDictionary(locale);
  return pageMetadata({ locale, path: "/blog", title: dict.blog.title, description: dict.blog.intro });
}

export default async function Page({ params }: PageProps<"/[locale]/blog">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const articles = await getArticles("blog");
  return <ArticleIndex kind="blog" articles={articles} locale={locale} dict={dict} />;
}
