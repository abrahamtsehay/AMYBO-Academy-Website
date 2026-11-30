import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { pageMetadata } from "@/lib/seo";
import { site, type SocialKey } from "@/lib/site";
import { ContactForm } from "@/components/contact-form";
import { BrandIcon } from "@/components/icons";
import { PageHeader } from "@/components/ui";

export async function generateMetadata({ params }: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  const dict = getDictionary(locale);
  return pageMetadata({ locale, path: "/contact", title: dict.contact.title, description: dict.contact.intro });
}

export default async function ContactPage({ params }: PageProps<"/[locale]/contact">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const channels: SocialKey[] = ["telegram", "whatsapp", "youtube", "tiktok", "facebook"];

  return (
    <>
      <PageHeader title={dict.contact.title} intro={dict.contact.intro} />
      <div className="container-page grid gap-12 py-12 lg:grid-cols-[1.5fr_1fr]">
        <div className="rounded-3xl border border-line bg-elevated p-6 sm:p-8">
          <ContactForm locale={locale} copy={dict.contact} />
        </div>
        <aside>
          <h2 className="font-display text-xl font-semibold text-fg">{dict.contact.otherWays}</h2>
          <ul className="mt-5 grid gap-3">
            {channels.map((k) => (
              <li key={k}>
                <a
                  href={site.social[k]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-primary"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-2 text-fg">
                    <BrandIcon name={k} className="size-5" colored={k !== "tiktok"} />
                  </span>
                  <span>
                    <span className="block font-semibold text-fg">{dict.community[k].name}</span>
                    <span className="block text-sm text-muted">{dict.community[k].body}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </>
  );
}
