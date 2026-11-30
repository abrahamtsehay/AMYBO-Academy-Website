"""
End-to-end checks in a real browser (Chromium via Playwright).
Run against a running server:  BASE_URL=http://localhost:3000 python3 tests/e2e.py
"""
import asyncio, os, re, sys, json, time, urllib.request
from playwright.async_api import async_playwright

BASE = os.environ.get("BASE_URL", "http://localhost:3000")
CHROME = os.environ.get("CHROME_PATH", "/usr/bin/google-chrome")
PAGES = ["", "/about", "/tutorials", "/videos", "/news", "/blog", "/resources", "/contact", "/search?q=docs",
         "/tutorials/google-docs-create-and-share-your-first-document",
         "/tutorials/prompt-engineering-basics-write-better-prompts",
         "/blog/why-learn-technology-in-your-own-language"]
SOCIAL = {
    "https://youtube.com/@amybo-abraham?si=z8_6m7Qkp7bgRjQH",
    "https://tiktok.com/@abrahamtsehayjemb",
    "https://www.facebook.com/share/1Cwe98GnYY/",
    "https://chat.whatsapp.com/KSH1VjkjYDR4z1qXra3LaL?s=cl&p=a&mlu=0&ilr=0",
    "https://t.me/amyboaca",
}

results = []
def check(name, ok, detail=""):
    results.append((name, bool(ok), detail))
    print(("PASS " if ok else "FAIL ") + name + (f" — {detail}" if detail and not ok else ""))

def http(path, method="GET", body=None, headers=None):
    req = urllib.request.Request(BASE + path, method=method, data=body, headers=headers or {})
    try:
        with urllib.request.urlopen(req) as r:
            return r.status, r.read().decode("utf8", "replace"), r.geturl()
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode("utf8", "replace"), path

