"use client";

import { useActionState, useState, type ReactNode } from "react";
import clsx from "clsx";
import { Loader2, Save } from "lucide-react";
import { saveArticle, saveTutorial } from "@/app/admin/actions";
import type { FormState } from "@/lib/admin/schemas";

export type EditorType = "tutorials" | "news" | "blog";
type Row = Record<string, any> | null; // eslint-disable-line @typescript-eslint/no-explicit-any

const input =
  "mt-1.5 block w-full rounded-lg border border-line-strong bg-bg px-3 py-2 text-fg placeholder:text-subtle focus:border-primary focus:outline-none";

function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <label className="block text-sm font-medium text-fg">
      {label}
      {children}
      {hint && !error && <span className="mt-1 block text-xs font-normal text-subtle">{hint}</span>}
      {error && <span className="mt-1 block text-xs font-normal text-danger">{error}</span>}
    </label>
  );
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);

export function ContentEditor({ type, row, categories }: { type: EditorType; row: Row; categories: { value: string; label: string }[] }) {
  const isTutorial = type === "tutorials";
  const [state, action, pending] = useActionState<FormState, FormData>(isTutorial ? saveTutorial : saveArticle, { ok: false });
  const [lang, setLang] = useState<"en" | "am">("en");
  const [slug, setSlug] = useState<string>(row?.slug ?? "");
  const [status, setStatus] = useState<string>(row?.status ?? "draft");
  const e = state.errors ?? {};
  const textKey = isTutorial ? "summary" : "excerpt";

  return (
    <form action={action} className="mt-6 grid gap-8 xl:grid-cols-[minmax(0,1fr)_320px]" encType="multipart/form-data">
      <input type="hidden" name="id" value={row?.id ?? state.id ?? ""} />
      {!isTutorial && <input type="hidden" name="kind" value={type} />}

      {/* Main content, one language at a time */}
      <div className="grid content-start gap-5">
        <div role="tablist" aria-label="Language" className="flex gap-2">
          {(["en", "am"] as const).map((l) => (
            <button
              key={l}
              type="button"
              role="tab"
              aria-selected={lang === l}
              onClick={() => setLang(l)}
              className={clsx(
                "rounded-full border px-4 py-1.5 text-sm font-semibold",
                lang === l ? "border-primary bg-primary text-primary-fg" : "border-line text-muted",
              )}
            >
              {l === "en" ? "English" : "አማርኛ (Amharic)"}
            </button>
          ))}
        </div>
        {(["en", "am"] as const).map((l) => (
          <div key={l} hidden={lang !== l} className="grid gap-5" lang={l}>
            <Field label={`Title (${l.toUpperCase()})`} error={e[`title_${l}`]}>
              <input
                name={`title_${l}`}
                defaultValue={row?.title?.[l] ?? ""}
                maxLength={200}
                className={input}
                onBlur={(ev) => !slug && l === "en" && setSlug(slugify(ev.target.value))}
              />
            </Field>
            <Field label={`${isTutorial ? "Summary" : "Excerpt"} (${l.toUpperCase()})`} hint="One or two sentences shown on cards and in search results." error={e[`${textKey}_${l}`]}>
              <textarea name={`${textKey}_${l}`} defaultValue={row?.[textKey]?.[l] ?? ""} rows={3} maxLength={500} className={input} />
            </Field>
            <Field
              label={`Content (${l.toUpperCase()}) — Markdown`}
              hint="Use ## for headings, **bold**, - for bullet lists, 1. for numbered steps. Leave empty if this language isn’t ready."
              error={e[`body_${l}`]}
            >
              <textarea name={`body_${l}`} defaultValue={row?.body?.[l] ?? ""} rows={22} className={clsx(input, "font-mono text-[13px] leading-relaxed")} />
            </Field>
            {!isTutorial && (
              <Field label={`Image description for screen readers (${l.toUpperCase()})`}>
                <input name={`image_alt_${l}`} defaultValue={row?.image_alt?.[l] ?? ""} maxLength={200} className={input} />
              </Field>
            )}
          </div>
        ))}
      </div>

      {/* Settings */}
      <aside className="grid content-start gap-5 rounded-2xl border border-line bg-surface p-5">
        <Field label="Status" error={e.status}>
          <select name="status" value={status} onChange={(ev) => setStatus(ev.target.value)} className={input}>
            <option value="draft">Draft (hidden)</option>
            <option value="in_review">In review (hidden)</option>
            <option value="published">Published (visible)</option>
          </select>
        </Field>

        {type === "news" && (
          <div className={clsx("rounded-lg border p-3 text-sm", e.reviewed ? "border-danger" : "border-line")}>
            <label className="flex items-start gap-2 text-fg">
              <input type="checkbox" name="reviewed" defaultChecked={!!row?.reviewed_at} className="mt-1" />
              <span>Reviewed and fact-checked against the original source</span>
            </label>
            {e.reviewed && <p className="mt-2 text-xs text-danger">{e.reviewed}</p>}
          </div>
        )}

        <Field label="URL slug" hint={`/${type}/${slug || "your-slug"}`} error={e.slug}>
          <input name="slug" value={slug} onChange={(ev) => setSlug(ev.target.value)} required className={input} />
        </Field>
        <Field label="Category" error={e.category}>
          <select name="category" defaultValue={row?.category ?? categories[0]?.value} className={input}>
            {categories.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Tags" hint="Comma separated, e.g. gemini, beginner" error={e.tags}>
          <input name="tags" defaultValue={(row?.tags ?? []).join(", ")} className={input} />
        </Field>

        {isTutorial && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Level">
                <select name="level" defaultValue={row?.level ?? "beginner"} className={input}>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </Field>
              <Field label="Minutes" error={e.duration_minutes}>
                <input name="duration_minutes" type="number" min={1} max={600} defaultValue={row?.duration_minutes ?? ""} className={input} />
              </Field>
            </div>
            <Field label="YouTube video" hint="Paste the video link — it plays at the top of the tutorial." error={e.youtube_id}>
              <input name="youtube_id" defaultValue={row?.youtube_id ?? ""} placeholder="https://youtu.be/…" className={input} />
            </Field>
            <Field label="More related videos" hint="Links or IDs, comma separated" error={e.related_video_ids}>
              <input name="related_video_ids" defaultValue={(row?.related_video_ids ?? []).join(", ")} className={input} />
            </Field>
          </>
        )}

        {!isTutorial && (
          <Field label="Author" error={e.author_name}>
            <input name="author_name" defaultValue={row?.author_name ?? "AMYBO Academy"} className={input} />
          </Field>
        )}
        {type === "news" && (
          <>
            <Field label="Original source link" hint="Required to publish news" error={e.source_url}>
              <input name="source_url" type="url" defaultValue={row?.source_url ?? ""} placeholder="https://" className={input} />
            </Field>
            <Field label="Source name" hint="e.g. Google Blog">
              <input name="source_name" defaultValue={row?.source_name ?? ""} className={input} />
            </Field>
          </>
        )}

        <Field label="Featured image" hint="Upload (JPG/PNG/WebP, max 5 MB) or paste an image URL." error={e.image}>
          <input name="imageFile" type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" className="mt-1.5 block w-full text-sm text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-surface-2 file:px-3 file:py-2 file:text-fg" />
          <input name="image" defaultValue={row?.image ?? ""} placeholder="https://…" className={input} />
        </Field>

        <label className="flex items-center gap-2 text-sm text-fg">
          <input type="checkbox" name="featured" defaultChecked={!!row?.featured} /> Feature on the homepage
        </label>
        <input type="hidden" name="published_at" value={row?.published_at ?? ""} />

        {state.message && (
          <p role="status" className={clsx("rounded-lg px-3 py-2 text-sm", state.ok ? "bg-success/10 text-fg" : "bg-danger/10 text-fg")}>
            {state.message}
          </p>
        )}
        <button
          disabled={pending}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary font-semibold text-primary-fg hover:bg-primary-strong disabled:opacity-60"
        >
          {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Save className="size-4" aria-hidden />}
          {status === "published" ? "Save and publish" : "Save draft"}
        </button>
      </aside>
    </form>
  );
}
