import Link from "next/link";
import { notFound } from "next/navigation";
import { Plus } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { AdminShell } from "@/components/admin/shell";

const TYPES = { tutorials: "Tutorials", news: "AI & Tech News", blog: "Blog" } as const;
type AdminType = keyof typeof TYPES;

export function generateStaticParams() {
  return Object.keys(TYPES).map((type) => ({ type }));
}

const statusStyle: Record<string, string> = {
  published: "bg-success/15 text-success",
  in_review: "bg-amber-500/15 text-amber-600 dark:text-amber-300",
  draft: "bg-surface-2 text-muted",
};

export default async function AdminList({ params }: PageProps<"/admin/[type]">) {
  const { type } = await params;
  if (!(type in TYPES)) notFound();
  const t = type as AdminType;
  const { user, supabase } = await requireAdmin();
  const q =
    t === "tutorials"
      ? supabase.from("tutorials").select("id, slug, title, status, featured, updated_at, body").order("updated_at", { ascending: false })
      : supabase.from("articles").select("id, slug, title, status, featured, updated_at, body").eq("kind", t).order("updated_at", { ascending: false });
  const { data, error } = await q;

  return (
    <AdminShell email={user.email} active={`/admin/${t}`}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-semibold text-fg">{TYPES[t]}</h1>
        <Link href={`/admin/${t}/new`} className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-fg">
          <Plus className="size-4" aria-hidden /> New
        </Link>
      </div>
      {error && <p className="mt-6 text-danger">Couldn’t load: {error.message}</p>}
      {data && data.length === 0 && <p className="mt-8 text-muted">Nothing here yet. Click “New” to add the first one.</p>}
      {data && data.length > 0 && (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-line">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-2 text-xs text-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">Title</th>
                <th className="px-4 py-3 font-semibold">Languages</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line bg-surface">
              {data.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3">
                    <Link href={`/admin/${t}/${r.id}`} className="font-medium text-fg hover:text-primary">
                      {r.title?.en || r.title?.am || r.slug}
                    </Link>
                    {r.featured && <span className="ml-2 text-xs text-primary">Featured</span>}
                    <div className="text-xs text-subtle">/{r.slug}</div>
                  </td>
                  <td className="px-4 py-3 text-muted">
                    {[r.body?.en ? "EN" : null, r.body?.am ? "አማ" : null].filter(Boolean).join(" · ") || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusStyle[r.status] ?? ""}`}>{r.status.replace("_", " ")}</span>
                  </td>
                  <td className="px-4 py-3 text-muted">{new Date(r.updated_at).toISOString().slice(0, 10)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminShell>
  );
}