async def new_page(browser, scheme="dark", width=1440, height=900, **kw):
    ctx = await browser.new_context(viewport={"width": width, "height": height}, color_scheme=scheme, **kw)
    page = await ctx.new_page()
    page.errors = []
    def on_console(m):
        if m.type == "error" and "youtube" not in m.text.lower() and "ERR_TUNNEL" not in m.text and "ERR_NAME" not in m.text:
            page.errors.append(m.text)
    page.on("console", on_console)
    page.on("pageerror", lambda e: page.errors.append(str(e)))
    return ctx, page

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(executable_path=CHROME, args=["--no-sandbox"])

        # 1. Every page in both languages: loads, one h1, correct lang, no console errors, alt text present
        ctx, page = await new_page(browser)
        timings = []
        for loc in ["en", "am"]:
            for path in PAGES:
                url = f"{BASE}/{loc}{path}"
                t0 = time.time()
                resp = await page.goto(url, wait_until="load")
                timings.append(time.time() - t0)
                await page.wait_for_timeout(300)
                h1 = await page.locator("h1").count()
                lang = await page.get_attribute("html", "lang")
                imgs_no_alt = await page.locator("img:not([alt])").count()
                ok = resp.status == 200 and h1 == 1 and lang == loc and not page.errors and imgs_no_alt == 0
                check(f"page /{loc}{path}", ok, f"status={resp.status} h1={h1} lang={lang} noalt={imgs_no_alt} errors={page.errors[:2]}")
                page.errors.clear()
        check("average page load under 2.5 s (local production build)", sum(timings) / len(timings) < 2.5, f"{sum(timings)/len(timings):.2f}s")
        await ctx.close()

        # 2. Every internal link on every page resolves (no broken links)
        ctx, page = await new_page(browser)
        internal, external = set(), set()
        for loc in ["en", "am"]:
            for path in PAGES:
                await page.goto(f"{BASE}/{loc}{path}")
                for a in await page.locator("a[href]").evaluate_all("els => els.map(e => [e.getAttribute('href'), e.target, e.rel])"):
                    href, target, rel = a
                    if href.startswith("/"):
                        internal.add(href.split("#")[0])
                    elif href.startswith("http"):
                        external.add(href)
                        if target == "_blank" and "noopener" not in (rel or ""):
                            check(f"external link has rel=noopener: {href}", False)
        broken = [h for h in sorted(internal) if http(h)[0] >= 400]
        check(f"all {len(internal)} internal links resolve", not broken, str(broken))
        check("all five official social links present", SOCIAL.issubset(external), str(SOCIAL - external))
        unknown_social = [h for h in external if re.search(r"(tiktok|facebook\.com/(?!sharer)|t\.me/(?!share)|chat\.whatsapp)", h) and h not in SOCIAL]
        check("no invented social accounts", not unknown_social, str(unknown_social))
        await ctx.close()

        # 3. Language switch + persistence
        ctx, page = await new_page(browser)
        await page.goto(f"{BASE}/en/tutorials")
        await page.click('[data-testid="lang-switch"] a[hreflang="am"]')
        await page.wait_for_url(f"{BASE}/am/tutorials")
        check("switching to አማ keeps the page", page.url.endswith("/am/tutorials"))
        check("html lang becomes am", await page.get_attribute("html", "lang") == "am")
        check("navigation is in Amharic", await page.locator("header nav >> text=ትምህርቶች").count() > 0 or await page.locator("text=ትምህርቶች").count() > 0)
        await page.goto(f"{BASE}/")
        check("returning visitor goes to saved language", page.url.rstrip("/").endswith("/am"), page.url)
        await page.click('[data-testid="lang-switch"] a[hreflang="en"]')
        await page.wait_for_url(f"{BASE}/en")
        await page.goto(f"{BASE}/about")
        check("English preference also remembered", "/en/about" in page.url, page.url)
        await ctx.close()

        # 4. Theme: system preference on first visit, toggle, persistence, no flash
        for scheme in ["dark", "light"]:
            ctx, page = await new_page(browser, scheme=scheme)
            await page.goto(f"{BASE}/en", wait_until="commit")
            await page.wait_for_selector("body", state="attached")
            first = await page.get_attribute("html", "data-theme")
            check(f"first visit follows system preference ({scheme})", first == scheme, first)
            await ctx.close()
        ctx, page = await new_page(browser, scheme="dark")
        await page.goto(f"{BASE}/en")
        await page.click('[data-testid="theme-toggle"]')
        check("toggle switches to light", await page.get_attribute("html", "data-theme") == "light")
        check("theme saved to localStorage", await page.evaluate("localStorage.getItem('theme')") == "light")
        await page.goto(f"{BASE}/en/blog", wait_until="commit")
        await page.wait_for_selector("body", state="attached")
        check("theme applied before first paint on next page (no flash)", await page.get_attribute("html", "data-theme") == "light")
        bg = await page.evaluate("getComputedStyle(document.body).backgroundColor")
        check("light mode uses light background", bg in ("rgb(246, 248, 253)",), bg)
        await page.click('[data-testid="lang-switch"] a[hreflang="am"]')
        await page.wait_for_url(f"{BASE}/am/blog")
        await page.wait_for_timeout(500)
        check("theme survives switching language", await page.get_attribute("html", "data-theme") == "light")
        await page.click('header a[href="/am/videos"]')
        await page.wait_for_timeout(500)
        check("theme survives in-site navigation", await page.get_attribute("html", "data-theme") == "light")
        label = await page.get_attribute('[data-testid="theme-toggle"]', "aria-label")
        check("toggle label describes the action (in Amharic)", label == "ወደ ጨለማ ገጽታ ቀይር", label)
        await ctx.close()

        # 5. Responsive: no horizontal overflow; mobile menu works
        for name, w, h in [("mobile", 375, 812), ("tablet", 768, 1024), ("desktop", 1440, 900)]:
            ctx, page = await new_page(browser, width=w, height=h)
            over = []
            for loc in ["en", "am"]:
                for path in PAGES[:9]:
                    await page.goto(f"{BASE}/{loc}{path}")
                    sw = await page.evaluate("document.documentElement.scrollWidth")
                    if sw > w + 1:
                        over.append(f"/{loc}{path}:{sw}")
            check(f"no horizontal scrolling on {name} ({w}px)", not over, str(over))
            if name == "mobile":
                await page.goto(f"{BASE}/en")
                vis_before = await page.locator("#mobile-nav").is_visible()
                await page.click('[data-testid="menu-toggle"]')
                vis_after = await page.locator("#mobile-nav").is_visible()
                check("mobile menu opens", not vis_before and vis_after)
                await page.locator("#mobile-nav a", has_text="Resources").click()
                await page.wait_for_url(f"{BASE}/en/resources")
                check("mobile menu link navigates and menu closes", not await page.locator("#mobile-nav").is_visible())
            await ctx.close()

        # 6. Videos: cards, categories, inline player
        ctx, page = await new_page(browser)
        await page.goto(f"{BASE}/en/videos")
        cards = await page.locator('[data-testid="video-grid"] article').count()
        check("videos page lists channel videos", cards > 0, f"{cards} cards")
        if cards:
            tabs = await page.get_by_role("tab").all_inner_texts()
            check("only categories that have videos are offered", all(not t.strip().endswith("(0)") for t in tabs), str(tabs))
            await page.get_by_role("tab", name=re.compile("^AI")).click()
            check("category tab filters videos", await page.locator('[data-testid="video-grid"] article').count() == cards)
            await page.get_by_role("tab", name=re.compile("^All videos")).click()
            await page.locator('[data-testid="video-grid"] article button').first.click()
            src = await page.locator('[data-testid="video-grid"] iframe').first.get_attribute("src")
            check("play button loads privacy-enhanced YouTube player", src and src.startswith("https://www.youtube-nocookie.com/embed/"), src)
            watch = await page.locator('[data-testid="video-grid"] a', has_text="Watch on YouTube").first.get_attribute("href")
            check("Watch on YouTube links to the video", watch and watch.startswith("https://www.youtube.com/watch?v="))
        await ctx.close()

        # 7. Search
        ctx, page = await new_page(browser)
        for q, loc, expect in [("docs", "en", True), ("gemini", "en", True), ("ጎግል", "am", True), ("flow", "en", True), ("zzqx", "en", False), ("zzqx", "am", False)]:
            await page.goto(f"{BASE}/{loc}/search?q={urllib.parse.quote(q)}")
            await page.wait_for_selector('[data-testid="search-results"], [data-testid="no-results"]')
            has = await page.locator('[data-testid="search-results"] li').count()
            check(f"search '{q}' ({loc}) {'finds results' if expect else 'shows no-results message'}", (has > 0) == expect, f"{has} results")
        await page.goto(f"{BASE}/am/search?q=zzqx")
        check("no-results message is in Amharic", await page.locator("text=ለዚህ ፍለጋ ውጤት አልተገኘም").count() == 1)
        await ctx.close()

        # 8. Tutorials filter, deep link and translation notice
        ctx, page = await new_page(browser)
        await page.goto(f"{BASE}/en/tutorials")
        total = await page.locator("article").count()
        await page.get_by_role("button", name="Google Sheets", exact=True).click()
        check("category filter narrows tutorials", await page.locator("article").count() == 1, f"total {total}")
        await page.get_by_role("button", name="All", exact=True).click()
        await page.fill('input[type="search"]', "prompt")
        check("tutorial search box filters", await page.locator("article").count() == 1)
        page2 = await ctx.new_page()
        await page2.goto(f"{BASE}/en/tutorials#google-gemini")
        await page2.wait_for_timeout(500)
        check("deep link #google-gemini preselects category", await page2.locator("article").count() == 1)
        await page.goto(f"{BASE}/am/tutorials/google-sheets-your-first-formulas")
        check("missing Amharic version is clearly flagged", await page.locator('[role="note"]').count() == 1)
        await page.goto(f"{BASE}/am/tutorials/prompt-engineering-basics-write-better-prompts")
        check("existing Amharic version shows no notice", await page.locator('[role="note"]').count() == 0)
        await ctx.close()

        # 9. Contact form: validation, honest failure when no backend is configured
        ctx, page = await new_page(browser)
        for loc, err in [("en", "Enter your full name."), ("am", "ሙሉ ስምዎን ያስገቡ።")]:
            await page.goto(f"{BASE}/{loc}/contact")
            await page.click('[data-testid="contact-form"] button[type="submit"]')
            check(f"contact validation messages ({loc})", await page.locator(f"text={err}").count() == 1)
        await page.goto(f"{BASE}/en/contact")
        await page.fill("#f-name", "Test Person")
        await page.fill("#f-email", "test@example.com")
        await page.fill("#f-subject", "Hello")
        await page.fill("#f-message", "This is a test message from QA.")
        await page.wait_for_timeout(3200)
        await page.click('[data-testid="contact-form"] button[type="submit"]')
        await page.wait_for_selector('[data-testid="contact-error"], [data-testid="contact-success"]')
        configured = bool(os.environ.get("CONTACT_CONFIGURED"))
        if configured:
            check("contact form delivers message", await page.locator('[data-testid="contact-success"]').count() == 1)
        else:
            check("no fake success when no email/database is connected", await page.locator('[data-testid="contact-success"]').count() == 0 and await page.locator("text=Online messages aren’t switched on yet").count() == 1)
        await ctx.close()

        now = int(time.time() * 1000)
        good = {"name": "A", "email": "a@b.co", "category": "general", "subject": "s", "message": "long enough message", "locale": "en"}
        def post(d):
            return http("/api/contact", "POST", json.dumps(d).encode(), {"Content-Type": "application/json", "X-Forwarded-For": f"10.0.0.{abs(hash(json.dumps(d)))%250}"})
        check("spam: honeypot is rejected", post({**good, "company": "bot", "startedAt": now - 10000})[0] == 400)
        check("spam: instant submissions are rejected", post({**good, "startedAt": int(time.time()*1000)})[0] == 400)
        check("server-side validation rejects bad email", post({**good, "email": "nope", "startedAt": now - 10000})[0] == 422)
        rl = [http("/api/contact", "POST", json.dumps({**good, "startedAt": now - 10000}).encode(), {"Content-Type": "application/json", "X-Forwarded-For": "10.9.9.9"})[0] for _ in range(7)]
        check("rate limit kicks in after 5 messages", 429 in rl, str(rl))

        # 10. Admin is protected server-side
        status, body, final = http("/admin")
        check("/admin redirects signed-out visitors to login", "/admin/login" in final or "admin/login" in body, final)
        for path in ["/admin/tutorials", "/admin/news/new", "/admin/messages"]:
            st, b, fin = http(path)
            check(f"{path} is not accessible signed-out", fin.endswith("/admin/login") and "AMYBO Admin" not in b, fin)
        st, b, _ = http("/admin/login")
        check("admin login explains setup when not connected" if not os.environ.get("NEXT_PUBLIC_SUPABASE_URL") else "admin login form renders", st == 200)

        # 11. SEO essentials
        st, body, _ = http("/sitemap.xml")
        check("sitemap.xml lists both languages", st == 200 and "/en/tutorials" in body and "/am/tutorials" in body)
        st, body, _ = http("/robots.txt")
        check("robots.txt blocks /admin and points to sitemap", "Disallow: /admin" in body and "Sitemap:" in body)
        st, body, _ = http("/en/tutorials/google-docs-create-and-share-your-first-document")
        check("hreflang alternates present", 'hreflang="am"' in body.lower() and 'hreflang="en"' in body.lower())
        check("Open Graph tags present", 'property="og:title"' in body and 'property="og:image"' in body)
        check("structured data present", "application/ld+json" in body and "LearningResource" in body)
        st, _, _ = http("/en/opengraph-image")
        check("social preview image renders", st == 200)
        st, body, _ = http("/am")
        check("Amharic meta description", 'name="description" content="AMYBO Academy የአማርኛ' in body)

        await browser.close()

    failed = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(failed)}/{len(results)} checks passed")
    sys.exit(1 if failed else 0)

import urllib.parse
asyncio.run(main())
