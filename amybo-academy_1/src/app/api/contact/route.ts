import { NextResponse, type NextRequest } from "next/server";
import { contactSchema, fieldErrors, type ContactInput, type ContactResult } from "@/lib/contact";
import { createServiceClient } from "@/lib/supabase/server";

/**
 * Contact form endpoint.
 * Spam protection: honeypot field, minimum fill time, per-IP rate limit and
 * (optional) Cloudflare Turnstile. Delivery: Resend email and/or Supabase table.
 * Success is only reported when at least one delivery actually succeeded.
 */

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>(); // best-effort, per server instance

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

const json = (body: ContactResult, status: number) => NextResponse.json(body, { status });

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

async function verifyTurnstile(token: string | undefined, ip: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true; // not enabled
  if (!token) return false;
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: new URLSearchParams({ secret, response: token, remoteip: ip }),
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);
  const data = res ? await res.json().catch(() => null) : null;
  return Boolean(data?.success);
}

async function sendEmail(input: ContactInput) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!key || !to) return null; // not configured
  const from = process.env.CONTACT_FROM_EMAIL || "AMYBO Academy <onboarding@resend.dev>";
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: input.email,
      subject: `[AMYBO website · ${input.category}] ${input.subject}`,
      text: `From: ${input.name} <${input.email}>\nCategory: ${input.category}\nLanguage: ${input.locale}\n\n${input.message}`,
      html: `<p><strong>From:</strong> ${escape(input.name)} &lt;${escape(input.email)}&gt;<br><strong>Category:</strong> ${escape(input.category)}<br><strong>Language:</strong> ${input.locale}</p><p style="white-space:pre-wrap">${escape(input.message)}</p>`,
    }),
    signal: AbortSignal.timeout(10000),
  }).catch((e) => {
    console.error("[contact] Resend request failed:", e.message);
    return null;
  });
  if (!res?.ok) console.error("[contact] Resend error:", res?.status, await res?.text().catch(() => ""));
  return Boolean(res?.ok);
}

async function storeMessage(input: ContactInput, ip: string) {
  const db = createServiceClient();
  if (!db) return null; // not configured
  const { error } = await db.from("contact_messages").insert({
    name: input.name,
    email: input.email,
    category: input.category,
    subject: input.subject,
    message: input.message,
    locale: input.locale,
    ip_hash: await hashIp(ip),
  });
  if (error) console.error("[contact] Supabase insert failed:", error.message);
  return !error;
}

async function hashIp(ip: string) {
  const data = new TextEncoder().encode(`${ip}:${process.env.SUPABASE_SERVICE_ROLE_KEY?.slice(-12) ?? ""}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Buffer.from(digest).toString("hex").slice(0, 32);
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ ok: false, code: "error" }, 400);
  }

  // Honeypot: real visitors never see or fill this field.
  if (typeof body.company === "string" && body.company.trim() !== "") return json({ ok: false, code: "spam" }, 400);
  // Minimum time on form: bots submit instantly.
  const started = Number(body.startedAt);
  const elapsed = Date.now() - started;
  if (!Number.isFinite(started) || elapsed < 3000 || elapsed > 24 * 3600 * 1000) {
    return json({ ok: false, code: "spam" }, 400);
  }
  if (rateLimited(ip)) return json({ ok: false, code: "rateLimited" }, 429);

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) return json({ ok: false, code: "invalid", fields: fieldErrors(parsed.error) }, 422);

  if (!(await verifyTurnstile(body.turnstileToken as string | undefined, ip))) {
    return json({ ok: false, code: "spam" }, 400);
  }

  const [emailed, stored] = await Promise.all([sendEmail(parsed.data), storeMessage(parsed.data, ip)]);
  if (emailed === null && stored === null) return json({ ok: false, code: "notConfigured" }, 503);
  if (emailed || stored) return json({ ok: true }, 200);
  return json({ ok: false, code: "error" }, 502);
}
