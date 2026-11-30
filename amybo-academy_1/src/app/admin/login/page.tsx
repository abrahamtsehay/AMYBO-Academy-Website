import { Suspense } from "react";
import { AmyboMark } from "@/components/icons";
import { LoginForm } from "@/components/admin/login-form";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  const configured = isSupabaseConfigured();
  return (
    <div className="grid min-h-dvh place-items-center p-6">
      <div className="w-full max-w-md">
        <div className="mb-8 flex items-center gap-3">
          <AmyboMark className="size-10" />
          <div>
            <h1 className="font-display text-xl font-semibold text-fg">AMYBO Academy admin</h1>
            <p className="text-sm text-muted">Manage tutorials, news, blog and messages.</p>
          </div>
        </div>
        {configured ? (
          <div className="rounded-2xl border border-line bg-surface p-6">
            <Suspense fallback={<LoginForm forbidden={false} />}>
              {searchParams.then((sp) => (
                <LoginForm forbidden={sp.error === "forbidden"} />
              ))}
            </Suspense>
          </div>
        ) : (
          <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-6 text-sm text-fg" data-testid="admin-not-configured">
            <h2 className="font-display text-lg font-semibold">The dashboard isn’t connected yet</h2>
            <p className="mt-2 text-muted">
              Sign-in is handled by Supabase, so nobody can open the dashboard until it’s connected. To switch it on:
            </p>
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-muted">
              <li>Create a free project at supabase.com.</li>
              <li>Run <code>supabase/schema.sql</code> in the project’s SQL Editor.</li>
              <li>
                Add <code>NEXT_PUBLIC_SUPABASE_URL</code>, <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> and{" "}
                <code>SUPABASE_SERVICE_ROLE_KEY</code> to your environment variables.
              </li>
              <li>Create your user in Authentication → Users and add it to the admins table.</li>
            </ol>
            <p className="mt-4 text-muted">Full steps are in README.md under “Admin dashboard”.</p>
          </div>
        )}
      </div>
    </div>
  );
}
