import Link from "next/link";
import { locale as rootLocale } from "next/root-params";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n";

export default async function NotFound() {
  const raw = await rootLocale();
  const locale = hasLocale(raw) ? raw : "en";
  const dict = getDictionary(locale);
  return (
    <div className="container-page grid min-h-[60vh] place-items-center py-24 text-center">
      <div>
        <p aria-hidden className="font-ethiopic text-8xl font-bold text-primary/30">፬፻፬</p>
        <h1 className="mt-4 font-display text-4xl font-semibold text-fg">{dict.notFound.title}</h1>
        <p className="mt-3 text-muted">{dict.notFound.body}</p>
        <Link href={`/${locale}`} className="mt-8 inline-flex h-11 items-center rounded-full bg-primary px-6 font-semibold text-primary-fg">
          {dict.notFound.home}
        </Link>
      </div>
    </div>
  );
}
