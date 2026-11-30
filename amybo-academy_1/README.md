# AMYBO Academy — website

**Mastering Google & AI in Amharic · ጎግልና ሰው ሰራሽ አስተውሎትን በአማርኛ እንማር።**

The official website for AMYBO Academy. It's bilingual (English / አማርኛ), has dark and light modes, updates itself from the YouTube channel, and includes tutorials, AI & tech news, a blog, learning resources, a contact form and an admin dashboard.

---

## Contents

1. [What's included](#whats-included)
2. [Run it on your computer](#run-it-on-your-computer)
3. [What you need to set up (and what works without it)](#what-you-need-to-set-up)
4. [YouTube: automatic videos](#youtube-automatic-videos)
5. [Admin dashboard (Supabase)](#admin-dashboard-supabase)
6. [Contact form delivery](#contact-form-delivery)
7. [Deploy it online](#deploy-it-online)
8. [Connect your own domain](#connect-your-own-domain)
9. [Day-to-day: adding and updating content](#day-to-day-adding-and-updating-content)
10. [Testing](#testing)
11. [Project structure](#project-structure)
12. [Before launch checklist](#before-launch-checklist)

---

## What's included

| Area | What it does |
| --- | --- |
| Pages | Home, About, Tutorials (+ detail), Videos, AI & Tech News (+ detail), Blog (+ detail), Resources, Contact, Search, localized 404 |
| Languages | Every page in English and Amharic at `/en/...` and `/am/...`. The `EN \| አማ` switch keeps you on the same page; the choice is remembered (cookie) for return visits. English is the default. If an article has no Amharic version yet, the site says so instead of showing a machine guess. |
| Themes | Dark and light mode with a sun/moon toggle. First visit follows the device setting; the choice is saved in the browser. A script in `<head>` applies it before the page paints, so there is no flash of the wrong theme. |
| YouTube | New uploads appear automatically (refreshed every 30 minutes). Videos are sorted into Google / AI / Digital skills from their titles. Click-to-play uses the privacy-enhanced `youtube-nocookie.com` player. |
| Tutorials | 22 categories in three groups (Google Products, Artificial Intelligence, Digital Skills), search, category filters, deep links like `/en/tutorials#google-gemini`, related video, related tutorials. |
| News & blog | Featured story, categories, tags, search, related articles, share buttons (Facebook, Telegram, WhatsApp, copy link), reading time, SEO-friendly URLs. **News can't be published until a person ticks "Reviewed and fact-checked" and adds a source link.** This is enforced in the dashboard *and* in the database. |
| Community | WhatsApp, Telegram, YouTube, TikTok and Facebook, using only the five official links. |
| Contact | Validated form (EN/AM messages), honeypot, minimum fill time, per-IP rate limit, optional Cloudflare Turnstile. Messages go to email (Resend) and/or the dashboard inbox (Supabase). It never shows a "sent" message unless the message was actually delivered. |
| Search | Site-wide search across tutorials, videos, blog, news and resources, in both languages, with clear no-results messages. |
| Admin | `/admin`: Supabase email/password sign-in, server-side authorization on every page and action, database Row Level Security, create/edit/delete tutorials, news and blog in both languages, image upload, tags, featured flag, draft → review → publish workflow, and a contact messages inbox. |
| SEO | Per-page titles and descriptions in both languages, `hreflang` alternates, Open Graph and Twitter cards, a generated share image, `sitemap.xml`, `robots.txt`, JSON-LD structured data (organization, tutorials, articles, videos), clean URLs. |

**Tech stack:** Next.js 16 (App Router, ISR) · TypeScript · Tailwind CSS 4 · Supabase (Postgres + Auth + Storage) · self-hosted fonts (Inter, Sora, Noto Sans Ethiopic). No paid dependencies.

---

## Run it on your computer

You need **Node.js 20.9 or newer** (22 LTS recommended), from <https://nodejs.org>.

```bash
cd amybo-academy
npm install
cp .env.example .env.local     # optional — the site runs without any keys
npm run dev
```

Open <http://localhost:3000>. To test the fast production version instead:

```bash
npm run build
npm start
```

---

## What you need to set up

The site works out of the box. Each service below switches on one extra feature and has a free plan.

| Feature | Works without setup? | To switch it on |
| --- | --- | --- |
| Pages, languages, themes, tutorials, blog, resources, search | ✅ Yes | — |
| Latest YouTube videos | ✅ Yes (latest 15 via the free RSS feed) | Optional `YOUTUBE_API_KEY` for the latest 50 with full descriptions |
| Contact form | ⚠️ Shows "messages aren't switched on yet" and points visitors to Telegram/WhatsApp | Supabase **and/or** Resend |
| Admin dashboard | ⚠️ Shows setup instructions; nobody can sign in | Supabase |
| Publishing news | ⚠️ News page shows "no stories yet" | Admin dashboard |

All variables are listed in [`.env.example`](./.env.example). Variables starting with `NEXT_PUBLIC_` are safe in the browser. **Everything else is secret and server-only.**

---

## YouTube: automatic videos

The channel ID for **@amybo-abraham** is already set (`UCV2ucdOUAuNnJWY3piKQstA`), and the free RSS feed works without a key.

**Optional: YouTube Data API key**, for up to 50 videos with full descriptions:

1. Go to <https://console.cloud.google.com/> and create a project (e.g. "AMYBO website").
2. **APIs & Services → Library** → search **YouTube Data API v3** → **Enable**.
3. **APIs & Services → Credentials → Create credentials → API key.**
4. Click the new key → **API restrictions → Restrict key → YouTube Data API v3** → Save.
   (Leave "Application restrictions" as *None*: the key is used from your server, not from browsers.)
5. Add it as `YOUTUBE_API_KEY` in your hosting environment variables.

The key is only read on the server and is never sent to visitors. Results are cached for 30 minutes, so the free daily quota is more than enough. If YouTube can't be reached, the site falls back to the RSS feed, or shows a friendly "watch on YouTube" message, and retries a few minutes later.

---

## Admin dashboard (Supabase)

Supabase provides the database, sign-in and image storage. The free plan is enough to start.

1. Create a project at <https://supabase.com> (choose a region close to your visitors, e.g. *Frankfurt* or *Mumbai* for Ethiopia).
2. **SQL Editor → New query** → paste all of [`supabase/schema.sql`](./supabase/schema.sql) → **Run**.
   This creates the tables, security rules, the `media` image bucket and the news-review rule. It's safe to run again.
3. **Project Settings → API**: copy
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` / publishable key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` / secret key → `SUPABASE_SERVICE_ROLE_KEY` (**secret**: never share it or put it in front-end code)
4. **Authentication → Users → Add user** → your email and a strong password → tick *Auto Confirm User*.
5. Make yourself an admin. Back in the SQL Editor, run (with your email):
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'you@example.com';
   ```
6. **Authentication → Sign In / Providers**: turn **off** "Allow new users to sign up", so only accounts you create can exist.
7. Rebuild/redeploy, then go to `/admin` and sign in.

**How security works.** The middleware redirects signed-out visitors away from `/admin`. Every admin page and server action then re-checks the session with Supabase and calls the database's `is_admin()` function. Finally, Row Level Security in Postgres only lets admins write content, read messages or upload images, so a leaked public key can't change anything. These rules were tested against a real Postgres 16 database: anonymous visitors and signed-in non-admins can't write, and news can't be published without a review timestamp.

**Starter content.** When Supabase is connected, the public site reads published content from the database instead of the files in `src/content/`. To keep the starter tutorials and blog posts, re-create them in the dashboard (copy and paste from `src/content/*.ts`), or keep editing those files if you prefer.

**Note:** free Supabase projects pause after a week with no database activity. Normal visitor traffic keeps it active; if it ever pauses, click **Resume project** in Supabase. The website keeps working, but database content won't load until you resume it.

---

## Contact form delivery

Use either option, or both:

- **Dashboard inbox (Supabase):** with `SUPABASE_SERVICE_ROLE_KEY` set, messages appear in **/admin → Messages**.
- **Email (Resend):** create a free account at <https://resend.com>, verify your domain, create an API key, then set:
  - `RESEND_API_KEY`
  - `CONTACT_TO_EMAIL`: where messages should arrive
  - `CONTACT_FROM_EMAIL`: e.g. `AMYBO Academy <hello@your-domain.com>` (on the verified domain)

  Replying to a contact email goes straight to the visitor (reply-to is set).

**Optional extra spam check:** add a free Cloudflare Turnstile widget (<https://dash.cloudflare.com> → Turnstile), then set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`.

---

## Deploy it online

### Cloudflare Workers (configured in this repository)

This project is set up for Cloudflare Workers with the official OpenNext adapter: `wrangler.jsonc`, `open-next.config.ts`, and `npm run preview:cf` / `npm run deploy:cf`. **Follow [DEPLOY-CLOUDFLARE.md](./DEPLOY-CLOUDFLARE.md)** for the compatibility notes, costs and step-by-step GitHub deployment.

### Alternative: Vercel (made by the creators of Next.js)

1. Put the project on GitHub: create a new **private** repository and push this folder to it.
2. Sign in at <https://vercel.com> with GitHub → **Add New → Project** → import the repository.
3. **Environment Variables:** add the ones you're using from `.env.example`. Set `NEXT_PUBLIC_SITE_URL` to your final address, e.g. `https://amybo.academy`.
4. Click **Deploy**. Every future `git push` deploys automatically.

**About cost:** Vercel's free *Hobby* plan is for **personal, non-commercial use only**. If the site earns money (sponsorships, paid promotions, affiliate links), Vercel requires its paid *Pro* plan. Nothing is charged unless you choose to upgrade; decide what fits before going live.

**Other hosts:** the project is a standard Next.js app, so it also runs on Netlify, Cloudflare (via OpenNext), Render, Railway or any Node.js server (`npm run build && npm start`). Check each provider's free-plan terms for commercial use.

### Environment variables after deploy

Change them in the host's dashboard, then **redeploy**. `NEXT_PUBLIC_*` values are built into the site, so they only update after a new deploy.

---

## Connect your own domain

Buy a domain from any registrar (e.g. Namecheap, Cloudflare, Google-partner registrars, or an Ethiopian `.et` registrar). **No purchase has been made for you.**

On Vercel: **Project → Settings → Domains → Add**, type your domain, and follow the DNS records it shows. Usually that's:

- `A` record for the root (`@`) pointing to the IP Vercel shows, and
- `CNAME` for `www` pointing to the target Vercel shows.

HTTPS is set up automatically. Then update `NEXT_PUBLIC_SITE_URL` to the new domain and redeploy, and add the domain in Supabase → **Authentication → URL Configuration → Site URL**.

---

## Day-to-day: adding and updating content

**With the dashboard (recommended):** go to `/admin` → *Tutorials*, *AI & Tech News* or *Blog* → **New**.

- Write English and/or Amharic: use the language tabs. Leave a language empty if it isn't ready, and visitors will see a clear "not yet available in Amharic" notice.
- Content uses simple Markdown: `## Heading`, `**bold**`, `- bullet`, `1. step`, `[link](https://...)`.
- **Status:** *Draft* and *In review* are hidden; *Published* is live within seconds.
- **News:** must have a source link and the "Reviewed and fact-checked" tick before it can be published.
- Tick **Feature on the homepage** to promote a tutorial or story.
- For a tutorial, paste a YouTube link to embed that lesson's video.

**Without the dashboard:** edit the files in `src/content/` (`tutorials.ts`, `articles.ts`, `resources.ts`) and redeploy.

**Other common changes**

| Change | File |
| --- | --- |
| Interface text (both languages) | `src/i18n/dictionaries/en.ts` and `am.ts` |
| Social links, channel ID | `src/lib/site.ts` |
| Tutorial categories | `src/lib/content/taxonomy.ts` (filters, admin and search update automatically) |
| Resources list | `src/content/resources.ts` |
| Colours | CSS variables at the top of `src/app/globals.css` |

Videos never need adding by hand: upload to YouTube and they appear on the site within about 30 minutes.

---

## Testing

```bash
npm run typecheck     # TypeScript
npm run lint          # ESLint
npm test              # unit tests: YouTube parser (real channel feed sample), localization, dictionaries
npm run build && npm start &
npm run test:e2e                                  # against Node (http://localhost:3000)
npm run preview:cf &                              # Cloudflare Workers runtime locally
BASE_URL=http://localhost:8787 npm run test:e2e   # against the Worker      # 83 browser checks (needs Python + Playwright: pip install playwright)
```

The end-to-end suite opens every page in both languages and checks: broken links; official social links; language switch and persistence; theme persistence with no flash; mobile, tablet and desktop layouts; the mobile menu; video filters and player; search in both languages; tutorial filters; translation notices; contact validation and spam protection; that there's no fake "sent" message; admin route protection; and sitemap, robots, hreflang, Open Graph and structured data.

To test with sample videos when YouTube is unreachable: `YOUTUBE_FEED_FIXTURE=tests/fixtures/youtube-feed.xml npm run dev` on Node, or serve `tests/fixtures/` over HTTP and set `YOUTUBE_RSS_URL` to the file's URL (works on Workers too). Testing only; never set these in production.

---

## Project structure

```
src/
  app/
    [locale]/            public site, one folder per page (en + am)
    admin/               dashboard (own layout, English, not indexed)
    api/contact/         contact form endpoint
    sitemap.ts, robots.ts
  components/            header, footer, cards, video player, filters, forms
  content/               starter tutorials, blog posts, resources
  i18n/                  language config + en/am dictionaries
  lib/
    content/             types, taxonomy, repository (local files or Supabase)
    youtube*.ts          YouTube RSS / Data API integration
    supabase/            Supabase clients
    admin/               authorization + form validation
  middleware.ts          language redirects + admin session check (Edge runtime, for Cloudflare)
supabase/schema.sql      database tables, security rules, storage
tests/                   unit + end-to-end tests
```

---

## Before launch checklist

- [ ] Have a native speaker review the Amharic interface text (`src/i18n/dictionaries/am.ts`) and the Amharic tutorial versions.
- [ ] Review the six starter tutorials and two starter blog posts in `src/content/`: edit, keep or remove them.
- [ ] Rewrite "Our story" on the About page in your own words if you'd like it to be more personal (`about.story` in both dictionaries).
- [ ] Set `NEXT_PUBLIC_SITE_URL` to the real domain.
- [ ] Connect Supabase and/or Resend so the contact form can deliver messages.
- [ ] Optional: add `YOUTUBE_API_KEY`.
- [ ] Publish your first reviewed news story from the dashboard.
- [ ] After deploying, submit `https://your-domain/sitemap.xml` in Google Search Console.
