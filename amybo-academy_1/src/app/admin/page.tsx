import Link from "next/link";
import { BookOpen, Inbox, Newspaper, PenLine, Plus } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { AdminShell } from "@/components/admin/shell";


export default async function AdminHome() {
  const { user, supabase } = await requireAdmin();
  const count = async (table: string, filter?: (q: any) => any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
    let q = supabase.from(table).select("id", { count: "exact", head: true });
    if (filter) q = filter(q);
    const { count: c } = await q;
    return c ?? 0;
  };
  const [tutorials, news, newsReview, blog, unread] = await Promise.all([
    count("tutorials"),
    count("articles", (q) => q.eq("kind", "news")),
    count("articles", (q) => q.eq("kind", "news").neq("status", "published")),
    count("articles", (q) => q.eq("kind", "blog")),
    count("contact_messages", (q) => q.eq("handled", false)),
  ]);

  const cards = [
    { href: "/admin/tutorials", label: "Tutorials", value: tutorials, icon: BookOpen, add: "/admin/tutorials/new" },
    { href: "/admin/news", label: "News stories", value: news, note: `${newsReview} awaiting review or publishing`, icon: Newspaper, add: "/admin/news/new" },
    { href: "/admin/blog", label: "Blog articles", value: blog, icon: PenLine, add: "/admin/blog/new" },
    { href: "/admin/messages", label: "Unhandled messages", value: unread, icon: Inbox },
  ];

  return (
    <AdminShell email={user.email} active="/admin">
      <h1 className="font-display text-2xl font-semibold text-fg">Overview</h1>
      <p className="mt-1 text-muted">Everything you publish here appears on the website within seconds.</p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ href, label, value, note, icon: Icon, add }) => (
          <li key={href} className="rounded-2xl border border-line bg-surface p-5">
            <Icon className="size-5 text-primary" aria-hidden />
            <p className="mt-3 font-display text-3xl font-semibold text-fg">{value}</p>
            <Link href={href} className="text-sm font-medium text-muted hover:text-fg">
              {label}
            </Link>
            {note && <p className="mt-1 text-xs text-subtle">{note}</p>}
            {add && (
              <Link href={add} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                <Plus className="size-4" aria-hidden /> New
              </Link>
            )}
          </li>
        ))}
      </ul>
      <div className="mt-10 rounded-2xl border border-line bg-surface p-6 text-sm text-muted">
        <h2 className="font-display text-base font-semibold text-fg">How publishing works</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5">
          <li>Save as <strong>Draft</strong> while you write. Drafts are never shown on the website.</li>
          <li>
            <strong>News</strong> can only be published after you tick “Reviewed and fact-checked” and add a link to the original source.
          </li>
          <li>Leave the Amharic fields empty if a translation isn’t ready — visitors will see a clear notice instead.</li>
          <li>YouTube videos appear on the website automatically; you don’t need to add them here.</li>
        </ul>
      </div>
    </AdminShell>
  );
}
