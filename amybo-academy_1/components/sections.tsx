import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Languages } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { site, type SocialKey } from "@/lib/site";
import { BrandIcon } from "./icons";
import { ExternalButton } from "./ui";

export function CommunitySection({ dict, headingLevel = "h2" }: { dict: Dictionary; headingLevel?: "h1" | "h2" }) {
  const H = headingLevel;
  const primary: SocialKey[] = ["whatsapp", "telegram"];
  const secondary: SocialKey[] = ["youtube", "tiktok", "facebook"];
  return (
    <section aria-labelledby="community-title" className="relative overflow-hidden rounded-3xl border border-line bg-surface p-6 sm:p-10">
      <div aria-hidden className="pointer-events-none absolute -left-20 -top-20 size-72 rounded-full bg-primary/15 blur-3xl" />
      <div className="relative grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
        <div>
          <H id="community-title" className="font-display text-3xl font-semibold tracking-tight text-fg">
            {dict.home.communityTitle}
          </H>
          <p className="mt-3 max-w-md text-muted">{dict.home.communityBody}</p>
          <ul className="mt-6 flex flex-wrap gap-3">
            {secondary.map((k) => (
              <li key={k}>
                <a
                  href={k === "youtube" ? site.youtube.subscribeUrl : site.social[k]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-line px-4 text-sm font-medium text-fg transition-colors hover:border-primary"
                >
                  <BrandIcon name={k} className="size-4" colored={k !== "tiktok"} />
                  {dict.community[k].cta}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2">
          {primary.map((k) => (
            <li key={k}>
              <a
                href={site.social[k]}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col rounded-2xl border border-line bg-bg p-6 transition-colors hover:border-primary"
              >
                <span
                  className="grid size-12 place-items-center rounded-xl text-white"
                  style={{ background: k === "whatsapp" ? "#25D366" : "#26A5E4" }}
                >
                  <BrandIcon name={k} className="size-6" />
                </span>
                <span className="mt-5 font-display text-lg font-semibold text-fg">{dict.community[k].name}</span>
                <span className="mt-1 text-sm text-muted">{dict.community[k].body}</span>
                <span className="mt-5 text-sm font-semibold text-primary group-hover:underline">{dict.community[k].cta}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function SubscribeBand({ dict }: { dict: Dictionary }) {
  return (
    <section
      aria-labelledby="subscribe-title"
      className="relative overflow-hidden rounded-3xl bg-[linear-gradient(120deg,#071232,#0d2a6b_55%,#1f5cf0)] p-8 text-white sm:p-12"
    >
      <span aria-hidden className="pointer-events-none absolute -bottom-16 right-6 select-none font-ethiopic text-[14rem] font-bold leading-none text-white/[0.06]">
        ቪ
      </span>
      <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          <h2 id="subscribe-title" className="font-display text-3xl font-semibold tracking-tight">
            {dict.home.subscribeTitle}
          </h2>
          <p className="mt-3 text-white/80">{dict.home.subscribeBody}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <ExternalButton href={site.youtube.subscribeUrl} variant="youtube" size="lg">
            <BrandIcon name="youtube" className="size-5" /> {dict.common.subscribeToAmybo}
          </ExternalButton>
          <a
            href={site.youtube.channelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-13 items-center rounded-full border border-white/30 px-6 font-semibold text-white hover:bg-white/10"
          >
            {dict.common.watchOnYouTube}
          </a>
        </div>
      </div>
    </section>
  );
}

export function TranslationNotice({ show, locale, dict }: { show: boolean; locale: Locale; dict: Dictionary }) {
  if (!show) return null;
  return (
    <p
      role="note"
      className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200"
    >
      <Languages className="mt-0.5 size-4 shrink-0" aria-hidden />
      {locale === "am" ? dict.common.translationMissing : dict.common.translationMissingAm}
    </p>
  );
}

export function Markdown({ children, lang }: { children: string; lang?: string }) {
  return (
    <div className="prose-amybo" lang={lang}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) => {
            const external = href?.startsWith("http");
            return (
              <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                {children}
              </a>
            );
          },
          img: ({ src, alt }) =>
            // eslint-disable-next-line @next/next/no-img-element
            typeof src === "string" ? <img src={src} alt={alt ?? ""} loading="lazy" decoding="async" className="rounded-xl" /> : null,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
