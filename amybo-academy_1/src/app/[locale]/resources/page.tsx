import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { getResources } from "@/lib/content/repository";
import { resourceCategories } from "@/lib/content/taxonomy";
import { pageMetadata } from "@/lib/seo";
import { ResourceLink } from "@/components/cards";
import { PageHeader } from "@/components/ui";

export async function generateMetadata({ params }: PageProps<"/[locale]/resources">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  const dict = getDictionary(locale);
  return pageMetadata({ locale, path: "/resources", title: dict.resources.title, description: dict.resources.intro });
}

export default async function ResourcesPage({ params }: PageProps<"/[locale]/resources">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const resources = await getResources();

  return (
    <>
      <PageHeader title={dict.resources.title} intro={dict.resources.intro}>
        <nav aria-label={dict.common.category} className="mt-8 flex flex-wrap gap-2">
          {resourceCategories.map((c) => (
            <a key={c} href={`#${c}`} className="rounded-full border border-line bg-surface/60 px-3 py-1 text-sm text-muted hover:border-primary hover:text-fg">
              {dict.resources.categories[c]}
            </a>
          ))}
        </nav>
      </PageHeader>
      <div className="container-page grid gap-14 py-12">
        {resourceCategories.map((c) => {
          const items = resources.filter((r) => r.category === c);
          if (!items.length) return null;
          return (
            <section key={c} id={c} aria-labelledby={`h-${c}`} className="scroll-mt-24">
              <h2 id={`h-${c}`} className="mb-5 font-display text-2xl font-semibold text-fg">
                {dict.resources.categories[c]}
              </h2>
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((r) => (
                  <ResourceLink key={r.id} resource={r} locale={locale} dict={dict} />
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
