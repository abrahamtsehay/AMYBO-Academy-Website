"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import clsx from "clsx";
import { Search, X } from "lucide-react";

export type FilterEntry = { id: string; filter: string; group?: string; text: string; node: ReactNode };
export type FilterOption = { value: string; label: string; group?: string };

const norm = (s: string) => s.toLowerCase().normalize("NFC");

/**
 * Client-side filter + search over server-rendered cards.
 * Cards are rendered on the server (for SEO and speed); this only shows/hides them.
 */
export function Filterable({
  entries,
  options,
  groups,
  labels,
  gridClassName = "grid gap-6 sm:grid-cols-2 lg:grid-cols-3",
  initialFilter = "all",
}: {
  entries: FilterEntry[];
  options: FilterOption[];
  groups?: { id: string; label: string }[];
  labels: { all: string; search: string; placeholder: string; empty: string; clear: string; results: string };
  gridClassName?: string;
  initialFilter?: string;
}) {
  const [filter, setFilter] = useState(initialFilter);
  const [q, setQ] = useState("");

  // Deep links such as /tutorials#google-gemini preselect a category.
  useEffect(() => {
    const apply = () => {
      const h = decodeURIComponent(window.location.hash.slice(1));
      if (h && (options.some((o) => o.value === h) || groups?.some((g) => g.id === h))) setFilter(h);
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, [options, groups]);

  const shown = useMemo(() => {
    const terms = norm(q).split(/\s+/).filter(Boolean);
    return entries.filter((e) => {
      const inFilter = filter === "all" || e.filter === filter || e.group === filter;
      const text = norm(e.text);
      return inFilter && terms.every((t) => text.includes(t));
    });
  }, [entries, filter, q]);

  const chip = (value: string, label: string, strong = false) => (
    <button
      key={value}
      type="button"
      aria-pressed={filter === value}
      onClick={() => setFilter(value)}
      className={clsx(
        "rounded-full border px-3.5 py-1.5 text-sm transition-colors",
        strong && "font-semibold",
        filter === value ? "border-primary bg-primary text-primary-fg" : "border-line text-muted hover:border-primary hover:text-fg",
      )}
    >
      {label}
    </button>
  );

  return (
    <div>
      <div className="mb-8 grid gap-5">
        <label className="relative block max-w-xl">
          <span className="sr-only">{labels.search}</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-subtle" aria-hidden />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={labels.placeholder}
            className="h-12 w-full rounded-full border border-line-strong bg-surface pl-11 pr-4 text-fg placeholder:text-subtle focus:border-primary focus:outline-none"
          />
        </label>
        {groups ? (
          <div className="grid gap-3">
            <div className="flex flex-wrap gap-2">{chip("all", labels.all, true)}</div>
            {groups.map((g) => (
              <div key={g.id} className="flex flex-wrap items-center gap-2">
                {chip(g.id, g.label, true)}
                {options.filter((o) => o.group === g.id).map((o) => chip(o.value, o.label))}
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {chip("all", labels.all, true)}
            {options.map((o) => chip(o.value, o.label))}
          </div>
        )}
      </div>

      <p className="mb-4 text-sm text-subtle" aria-live="polite">
        {shown.length} {labels.results}
      </p>

      {shown.length ? (
        <div className={gridClassName}>{shown.map((e) => <div key={e.id} className="contents">{e.node}</div>)}</div>
      ) : (
        <div className="rounded-2xl border border-dashed border-line-strong px-6 py-12 text-center">
          <p className="mx-auto max-w-md text-muted">{labels.empty}</p>
          <button
            type="button"
            onClick={() => {
              setFilter("all");
              setQ("");
            }}
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
          >
            <X className="size-4" aria-hidden /> {labels.clear}
          </button>
        </div>
      )}
    </div>
  );
}
