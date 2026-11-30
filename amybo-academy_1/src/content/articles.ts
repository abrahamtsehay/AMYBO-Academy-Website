import type { Article } from "@/lib/content/types";

/**
 * Starter blog articles (evergreen guides — review before launch).
 * News is intentionally empty: news must be written and reviewed by a person
 * before publication. Add news from the admin dashboard once Supabase is connected,
 * or add entries here with status "published" after review.
 */
export const blogPosts: Article[] = [
  {
    id: "b-learn-in-your-language",
    kind: "blog",
    slug: "why-learn-technology-in-your-own-language",
    category: "learning",
    tags: ["learning", "amharic", "digital skills"],
    status: "published",
    featured: true,
    publishedAt: "2026-11-30",
    author: { name: "AMYBO Academy" },
    title: {
      en: "Why learn technology in your own language",
      am: "ቴክኖሎጂን በራስ ቋንቋ መማር ለምን ይጠቅማል",
    },
    excerpt: {
      en: "When the language isn’t a barrier, you can focus on the skill itself. Here is how we approach teaching Google tools and AI in Amharic.",
      am: "ቋንቋ እንቅፋት ካልሆነ በክህሎቱ ላይ ማተኮር ይችላሉ። የጎግል መሣሪያዎችንና AIን በአማርኛ የምናስተምርበት መንገድ ይኸው።",
    },
    body: {
      en: `Learning a new tool already asks a lot of you: new buttons, new words, new habits. When the lesson is also in a language you are less comfortable in, you spend energy on two problems at once.

## Focus on the skill, not the translation

Teaching in Amharic lets learners spend their attention on *what to do and why*. Menu names and buttons often stay in English inside the apps themselves — so our lessons show the English label on screen and explain it in Amharic.

## Words that travel

Some technical words don’t have a settled Amharic equivalent yet. Where that happens we use the word people actually see in the app (for example **Share**, **Prompt**, **Drive**) and explain the meaning, rather than inventing a term nobody will recognize.

## Learn by doing

Every tutorial on this site is built around a real task — sharing a document with a colleague, marking a quiz, writing a clearer prompt. Watch the video, follow the written steps, then try it on your own work.

## Bring your questions

If something isn’t clear, ask in our WhatsApp community or Telegram channel. The questions you send shape the next lessons.`,
      am: "",
    },
  },
  {
    id: "b-responsible-ai-habits",
    kind: "blog",
    slug: "five-habits-for-using-ai-tools-responsibly",
    category: "guides",
    tags: ["ai", "safety", "chatgpt", "gemini"],
    status: "published",
    publishedAt: "2026-11-30",
    author: { name: "AMYBO Academy" },
    title: {
      en: "Five habits for using AI tools responsibly",
      am: "AI መሣሪያዎችን በኃላፊነት ለመጠቀም አምስት ልምዶች",
    },
    excerpt: {
      en: "AI assistants are useful and imperfect. These five habits help you get the benefits without the common mistakes.",
      am: "የAI ረዳቶች ጠቃሚ ቢሆኑም ፍጹም አይደሉም። እነዚህ አምስት ልምዶች የተለመዱ ስህተቶችን አስወግደው ጥቅሙን እንዲያገኙ ያግዙዎታል።",
    },
    body: {
      en: `Tools like Gemini, ChatGPT and Claude can save hours of work. They can also be wrong, and they don’t know what you didn’t tell them. These habits keep you in control.

## 1. Treat answers as drafts

Read everything before you use it. You are the editor — the AI is a fast first-draft writer.

## 2. Verify facts that matter

AI can state incorrect facts confidently. Check names, numbers, dates, prices, health and legal information against a trusted source before you rely on them.

## 3. Keep private information private

Don’t paste passwords, ID numbers, bank details or other people’s personal information into an AI chat.

## 4. Be honest about AI help

If AI helped you write something for school or work, follow your institution’s rules about disclosing it.

## 5. Give context, get quality

The more relevant context you give — audience, purpose, length, tone — the more useful the answer. See our tutorial on the four parts of a good prompt.`,
      am: "",
    },
  },
];

export const newsArticles: Article[] = [];
