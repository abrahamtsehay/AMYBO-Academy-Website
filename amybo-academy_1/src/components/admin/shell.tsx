import Link from "next/link";
import type { ReactNode } from "react";
import { BookOpen, ExternalLink, Inbox, LayoutDashboard, LogOut, Newspaper, PenLine } from "lucide-react";
import { AmyboMark } from "@/components/icons";
import { signOut } from "@/app/admin/actions";

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/tutorials", label: "Tutorials", icon: BookOpen },
  { href: "/admin/news", label: "AI & Tech News", icon: Newspaper },
  { href: "/admin/blog", label: "Blog", icon: PenLine },
  { href: "/admin/messages", label: "Messages", icon: Inbox },
];

export function AdminShell({ email, active, children }: { email: string; active: string; children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[240px_1fr]">
      <aside className="border-b border-line bg-elevated p-4 lg:border-b-0 lg:border-r lg:p-5">
        <Link href="/admin" className="flex items-center gap-2.5">
          <AmyboMark className="size-8" />
          <span className="font-display font-semibold text-fg">AMYBO Admin</span>
        </Link>
        <nav aria-label="Admin" className="mt-6">
          <ul className="flex gap-1 overflow-x-auto lg:grid">
            {NAV.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active === href ? "page" : undefined}
                  className={`flex items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${
                    active === href ? "bg-surface-2 text-fg" : "text-muted hover:bg-surface-2 hover:text-fg"
                  }`}
                >
                  <Icon className="size-4" aria-hidden /> {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-6 hidden border-t border-line pt-4 text-xs text-subtle lg:block">
          <p className="truncate" title={email}>
            {email}
          </p>
          <Link href="/en" target="_blank" className="mt-3 inline-flex items-center gap-1 text-muted hover:text-fg">
            View website <ExternalLink className="size-3" aria-hidden />
          </Link>
          <form action={signOut} className="mt-3">
            <button className="inline-flex items-center gap-1.5 text-muted hover:text-fg">
              <LogOut className="size-3.5" aria-hidden /> Sign out
            </button>
          </form>
        </div>
      </aside>
      <main className="min-w-0 p-5 sm:p-8">{children}</main>
    </div>
  );
}
