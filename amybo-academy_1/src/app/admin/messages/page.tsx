import { requireAdmin } from "@/lib/admin/auth";
import { AdminShell } from "@/components/admin/shell";
import { setMessageHandled } from "../actions";


export default async function MessagesPage() {
  const { user, supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("contact_messages")
    .select("*")
    .order("handled", { ascending: true })
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <AdminShell email={user.email} active="/admin/messages">
      <h1 className="font-display text-2xl font-semibold text-fg">Messages</h1>
      <p className="mt-1 text-muted">Sent through the contact form. Reply from your email — the sender’s address is shown on each message.</p>
      {error && <p className="mt-6 text-danger">Couldn’t load messages: {error.message}</p>}
      {data?.length === 0 && <p className="mt-8 text-muted">No messages yet.</p>}
      <ul className="mt-6 grid gap-4">
        {data?.map((m) => (
          <li key={m.id} className={`rounded-2xl border bg-surface p-5 ${m.handled ? "border-line opacity-70" : "border-primary/50"}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-fg">{m.subject}</p>
                <p className="text-sm text-muted">
                  {m.name} · <a href={`mailto:${m.email}`} className="text-primary hover:underline">{m.email}</a> · {m.category} ·{" "}
                  {m.locale === "am" ? "Amharic" : "English"}
                </p>
              </div>
              <time className="text-xs text-subtle" dateTime={m.created_at}>
                {new Date(m.created_at).toISOString().replace("T", " ").slice(0, 16)} UTC
              </time>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm text-fg">{m.message}</p>
            <form action={setMessageHandled} className="mt-4">
              <input type="hidden" name="id" value={m.id} />
              <input type="hidden" name="handled" value={String(!m.handled)} />
              <button className="text-sm font-semibold text-primary">{m.handled ? "Mark as not handled" : "Mark as handled"}</button>
            </form>
          </li>
        ))}
      </ul>
    </AdminShell>
  );
}
