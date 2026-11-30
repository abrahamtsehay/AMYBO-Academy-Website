"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import clsx from "clsx";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { contactCategories, contactSchema, fieldErrors, type ContactField, type ContactResult } from "@/lib/contact";

type Status = { kind: "idle" | "sending" } | { kind: "success" } | { kind: "error"; code: keyof Dictionary["contact"]["status"] };

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

export function ContactForm({ locale, copy }: { locale: Locale; copy: Dictionary["contact"] }) {
  const [errors, setErrors] = useState<Partial<Record<ContactField, string>>>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const startedAt = useRef<number>(0);
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const msg = (code?: string) => (code ? copy.validation[code as keyof typeof copy.validation] ?? code : undefined);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = {
      name: String(fd.get("name") ?? ""),
      email: String(fd.get("email") ?? ""),
      category: String(fd.get("category") ?? ""),
      subject: String(fd.get("subject") ?? ""),
      message: String(fd.get("message") ?? ""),
      locale,
    };
    const parsed = contactSchema.safeParse(data);
    if (!parsed.success) {
      const fe = fieldErrors(parsed.error);
      setErrors(fe);
      setStatus({ kind: "error", code: "invalid" });
      const first = Object.keys(fe)[0];
      if (first) (formRef.current?.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }
    setErrors({});
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          company: String(fd.get("company") ?? ""),
          startedAt: startedAt.current,
          turnstileToken: fd.get("cf-turnstile-response") ?? undefined,
        }),
      });
      const result = (await res.json().catch(() => ({ ok: false, code: "error" }))) as ContactResult;
      if (result.ok) {
        setStatus({ kind: "success" });
        formRef.current?.reset();
        startedAt.current = Date.now();
      } else {
        if (result.code === "invalid") setErrors(result.fields);
        setStatus({ kind: "error", code: result.code });
      }
    } catch {
      setStatus({ kind: "error", code: "error" });
    }
    requestAnimationFrame(() => statusRef.current?.focus());
  }

  const input =
    "mt-2 block w-full rounded-xl border bg-surface px-4 py-3 text-fg placeholder:text-subtle focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25";
  const field = (name: ContactField, label: string, el: React.ReactNode) => (
    <div>
      <label htmlFor={`f-${name}`} className="text-sm font-semibold text-fg">
        {label} <span className="font-normal text-subtle">({copy.form.required})</span>
      </label>
      {el}
      {errors[name] && (
        <p id={`e-${name}`} className="mt-1.5 flex items-center gap-1.5 text-sm text-danger">
          <AlertCircle className="size-4 shrink-0" aria-hidden /> {msg(errors[name])}
        </p>
      )}
    </div>
  );
  const aria = (name: ContactField) => ({
    id: `f-${name}`,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `e-${name}` : undefined,
  });
  const borderFor = (name: ContactField) => (errors[name] ? "border-danger" : "border-line-strong");

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="grid gap-5" data-testid="contact-form">
      {TURNSTILE_SITE_KEY && <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer />}
      <div className="grid gap-5 sm:grid-cols-2">
        {field("name", copy.form.name, <input {...aria("name")} autoComplete="name" maxLength={100} className={clsx(input, borderFor("name"))} />)}
        {field("email", copy.form.email, <input {...aria("email")} type="email" autoComplete="email" inputMode="email" maxLength={200} className={clsx(input, borderFor("email"))} />)}
      </div>
      {field(
        "category",
        copy.form.category,
        <select {...aria("category")} defaultValue="general" className={clsx(input, borderFor("category"))}>
          {contactCategories.map((c) => (
            <option key={c} value={c}>
              {copy.form.categories[c]}
            </option>
          ))}
        </select>,
      )}
      {field("subject", copy.form.subject, <input {...aria("subject")} maxLength={150} className={clsx(input, borderFor("subject"))} />)}
      {field(
        "message",
        copy.form.message,
        <textarea {...aria("message")} rows={6} maxLength={5000} placeholder={copy.form.placeholderMessage} className={clsx(input, "resize-y", borderFor("message"))} />,
      )}

      {/* Honeypot — hidden from people and assistive tech */}
      <div aria-hidden="true" className="absolute left-[-10000px] top-auto h-px w-px overflow-hidden">
        <label>
          Company
          <input name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {TURNSTILE_SITE_KEY && <div className="cf-turnstile" data-sitekey={TURNSTILE_SITE_KEY} data-language={locale} />}

      <div ref={statusRef} tabIndex={-1} aria-live="polite" className="outline-none">
        {status.kind === "success" && (
          <p role="status" className="flex items-start gap-2 rounded-xl border border-success/40 bg-success/10 px-4 py-3 text-sm text-fg" data-testid="contact-success">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden /> {copy.status.success}
          </p>
        )}
        {status.kind === "error" && (
          <p role="alert" className="flex items-start gap-2 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-fg" data-testid="contact-error">
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden /> {copy.status[status.code]}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={status.kind === "sending"}
          className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 font-semibold text-primary-fg hover:bg-primary-strong disabled:opacity-60"
        >
          {status.kind === "sending" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Send className="size-4" aria-hidden />}
          {status.kind === "sending" ? copy.form.sending : copy.form.send}
        </button>
        <p className="text-sm text-subtle">{copy.privacy}</p>
      </div>
    </form>
  );
}
