import "server-only";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSessionClient } from "@/lib/supabase/server";

export type AdminUser = { id: string; email: string };

/**
 * Server-side authorization for every admin page and server action.
 * Verifies the session with Supabase Auth (not just the cookie), then checks
 * the admins table through the is_admin() database function.
 */
export async function requireAdmin(): Promise<{ user: AdminUser; supabase: Awaited<ReturnType<typeof createSessionClient>> }> {
  if (!isSupabaseConfigured()) redirect("/admin/login");
  const supabase = await createSessionClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) redirect("/admin/login");
  const { data: isAdmin, error: rpcError } = await supabase.rpc("is_admin");
  if (rpcError || isAdmin !== true) redirect("/admin/login?error=forbidden");
  return { user: { id: data.user.id, email: data.user.email ?? "" }, supabase };
}
