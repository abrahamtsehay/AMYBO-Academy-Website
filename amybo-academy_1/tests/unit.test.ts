import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { categorizeVideo, cleanDescription, parseYouTubeRss } from "../src/lib/youtube-parse.ts";
import { pick, switchLocalePath } from "../src/i18n/config.ts";
import en from "../src/i18n/dictionaries/en.ts";
import am from "../src/i18n/dictionaries/am.ts";

const xml = readFileSync(new URL("./fixtures/youtube-feed.xml", import.meta.url), "utf8");

test("parses the real AMYBO channel feed", () => {
  const videos = parseYouTubeRss(xml);
  assert.equal(videos.length, 4);
  const first = videos[0];
  assert.equal(first.id, "BCb35a_Yh-o");
  assert.equal(first.title, "በአዲሱ GOOGLE FLOW የ15 ሴኮንድ ቪዲዮ እንዴት መስራት እንችላለን?");
  assert.equal(first.publishedAt, "2026-11-27T16:34:44+00:00");
  assert.equal(first.url, "https://www.youtube.com/watch?v=BCb35a_Yh-o");
  assert.match(first.thumbnail, /^https:\/\/i\d?\.ytimg\.com\/vi\/BCb35a_Yh-o\//);
  assert.ok(first.description.startsWith("Learn how to create a 15-second AI video"));
});

test("strips links and sale promos from descriptions", () => {
  const v = parseYouTubeRss(xml).find((x) => x.id === "gPcG-pRDDPo")!;
  assert.ok(!v.description.includes("http"), v.description);
  assert.ok(!/sale/i.test(v.description), v.description);
  assert.ok(v.description.startsWith("Learn how to create an AI short drama"));
  assert.equal(cleanDescription("Line one\n\nhttps://x.y/z more"), "Line one more");
});

test("sorts videos into Google / AI / Digital skills", () => {
  assert.equal(categorizeVideo("How to share a Google Docs file", ""), "google");
  assert.equal(categorizeVideo("ChatGPT prompt tips", ""), "ai");
  assert.equal(categorizeVideo("በCLAUDE AI የማስታወቂያ ቪዲዮ አሰራር", ""), "ai");
  assert.equal(categorizeVideo("Keep your password safe", ""), "digital");
  for (const v of parseYouTubeRss(xml)) assert.equal(v.category, "ai", v.title);
});

test("handles empty or broken feeds without throwing", () => {
  assert.deepEqual(parseYouTubeRss("<feed></feed>"), []);
  assert.deepEqual(parseYouTubeRss("not xml"), []);
});

test("localized text falls back and reports it", () => {
  assert.deepEqual(pick({ en: "Hello", am: "" }, "am"), { value: "Hello", fallback: true });
  assert.deepEqual(pick({ en: "Hello", am: "ሰላም" }, "am"), { value: "ሰላም", fallback: false });
  assert.deepEqual(pick({}, "en"), { value: "", fallback: false });
});

test("language switch keeps the current page", () => {
  assert.equal(switchLocalePath("/en/tutorials/x", "am"), "/am/tutorials/x");
  assert.equal(switchLocalePath("/am", "en"), "/en");
});

test("Amharic dictionary translates every English key (no empty strings)", () => {
  const walk = (a: unknown, b: unknown, path: string) => {
    if (typeof a === "string") {
      assert.equal(typeof b, "string", path);
      assert.ok((b as string).trim().length > 0, `empty Amharic text at ${path}`);
      return;
    }
    if (Array.isArray(a)) {
      assert.ok(Array.isArray(b) && b.length === a.length, `array length mismatch at ${path}`);
      a.forEach((x, i) => walk(x, (b as unknown[])[i], `${path}[${i}]`));
      return;
    }
    for (const k of Object.keys(a as object)) walk((a as Record<string, unknown>)[k], (b as Record<string, unknown>)?.[k], `${path}.${k}`);
  };
  walk(en, am, "dict");
});
