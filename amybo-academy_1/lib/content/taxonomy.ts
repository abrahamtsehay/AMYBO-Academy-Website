import type { LocalizedText } from "../../i18n/config.ts";

export type TutorialGroup = "google" | "ai" | "digital";

export type TutorialCategory = {
  id: string;
  group: TutorialGroup;
  label: LocalizedText;
  /** keywords used to auto-sort YouTube videos and power search */
  keywords: string[];
};

/**
 * Tutorial categories. To add a category, add an entry here — the tutorials page,
 * filters, admin dropdowns and search pick it up automatically.
 */
export const tutorialCategories: TutorialCategory[] = [
  // Google Products
  { id: "google-docs", group: "google", label: { en: "Google Docs", am: "ጎግል ዶክስ" }, keywords: ["google docs", "docs", "document", "ዶክ"] },
  { id: "google-sheets", group: "google", label: { en: "Google Sheets", am: "ጎግል ሺትስ" }, keywords: ["sheets", "spreadsheet", "excel", "formula", "ሺት"] },
  { id: "google-slides", group: "google", label: { en: "Google Slides", am: "ጎግል ስላይድስ" }, keywords: ["slides", "presentation", "ስላይድ"] },
  { id: "google-forms", group: "google", label: { en: "Google Forms", am: "ጎግል ፎርምስ" }, keywords: ["forms", "form", "quiz", "survey", "ፎርም"] },
  { id: "google-drive", group: "google", label: { en: "Google Drive", am: "ጎግል ድራይቭ" }, keywords: ["drive", "storage", "ድራይቭ"] },
  { id: "google-chrome", group: "google", label: { en: "Google Chrome", am: "ጎግል ክሮም" }, keywords: ["chrome", "browser", "extension", "ክሮም"] },
  { id: "google-search", group: "google", label: { en: "Google Search", am: "ጎግል ፍለጋ" }, keywords: ["google search", "search tips", "ፍለጋ"] },
  { id: "youtube-studio", group: "google", label: { en: "YouTube Studio", am: "ዩቲዩብ ስቱዲዮ" }, keywords: ["youtube studio", "youtube channel", "monetization", "ዩቲዩብ"] },
  { id: "google-workspace", group: "google", label: { en: "Google Workspace", am: "ጎግል ወርክስፔስ" }, keywords: ["workspace", "gmail", "calendar", "meet", "ጂሜይል"] },
  // Artificial Intelligence
  { id: "google-gemini", group: "ai", label: { en: "Google Gemini", am: "ጎግል ጀሚናይ" }, keywords: ["gemini", "bard", "notebooklm", "ጀሚናይ"] },
  { id: "chatgpt", group: "ai", label: { en: "ChatGPT", am: "ቻትጂፒቲ" }, keywords: ["chatgpt", "openai", "gpt", "ቻት ጂፒቲ"] },
  { id: "claude-ai", group: "ai", label: { en: "Claude AI", am: "ክሎድ AI" }, keywords: ["claude", "anthropic", "ክሎድ"] },
  { id: "ai-video-generation", group: "ai", label: { en: "AI Video Generation", am: "በAI ቪዲዮ መሥራት" }, keywords: ["ai video", "google flow", "veo", "sora", "runway", "kling", "seedance", "higgsfield", "video generation", "short drama"] },
  { id: "ai-image-generation", group: "ai", label: { en: "AI Image Generation", am: "በAI ምስል መሥራት" }, keywords: ["ai image", "image generation", "imagen", "midjourney", "dall", "nano banana"] },
  { id: "ai-productivity", group: "ai", label: { en: "AI Productivity Tools", am: "የAI ምርታማነት መሣሪያዎች" }, keywords: ["ai tools", "productivity", "copilot"] },
  { id: "prompt-engineering", group: "ai", label: { en: "Prompt Engineering", am: "የፕሮምፕት ጥበብ" }, keywords: ["prompt", "prompting", "ፕሮምፕት"] },
  { id: "ai-automation", group: "ai", label: { en: "AI Automation", am: "AI አውቶሜሽን" }, keywords: ["automation", "agent", "workflow", "zapier", "n8n"] },
  // Digital Skills
  { id: "digital-literacy", group: "digital", label: { en: "Digital Literacy", am: "ዲጂታል እውቀት" }, keywords: ["digital literacy", "security", "password", "safety", "ደህንነት"] },
  { id: "online-learning", group: "digital", label: { en: "Online Learning", am: "የኦንላይን ትምህርት" }, keywords: ["online learning", "course", "certificate", "ኮርስ"] },
  { id: "productivity", group: "digital", label: { en: "Productivity", am: "ምርታማነት" }, keywords: ["productivity", "time management", "ምርታማነት"] },
  { id: "technology-tips", group: "digital", label: { en: "Technology Tips", am: "የቴክኖሎጂ ምክሮች" }, keywords: ["tips", "tricks", "phone", "ምክር"] },
  { id: "internet-web-tools", group: "digital", label: { en: "Internet & Web Tools", am: "የኢንተርኔትና የድረ ገጽ መሣሪያዎች" }, keywords: ["internet", "website", "web tools", "ድረ ገጽ"] },
];

export const tutorialGroups: TutorialGroup[] = ["google", "ai", "digital"];

export const categoryById = (id: string) => tutorialCategories.find((c) => c.id === id);

export const newsCategories = [
  "ai-developments",
  "google-ai",
  "gemini",
  "openai",
  "ai-tools",
  "ai-video",
  "innovation",
  "digital-education",
  "emerging-tech",
] as const;
export type NewsCategory = (typeof newsCategories)[number];

export const blogCategories = ["guides", "explainers", "learning", "opinion", "productivity"] as const;
export type BlogCategory = (typeof blogCategories)[number];

export const resourceCategories = ["google", "ai-tools", "productivity", "prompting", "education", "digital-skills"] as const;
export type ResourceCategory = (typeof resourceCategories)[number];

/** Video categories used on the Videos page (auto-assigned from titles/descriptions). */
export const videoCategories = ["all", "google", "ai", "digital"] as const;
export type VideoCategory = (typeof videoCategories)[number];
