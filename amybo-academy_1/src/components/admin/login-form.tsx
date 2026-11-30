"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { signIn } from "@/app/admin/actions";
import type { FormState } from "@/lib/admin/schemas";

export function LoginForm({ forbidden }: { forbidden: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(signIn, { ok: false });
  const input =
    "mt-1.5 block w-full rounded-lg border border-line-strong bg-bg px-3 py-2.5 text-fg focus:border-primary focus:outline-none";
  return (
    <form action={action} className="grid gap-4">
      <label className="text-sm font-medium text-fg">
        Email
        <input name="email" type="email" autoComplete="username" required className={input} />
      </label>
      <label className="text-sm font-medium text-fg">
        Password
        <input name="password" type="password" autoComplete="current-password" required className={input} />
      </label>
      {(state.message || forbidden) && (
        <p role="alert" className="rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-fg">
          {state.message ?? "This account doesn’t have admin access."}
        </p>
      )}
      <button
        disabled={pending}
        className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary font-semibold text-primary-fg hover:bg-primary-strong disabled:opacity-60"
      >
        {pending && <Loader2 className="size-4 animate-spin" aria-hidden />} Sign in
      </button>
    </form>
  );
}
