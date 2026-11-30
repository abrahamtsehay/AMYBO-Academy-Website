"use client";

import { useState } from "react";
import { Check, Link2 } from "lucide-react";
import { BrandIcon } from "./icons";

export function ShareButtons({
  url,
  title,
  labels,
}: {
  url: string;
  title: string;
  labels: { share: string; copyLink: string; linkCopied: string };
}) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const tt = encodeURIComponent(title);
  const targets = [
    { name: "facebook" as const, label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { name: "telegram" as const, label: "Telegram", href: `https://t.me/share/url?url=${u}&text=${tt}` },
    { name: "whatsapp" as const, label: "WhatsApp", href: `https://wa.me/?text=${tt}%20${u}` },
  ];
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };
  const cls =
    "grid size-10 place-items-center rounded-full border border-line text-muted transition-colors hover:border-primary hover:text-fg";
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-sm font-semibold text-fg">{labels.share}</span>
      {targets.map((t) => (
        <a key={t.name} href={t.href} target="_blank" rel="noopener noreferrer" aria-label={`${labels.share}: ${t.label}`} className={cls}>
          <BrandIcon name={t.name} className="size-4" />
        </a>
      ))}
      <button type="button" onClick={copy} aria-label={copied ? labels.linkCopied : labels.copyLink} className={cls}>
        {copied ? <Check className="size-4 text-success" aria-hidden /> : <Link2 className="size-4" aria-hidden />}
      </button>
      <span aria-live="polite" className="sr-only">
        {copied ? labels.linkCopied : ""}
      </span>
    </div>
  );
}
