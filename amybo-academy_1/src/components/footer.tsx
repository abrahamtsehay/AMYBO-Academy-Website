import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { site, type SocialKey } from "@/lib/site";
import { AmyboMark, BrandIcon } from "./icons";

const socialOrder: SocialKey[] = ["youtube", "tiktok", "facebook", "whatsapp", "telegram"];

export function SocialLinks({ dict, className = "" }: { dict: Dictionary; className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`}>
      {socialOrder.map((k) => (
        <li key={k}>
          <a
            href={site.social[k]}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${dict.community[k].name} (${dict.common.externalLink})`}
            className="grid size-10 place-items-center rounded-full border border-line text-muted transition-colors hover:border-primary hover:text-fg"
          >
            <BrandIcon name={k} className="size-[18px]" />
          </a>
        </li>
      ))}
    </ul>
  );
}

export function Footer({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const l = (p: string) => `/${locale}${p}`;
  const year = 2026; // static so the footer can be prerendered; update yearly or via build
  const cols = [
    {
      title: dict.footer.explore,
      links: [
        [dict.nav.home, l("")],
        [dict.nav.about, l("/about")],
        [dict.nav.videos, l("/videos")],
        [dict.nav.contact, l("/contact")],
      ],
    },
    {
      title: dict.footer.learn,
      links: [
        [dict.nav.tutorials, l("/tutorials")],
        [dict.nav.news, l("/news")],
        [dict.nav.blog, l("/blog")],
        [dict.nav.resources, l("/resources")],
      ],
    },
  ];
  return (
    <footer className="mt-24 border-t border-line bg-elevated">
      <div className="container-page grid gap-12 py-14 md:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
        <div>
          <Link href={l("")} className="flex items-center gap-2.5">
            <AmyboMark className="size-9" />
            <span className="font-display text-lg font-semibold text-fg">AMYBO Academy</span>
          </Link>
          <p className="mt-4 max-w-xs text-sm text-muted">{dict.footer.about}</p>
          <p className="mt-3 text-sm font-medium text-fg" lang="am">
            ጎግልና ሰው ሰራሽ አስተውሎትን በአማርኛ እንማር።
          </p>
        </div>
        {cols.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2 className="text-sm font-semibold text-fg">{c.title}</h2>
            <ul className="mt-4 grid gap-2.5 text-sm">
              {c.links.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="text-muted hover:text-fg">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div>
          <h2 className="text-sm font-semibold text-fg">{dict.footer.connect}</h2>
          <SocialLinks dict={dict} className="mt-4" />
          <Link href={l("/contact")} className="mt-5 inline-block text-sm font-medium text-primary hover:underline">
            {dict.footer.contactUs}
          </Link>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-page flex flex-col gap-2 py-6 text-xs text-subtle sm:flex-row sm:justify-between">
          <p>
            © {year} {site.name}. {dict.footer.rights}
          </p>
          <p>{dict.meta.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
