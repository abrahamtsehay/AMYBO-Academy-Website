import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Eye, Target } from "lucide-react";
import { hasLocale, t } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { tutorialCategories, tutorialGroups } from "@/lib/content/taxonomy";
import { pageMetadata } from "@/lib/seo";
import { CommunitySection } from "@/components/sections";
import { PageHeader } from "@/components/ui";

export async function generateMetadata({ params }: PageProps<"/[locale]/about">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  const dict = getDictionary(locale);
  return pageMetadata({ locale, path: "/about", title: dict.about.title, description: dict.about.lead });
}

export default async function AboutPage({ params }: PageProps<"/[locale]/about">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const a = dict.about;

  return (
    <>
      <PageHeader title={a.title} intro={a.lead} />
      <div className="container-page grid gap-24 py-16">
        <section aria-labelledby="story" className="grid gap-8 lg:grid-cols-[1fr_1.6fr]">
          <h2 id="story" className="font-display text-3xl font-semibold tracking-tight text-fg">
            {a.storyTitle}
          </h2>
          <p className="max-w-[68ch] text-lg leading-relaxed text-muted">{a.story}</p>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          {[
            { icon: Target, title: a.missionTitle, body: a.mission },
            { icon: Eye, title: a.visionTitle, body: a.vision },
          ].map(({ icon: Icon, title, body }) => (
            <div key={title} className="rounded-3xl border border-line bg-surface p-8">
              <Icon className="size-7 text-primary" aria-hidden />
              <h2 className="mt-5 font-display text-2xl font-semibold text-fg">{title}</h2>
              <p className="mt-3 text-lg text-muted">{body}</p>
            </div>
          ))}
        </section>

        <section aria-labelledby="approach">
          <h2 id="approach" className="font-display text-3xl font-semibold tracking-tight text-fg">
            {a.approachTitle}
          </h2>
          {/* A real sequence: watch → practise → apply → ask */}
          <ol className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {a.approach.map((step, i) => (
              <li key={step.title} className="bg-surface p-6">
                <span className="font-display text-sm font-semibold text-primary">{i + 1}</span>
                <h3 className="mt-2 font-display text-lg font-semibold text-fg">{step.title}</h3>
                <p className="mt-2 text-sm text-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="areas">
          <h2 id="areas" className="font-display text-3xl font-semibold tracking-tight text-fg">
            {a.areasTitle}
          </h2>
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {tutorialGroups.map((g) => (
              <div key={g}>
                <h3 className="font-display text-lg font-semibold text-fg">{dict.tutorials.groups[g]}</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {tutorialCategories
                    .filter((c) => c.group === g)
                    .map((c) => (
                      <li key={c.id}>
                        <Link
                          href={`/${locale}/tutorials#${c.id}`}
                          className="inline-block rounded-full border border-line px-3 py-1 text-sm text-muted hover:border-primary hover:text-fg"
                        >
                          {t(c.label, locale)}
                        </Link>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="commitment" className="rounded-3xl bg-[linear-gradient(120deg,#071232,#0d2a6b)] p-8 text-white sm:p-12">
          <h2 id="commitment" className="font-display text-3xl font-semibold">
            {a.commitmentTitle}
          </h2>
          <p className="mt-4 max-w-3xl text-lg text-white/80">{a.commitment}</p>
        </section>

        <CommunitySection dict={dict} />
      </div>
    </>
  );
}
