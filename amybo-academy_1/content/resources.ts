import type { Resource } from "@/lib/content/types";

/**
 * External resources. Only official sites of the organizations that run them.
 * Each URL was checked to load before launch; re-check periodically.
 */
export const resources: Resource[] = [
  // Google learning
  {
    id: "r-google-workspace-learning",
    category: "google",
    free: true,
    url: "https://support.google.com/a/users/",
    title: { en: "Google Workspace Learning Center", am: "የጎግል ወርክስፔስ መማሪያ ማዕከል" },
    description: {
      en: "Google’s official guides for Docs, Sheets, Slides, Forms, Drive, Gmail and more.",
      am: "ለDocs፣ Sheets፣ Slides፣ Forms፣ Drive፣ Gmail እና ለሌሎችም የጎግል ይፋዊ መመሪያዎች።",
    },
  },
  {
    id: "r-grow-with-google",
    category: "google",
    free: true,
    url: "https://grow.google/",
    title: { en: "Grow with Google", am: "Grow with Google" },
    description: {
      en: "Google’s training programs and tools for digital skills, careers and businesses.",
      am: "ለዲጂታል ክህሎት፣ ለሙያና ለንግድ የሚሆኑ የጎግል የስልጠና ፕሮግራሞችና መሣሪያዎች።",
    },
  },
  {
    id: "r-skillshop",
    category: "google",
    free: true,
    url: "https://skillshop.withgoogle.com/",
    title: { en: "Google Skillshop", am: "ጎግል ስኪልሾፕ" },
    description: {
      en: "Free courses and certifications for Google’s professional tools.",
      am: "ለጎግል የሙያ መሣሪያዎች ነጻ ኮርሶችና የምስክር ወረቀቶች።",
    },
  },
  {
    id: "r-applied-digital-skills",
    category: "digital-skills",
    free: true,
    url: "https://applieddigitalskills.withgoogle.com/",
    title: { en: "Applied Digital Skills", am: "Applied Digital Skills" },
    description: {
      en: "Free, video-based lessons from Google on practical digital skills for students and adults.",
      am: "ለተማሪዎችና ለአዋቂዎች ተግባራዊ ዲጂታል ክህሎቶችን የሚያስተምሩ የጎግል ነጻ የቪዲዮ ትምህርቶች።",
    },
  },
  {
    id: "r-google-safety-center",
    category: "digital-skills",
    free: true,
    url: "https://safety.google/",
    title: { en: "Google Safety Center", am: "የጎግል የደህንነት ማዕከል" },
    description: {
      en: "How to keep your accounts, devices and family safer online.",
      am: "አካውንቶችዎን፣ መሣሪያዎችዎንና ቤተሰብዎን በኦንላይን ደህንነቱ በተጠበቀ ሁኔታ ማቆየት።",
    },
  },
  // AI tools
  {
    id: "r-gemini",
    category: "ai-tools",
    free: true,
    url: "https://gemini.google.com/",
    title: { en: "Google Gemini", am: "ጎግል ጀሚናይ" },
    description: {
      en: "Google’s AI assistant for writing, research and planning. Free tier available.",
      am: "ለጽሑፍ፣ ለጥናትና ለዕቅድ የጎግል AI ረዳት። ነጻ አገልግሎት አለው።",
    },
  },
  {
    id: "r-notebooklm",
    category: "ai-tools",
    free: true,
    url: "https://notebooklm.google.com/",
    title: { en: "NotebookLM", am: "NotebookLM" },
    description: {
      en: "Upload your own documents and ask questions, get summaries and study guides grounded in them.",
      am: "የራስዎን ሰነዶች ጭነው ጥያቄ ይጠይቁ፤ በሰነዶቹ ላይ የተመሠረቱ ማጠቃለያዎችንና የጥናት መመሪያዎችን ያግኙ።",
    },
  },
  {
    id: "r-chatgpt",
    category: "ai-tools",
    free: true,
    url: "https://chatgpt.com/",
    title: { en: "ChatGPT", am: "ቻትጂፒቲ" },
    description: {
      en: "OpenAI’s AI assistant. Free tier available.",
      am: "የOpenAI የAI ረዳት። ነጻ አገልግሎት አለው።",
    },
  },
  {
    id: "r-claude",
    category: "ai-tools",
    free: true,
    url: "https://claude.ai/",
    title: { en: "Claude", am: "ክሎድ" },
    description: {
      en: "Anthropic’s AI assistant, strong with long documents and writing. Free tier available.",
      am: "በረጅም ሰነዶችና በጽሑፍ ጠንካራ የሆነ የAnthropic AI ረዳት። ነጻ አገልግሎት አለው።",
    },
  },
  // Productivity
  {
    id: "r-google-keep",
    category: "productivity",
    free: true,
    url: "https://keep.google.com/",
    title: { en: "Google Keep", am: "ጎግል ኪፕ" },
    description: {
      en: "Quick notes, checklists and reminders that sync across your devices.",
      am: "በሁሉም መሣሪያዎችዎ የሚመሳሰሉ ፈጣን ማስታወሻዎች፣ የማረጋገጫ ዝርዝሮችና አስታዋሾች።",
    },
  },
  {
    id: "r-canva",
    category: "productivity",
    free: true,
    url: "https://www.canva.com/",
    title: { en: "Canva", am: "ካንቫ" },
    description: {
      en: "Design posters, presentations and social posts from templates. Free plan available.",
      am: "ፖስተሮችን፣ ገለጻዎችንና የማኅበራዊ ሚዲያ ልጥፎችን ከአብነቶች ይንደፉ። ነጻ ዕቅድ አለው።",
    },
  },
  // Prompting
  {
    id: "r-google-prompting",
    category: "prompting",
    free: true,
    url: "https://ai.google.dev/gemini-api/docs/prompting-strategies",
    title: { en: "Google: prompt design strategies", am: "ጎግል፦ የፕሮምፕት ንድፍ ስልቶች" },
    description: {
      en: "Google’s guide to writing effective prompts for Gemini.",
      am: "ለጀሚናይ ውጤታማ ፕሮምፕቶችን ስለ መጻፍ የጎግል መመሪያ።",
    },
  },
  {
    id: "r-openai-prompting",
    category: "prompting",
    free: true,
    url: "https://developers.openai.com/api/docs/guides/prompt-engineering",
    title: { en: "OpenAI: prompt engineering guide", am: "OpenAI፦ የፕሮምፕት ምህንድስና መመሪያ" },
    description: {
      en: "OpenAI’s official strategies for getting better results.",
      am: "የተሻለ ውጤት ለማግኘት የOpenAI ይፋዊ ስልቶች።",
    },
  },
  {
    id: "r-anthropic-prompting",
    category: "prompting",
    free: true,
    url: "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview",
    title: { en: "Anthropic: prompt engineering overview", am: "Anthropic፦ የፕሮምፕት ምህንድስና አጠቃላይ እይታ" },
    description: {
      en: "Anthropic’s guide to clear, effective prompts for Claude.",
      am: "ለክሎድ ግልጽና ውጤታማ ፕሮምፕቶችን ስለ መጻፍ የAnthropic መመሪያ።",
    },
  },
  // Learning platforms
  {
    id: "r-khan-academy",
    category: "education",
    free: true,
    url: "https://www.khanacademy.org/",
    title: { en: "Khan Academy", am: "ካን አካዳሚ" },
    description: {
      en: "Free courses in maths, science, computing and more.",
      am: "በሂሳብ፣ በሳይንስ፣ በኮምፒውቲንግና በሌሎችም ነጻ ኮርሶች።",
    },
  },
  {
    id: "r-freecodecamp",
    category: "education",
    free: true,
    url: "https://www.freecodecamp.org/",
    title: { en: "freeCodeCamp", am: "freeCodeCamp" },
    description: {
      en: "Learn web development and programming for free, with certifications.",
      am: "የድረ ገጽ ልማትንና ፕሮግራሚንግን በነጻ ይማሩ፤ የምስክር ወረቀትም ያገኛሉ።",
    },
  },
  {
    id: "r-coursera",
    category: "education",
    free: false,
    url: "https://www.coursera.org/",
    title: { en: "Coursera", am: "ኮርሴራ" },
    description: {
      en: "University and industry courses, including Google’s professional certificates. Many courses can be audited for free.",
      am: "የዩኒቨርሲቲና የኢንዱስትሪ ኮርሶች፤ የጎግል ሙያዊ ሰርተፊኬቶችንም ጨምሮ። ብዙ ኮርሶችን በነጻ መከታተል ይቻላል።",
    },
  },
];
