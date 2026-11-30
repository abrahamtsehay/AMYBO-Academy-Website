import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale, t } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { getTutorials } from "@/lib/content/repository";
import { categoryById, tutorialCategories, tutorialGroups } from "@/lib/content/taxonomy";
import { filterLabelsFor } from "@/lib/labels";
import { pageMetadata } from "@/lib/seo";
import { TutorialCard } from "@/components/cards";
import { Filterable } from "@/components/filterable";
import { PageHeader } from "@/components/ui";

export async function generateMetadata({ params }: PageProps<"/[locale]/tutorials">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  const dict = getDictionary(locale);
  return pageMetadata({ locale, path: "/tutorials", title: dict.tutorials.title, description: dict.tutorials.intro });
}

export default async function TutorialsPage({ params }: PageProps<"/[locale]/tutorials">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const tutorials = await getTutorials();

  const entries = tutorials.map((tu) => {
    const cat = categoryById(tu.category);
    return {
      id: tu.id,
      filter: tu.category,
      group: cat?.group,
      text: [tu.title.en, tu.title.am, tu.summary.en, tu.summary.am, cat?.label.en, cat?.label.am, ...tu.tags].join(" "),
      node: <TutorialCard tutorial={tu} locale={locale} dict={dict} />,
    };
  });

  return (
    <>
      <PageHeader title={dict.tutorials.title} intro={dict.tutorials.intro}>
        <p className="mt-6 text-sm text-subtle">
          {tutorials.length} {dict.tutorials.count}
        </p>
      </PageHeader>
      <div className="container-page py-12">
        <Filterable
          entries={entries}
          groups={tutorialGroups.map((g) => ({ id: g, label: dict.tutorials.groups[g] }))}
          options={tutorialCategories.map((c) => ({ value: c.id, label: t(c.label, locale), group: c.group }))}
          labels={{ ...filterLabelsFor(dict, dict.tutorials.searchLabel), empty: dict.tutorials.empty }}
        />
      </div>
    </>
  );
}
