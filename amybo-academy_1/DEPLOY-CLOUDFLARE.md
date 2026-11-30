# Deploying AMYBO Academy to Cloudflare Workers

The site runs on Cloudflare Workers through the official **OpenNext adapter** (`@opennextjs/cloudflare` 1.20.19, Wrangler 4.169.1). This guide covers what was changed and why, what it costs, and the exact deployment steps.

> Tested before writing this guide: the full 83-check browser test suite passes on Node.js **and** inside Cloudflare's Workers runtime (`opennextjs-cloudflare preview`, workerd). The suite covers both languages, both themes, mobile, tablet and desktop, videos, search, contact, admin protection and SEO.

---

## 1. Compatibility findings

| Feature in this project | On Cloudflare (OpenNext 1.20.19) | What we did |
| --- | --- | --- |
| Next.js 16.4.6 / React 19.3 | ✅ Supported (adapter requires Next ≥ 16.4.5) | Nothing |
| App Router, Server Components, Server Actions, Route Handlers (`/api/contact`) | ✅ Supported | Nothing |
| Static pages + ISR (prebuilt pages refreshed in the background) | ✅ Supported with R2 cache + Durable Object queue | Configured (see `open-next.config.ts`) |
| `revalidateTag` from the admin dashboard | ✅ Supported with a tag cache | Durable Object tag cache configured |
| **Cache Components** (`cacheComponents: true`, `"use cache"`, `cacheLife`) | ⚠️ **Not reliable yet.** The adapter warns "not fully supported"; the fix (PR #1318) isn't merged. **Tested here:** the streamed parts of pages never arrived. Search results were missing, and admin pages would stay on "Loading…". | **Turned off.** Same caching now done with `unstable_cache` + `revalidate` |
| **Partial Prefetching** (`partialPrefetching: true`) | ⚠️ Depends on Cache Components | **Turned off** (together with Cache Components) |
| `proxy.ts` (Next 16, Node.js runtime) | ⚠️ Builds and works, but the adapter labels Node.js middleware **experimental and not maintained** | **Renamed to `middleware.ts`** (Edge runtime), which OpenNext supports. Same code, same behaviour |
| `next/image` | ✅ Works; without a Cloudflare Images binding the original image is served (no resizing) | Optional: add an `IMAGES` binding later |
| `next/og` social image | ✅ Works | Nothing |
| `next/root-params`, `generateStaticParams`, `loading.tsx` | ✅ Works | Nothing |
| Supabase (`@supabase/ssr`, `supabase-js`) | ✅ Works (fetch-based) | Nothing |
| Secrets | ✅ Read at runtime only. A build with marker secrets confirmed that none appear in browser-downloadable files | Store them as Worker secrets |

### What changes for visitors?

Nothing visible. Pages are still prebuilt and served from cache. New YouTube uploads still appear within ~30 minutes, and admin edits still appear immediately. The only difference is internal: Cache Components' "static shell + streamed holes" rendering is replaced by classic ISR (whole page cached, refreshed in the background). Search and admin pages render per request, which is what they need anyway.

### A bug found and fixed while testing (it affected every host, not just Cloudflare)

When a page arrived in one burst (as from a CDN cache), React sometimes reported a hydration error (#418) and re-rendered the whole page. The cause was the hand-written `<head>` in the layouts holding the theme script. The theme script is now injected with Next's `useServerInsertedHTML` (the approach in Next's own docs). It still runs before first paint, so there's still no flash. Result: 0 hydration errors in 96 burst-delivered page loads, down from about 1 in 7.

### When can Cache Components come back?

When OpenNext ships Cache Components support (track <https://github.com/opennextjs/opennextjs-cloudflare/pull/1318>). Re-enabling is a contained change: `next.config.ts`, `src/lib/content/repository.ts`, `src/lib/youtube.ts`, and `revalidate` in `src/app/[locale]/layout.tsx`. Likewise, rename `middleware.ts` back to `proxy.ts` when the adapter's Node.js middleware support becomes official.

---

## 2. Costs: read before you start

Nothing below was purchased or enabled for you.

- **Workers Free:** 100,000 requests/day, but only **10 ms of CPU time per request**. Cached pages are cheap, but pages rendered per request (search, admin, background refreshes) can exceed 10 ms. If you see "Exceeded CPU time limit" errors in the logs, the **Workers Paid plan (US $5/month)** removes this limit (30 s default). Starting on Free is fine. Watch the logs.
- **R2 (page cache storage):** free tier of 10 GB-month, 1M Class A and 10M Class B operations per month. This site uses a small fraction of that. **Cloudflare may ask you to add a payment method before your first bucket can be created**, even though usage within the free tier costs nothing.
- **Durable Objects** (background refresh queue and tag cache): use the SQLite storage backend, which is available on the Free plan.
- **Custom domain:** free to connect if the domain's DNS is on Cloudflare. Buying a domain is a separate decision.

---

## 3. Files added or changed

**Added**

| File | Purpose |
| --- | --- |
| `wrangler.jsonc` | Worker name, entry point, compatibility date + `nodejs_compat`, static assets, R2 bucket, Durable Objects, self-reference service |
| `open-next.config.ts` | R2 incremental cache with regional cache, Durable Object queue, sharded Durable Object tag cache |
| `.dev.vars.example` | Template for local Worker secrets (copy to `.dev.vars`, which is git-ignored) |
| `DEPLOY-CLOUDFLARE.md` | This guide |

**Changed**

| File | Change | Why |
| --- | --- | --- |
| `package.json`, `package-lock.json` | Adds `@opennextjs/cloudflare` 1.20.19 and `wrangler` 4.169.1 (dev); scripts `preview:cf`, `deploy:cf`, `upload:cf`, `cf-typegen` | Build and deploy commands |
| `next.config.ts` | Removes `cacheComponents`, `partialPrefetching` and the custom `cacheLife` profiles | Cache Components unreliable on Workers (see above) |
| `src/lib/content/repository.ts` | `"use cache"` + `cacheLife` → `unstable_cache` (1 h, tags `content`) | Same caching, supported model. Failed DB queries are no longer cached |
| `src/lib/youtube.ts` | `"use cache"` → `unstable_cache` (30 min, tag `youtube`); adds a test-only `YOUTUBE_RSS_URL` override | Same behaviour |
| `src/app/[locale]/layout.tsx` | `export const revalidate = 1800`; theme script via `<ThemeScript />`; JSON-LD moved into `<body>` | ISR timing; hydration fix |
| `src/app/admin/layout.tsx` | Theme script via `<ThemeScript />` | Hydration fix |
| `src/components/theme.tsx` | New `ThemeScript` component (`useServerInsertedHTML`) | Hydration fix |
| `src/app/admin/actions.ts` | `updateTag("content")` → `revalidateTag("content", { expire: 0 })` | Immediate refresh after admin edits, in the classic caching model |
| `src/proxy.ts` → `src/middleware.ts` | File renamed; `export function proxy` → `export function middleware` | Edge middleware is the supported path on OpenNext |
| 5 pages (`admin/page.tsx`, `admin/[type]/page.tsx`, `admin/[type]/[id]/page.tsx`, `admin/messages/page.tsx`, `[locale]/[...rest]/page.tsx`) | Removed `export const instant = false` | That option only exists with Cache Components |
| `.gitignore`, `eslint.config.mjs`, `tsconfig.json` | Ignore `.open-next/`, `.wrangler/`, `.dev.vars` | Build output and local secrets stay out of Git |
| `tests/e2e.py` | Video checks skip cleanly when YouTube is unreachable | Testing |
| `README.md` | Hosting section mentions Cloudflare and links here | Docs |

---

## 4. Step-by-step deployment

### A. One-time Cloudflare setup

1. Create a Cloudflare account at <https://dash.cloudflare.com/sign-up> (or sign in).
2. **Create the R2 bucket for the page cache.**
   Dashboard → **R2 Object Storage** → (enable R2 if prompted) → **Create bucket** → name it exactly **`amybo-academy-cache`** → Create.
   *(Or from your computer: `npx wrangler login` then `npx wrangler r2 bucket create amybo-academy-cache`.)*

### B. Connect GitHub (automatic deploys on every push)

3. Dashboard → **Workers & Pages** → **Create** → **Import a repository** → connect GitHub → choose your AMYBO repository.
4. Fill in:
   - **Project / Worker name:** `amybo-academy` (must match `"name"` in `wrangler.jsonc`)
   - **Build command:** `npx opennextjs-cloudflare build`
   - **Deploy command:** `npx opennextjs-cloudflare deploy`
   - **Root directory:** `/` (or the folder that contains `package.json`)
5. Under **Build variables** (these are read *while building*), add:

   | Name | Value |
   | --- | --- |
   | `NODE_VERSION` | `22` |
   | `NEXT_PUBLIC_SITE_URL` | your final address, e.g. `https://amybo-academy.<your-subdomain>.workers.dev` for now |
   | `NEXT_PUBLIC_SUPABASE_URL` | from Supabase → Project Settings → API (when you connect Supabase) |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | the `anon`/publishable key (public by design) |
   | `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | only if you use Turnstile |

6. Click **Save and Deploy**. The first build takes a few minutes. You'll get a `*.workers.dev` link.

### C. Add runtime secrets (never in GitHub)

7. Dashboard → **Workers & Pages** → **amybo-academy** → **Settings** → **Variables and Secrets** → **Add**:

   | Name | Type | Needed for |
   | --- | --- | --- |
   | `SUPABASE_SERVICE_ROLE_KEY` | **Secret** | Contact messages saved to the dashboard |
   | `YOUTUBE_API_KEY` | **Secret** | Optional: 50 videos instead of 15 |
   | `RESEND_API_KEY` | **Secret** | Optional: contact form email |
   | `TURNSTILE_SECRET_KEY` | **Secret** | Optional: spam check |
   | `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | Text | With Resend |

   Then redeploy: **Deployments** → **Retry deployment**, or push any commit. `keep_vars: true` in `wrangler.jsonc` makes sure deploys don't erase these.

### D. Custom domain (optional)

8. Your domain's DNS must be managed by Cloudflare (Dashboard → **Add a domain**, then update the nameservers at your registrar).
9. **amybo-academy** → **Settings** → **Domains & Routes** → **Add** → **Custom domain** → e.g. `amybo.academy` and `www.amybo.academy`. HTTPS is automatic.
10. Change the `NEXT_PUBLIC_SITE_URL` build variable to the new domain and redeploy. In Supabase → **Authentication** → **URL Configuration**, set the Site URL to the same address.

### E. Check it

11. Open the site, switch **EN | አማ** and the theme, open **Videos**, run a **search**, and send a test from **Contact**.
12. Logs: **amybo-academy** → **Logs** (observability is enabled in `wrangler.jsonc`). Look for "Exceeded CPU time limit" (see Costs).

### Deploying from your computer instead (alternative to B)

```bash
npm install
npx wrangler login                       # opens the browser once
cp .env.example .env.local               # put NEXT_PUBLIC_* values here (build-time)
npm run preview:cf                       # optional: test locally in the Workers runtime → http://localhost:8787
npm run deploy:cf                        # build + deploy
npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY   # repeat for each secret
```

---

## 5. Everyday maintenance

- **Content:** unchanged. Use `/admin` or push edits to GitHub; each push redeploys automatically.
- **YouTube:** unchanged. New uploads appear within ~30 minutes.
- **Updating the adapter:** check <https://github.com/opennextjs/opennextjs-cloudflare/releases>, then bump `@opennextjs/cloudflare` and `wrangler` together and run `npm run preview:cf` + `npm run test:e2e` (`BASE_URL=http://localhost:8787`) before pushing.
- **`compatibility_date`** in `wrangler.jsonc` pins the Workers runtime behaviour. Move it forward only after testing with `npm run preview:cf`.
