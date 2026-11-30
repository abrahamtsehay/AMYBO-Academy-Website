import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { AdminShell } from "@/components/admin/shell";
import { ContentEditor, type EditorType } from "@/components/admin/editor";
import { DeleteButton } from "@/components/admin/delete-button";
import { blogCategories, newsCategories, tutorialCategories } from "@/lib/content/taxonomy";
import en from "@/i18n/dictionaries/en";

const TYPES: EditorType[] = ["tutorials", "news", "blog"];

export function generateStaticParams() {
  return TYPES.map((type) => ({ type, id: "new" }));
}

export default async function EditPage({ params, searchParams }: PageProps<"/admin/[type]/[id]">) {
  const { type, id } = await params;
  if (!TYPES.includes(type as EditorType)) notFound();
  const t = type as EditorType;
  const { user, supabase } = await requireAdmin();
  const sp = await searchParams;

  let row: Record<string, unknown> | null = null;
  if (id !== "new") {
    if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
    const { data } = await supabase.from(t === "tutorials" ? "tutorials" : "articles").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    row = data;
  }

  const categories =
    t === "tutorials"
      ? tutorialCategories.map((c) => ({ value: c.id, label: `${c.label.en} (${c.group})` }))
      : (t === "news" ? newsCategories : blogCategories).map((c) => ({
          value: c,
          label: t === "news" ? en.news.categories[c as keyof typeof en.news.categories] : en.blog.categories[c as keyof typeof en.blog.categories],
        }));

  const publicPath = row && row.status === "published" ? `/en/${t}/${row.slug}` : null;

  return (
    <AdminShell email={user.email} active={`/admin/${t}`}>
      <Link href={`/admin/${t}`} className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeft className="size-4" aria-hidden /> Back
      </Link>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-semibold text-fg">
          {row ? "Edit" : "New"} {t === "tutorials" ? "tutorial" : t === "news" ? "news story" : "blog article"}
        </h1>
        <div className="flex items-center gap-4">
          {publicPath && (
            <Link href={publicPath} target="_blank" className="inline-flex items-center gap-1 text-sm text-primary">
              View on site <ExternalLink className="size-3.5" aria-hidden />
            </Link>
          )}
          {row && <DeleteButton type={t} id={String(row.id)} />}
        </div>
      </div>
      {sp.saved && <p className="mt-4 rounded-lg border border-success/40 bg-success/10 px-4 py-2 text-sm text-fg">Saved.</p>}
      <ContentEditor type={t} row={row} categories={categories} />
    </AdminShell>
  );
}
