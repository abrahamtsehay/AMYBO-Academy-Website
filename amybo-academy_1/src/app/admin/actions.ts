"use server";

import { redirect } from "next/navigation";
import { revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { articleForm, issuesToErrors, tutorialForm, type FormState } from "@/lib/admin/schemas";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSessionClient } from "@/lib/supabase/server";

const MAX_IMAGE = 5 * 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];

/* ───────── Auth ───────── */

export async function signIn(_: FormState, formData: FormData): Promise<FormState> {
  if (!isSupabaseConfigured()) return { ok: false, message: "Supabase is not configured yet." };
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { ok: false, message: "Enter your email and password." };
  const supabase = await createSessionClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    const unreachable = error.name === "AuthRetryableFetchError" || error.status === 0 || !error.status;
    return {
      ok: false,
      message: unreachable
        ? "Can’t reach the sign-in service. Check the Supabase URL and key in your environment variables, then try again."
        : "Email or password is incorrect.",
    };
  }
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (isAdmin !== true) {
    await supabase.auth.signOut();
    return { ok: false, message: "This account doesn’t have admin access." };
  }
  redirect("/admin");
}

export async function signOut() {
  if (isSupabaseConfigured()) {
    const supabase = await createSessionClient();
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}

/* ───────── Images ───────── */

async function uploadImage(file: File | null, supabase: Awaited<ReturnType<typeof requireAdmin>>["supabase"]) {
  if (!file || file.size === 0) return { url: null as string | null };
  if (!IMAGE_TYPES.includes(file.type)) return { error: "Upload a JPG, PNG, WebP, AVIF or GIF image." };
  if (file.size > MAX_IMAGE) return { error: "Images must be 5 MB or smaller." };
  const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const path = `uploads/${new Date().toISOString().slice(0, 7)}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("media").upload(path, file, { contentType: file.type, upsert: false });
  if (error) return { error: `Image upload failed: ${error.message}` };
  return { url: supabase.storage.from("media").getPublicUrl(path).data.publicUrl };
}

const nowIfPublished = (status: string, current: string | null) =>
  status === "published" ? current || new Date().toISOString() : current;

/* ───────── Tutorials ───────── */

export async function saveTutorial(_: FormState, formData: FormData): Promise<FormState> {
  const { user, supabase } = await requireAdmin();
  const parsed = tutorialForm.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: "Fix the highlighted fields.", errors: issuesToErrors(parsed.error) };
  const d = parsed.data;

  const img = await uploadImage(formData.get("imageFile") as File | null, supabase);
  if ("error" in img) return { ok: false, errors: { image: img.error! } };

  const row = {
    slug: d.slug,
    category: d.category,
    level: d.level,
    duration_minutes: d.duration_minutes ?? null,
    youtube_id: d.youtube_id,
    related_video_ids: d.related_video_ids,
    tags: d.tags,
    featured: d.featured,
    status: d.status,
    image: img.url ?? d.image,
    title: { en: d.title_en, am: d.title_am },
    summary: { en: d.summary_en, am: d.summary_am },
    body: { en: d.body_en, am: d.body_am },
    published_at: nowIfPublished(d.status, d.published_at),
  };

  const q = d.id
    ? supabase.from("tutorials").update(row).eq("id", d.id).select("id").single()
    : supabase.from("tutorials").insert({ ...row, created_by: user.id }).select("id").single();
  const { data, error } = await q;
  if (error) {
    const dup = error.code === "23505";
    return { ok: false, message: dup ? "That slug is already used. Choose another." : `Couldn’t save: ${error.message}`, errors: dup ? { slug: "Already in use." } : undefined };
  }
  revalidateTag("content", { expire: 0 });
  if (!d.id) redirect(`/admin/tutorials/${data.id}?saved=1`);
  return { ok: true, message: "Saved.", id: data.id };
}

/* ───────── Blog & news ───────── */

export async function saveArticle(_: FormState, formData: FormData): Promise<FormState> {
  const { user, supabase } = await requireAdmin();
  const parsed = articleForm.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: "Fix the highlighted fields.", errors: issuesToErrors(parsed.error) };
  const d = parsed.data;

  const img = await uploadImage(formData.get("imageFile") as File | null, supabase);
  if ("error" in img) return { ok: false, errors: { image: img.error! } };

  const row = {
    kind: d.kind,
    slug: d.slug,
    category: d.category,
    tags: d.tags,
    featured: d.featured,
    status: d.status,
    image: img.url ?? d.image,
    image_alt: { en: d.image_alt_en, am: d.image_alt_am },
    author_name: d.author_name,
    source_url: d.source_url,
    source_name: d.source_name,
    title: { en: d.title_en, am: d.title_am },
    excerpt: { en: d.excerpt_en, am: d.excerpt_am },
    body: { en: d.body_en, am: d.body_am },
    published_at: nowIfPublished(d.status, d.published_at),
    ...(d.reviewed ? { reviewed_by: user.id, reviewed_at: new Date().toISOString() } : { reviewed_by: null, reviewed_at: null }),
  };

  const q = d.id
    ? supabase.from("articles").update(row).eq("id", d.id).select("id").single()
    : supabase.from("articles").insert({ ...row, created_by: user.id }).select("id").single();
  const { data, error } = await q;
  if (error) {
    const dup = error.code === "23505";
    return { ok: false, message: dup ? "That slug is already used. Choose another." : `Couldn’t save: ${error.message}`, errors: dup ? { slug: "Already in use." } : undefined };
  }
  revalidateTag("content", { expire: 0 });
  if (!d.id) redirect(`/admin/${d.kind}/${data.id}?saved=1`);
  return { ok: true, message: "Saved.", id: data.id };
}

/* ───────── Delete & messages ───────── */

export async function deleteItem(formData: FormData) {
  const { supabase } = await requireAdmin();
  const type = String(formData.get("type"));
  const id = String(formData.get("id"));
  const table = type === "tutorials" ? "tutorials" : "articles";
  await supabase.from(table).delete().eq("id", id);
  revalidateTag("content", { expire: 0 });
  redirect(`/admin/${type}`);
}

export async function setMessageHandled(formData: FormData) {
  const { supabase } = await requireAdmin();
  await supabase
    .from("contact_messages")
    .update({ handled: formData.get("handled") === "true" })
    .eq("id", String(formData.get("id")));
  redirect("/admin/messages");
}
