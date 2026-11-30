import type { Tutorial } from "@/lib/content/types";

/**
 * Starter tutorials (local content). These are evergreen how-to lessons written as
 * a starting point — review and edit them, or replace them from the admin dashboard
 * once Supabase is connected. Amharic text that hasn't been written yet is left
 * empty on purpose: the site shows a "not yet available in Amharic" notice instead
 * of a machine guess.
 */
export const tutorials: Tutorial[] = [
  {
    id: "t-docs-first-document",
    slug: "google-docs-create-and-share-your-first-document",
    category: "google-docs",
    level: "beginner",
    durationMinutes: 8,
    featured: true,
    status: "published",
    publishedAt: "2026-11-30",
    tags: ["google docs", "sharing", "beginner"],
    title: {
      en: "Google Docs: create and share your first document",
      am: "ጎግል ዶክስ፦ የመጀመሪያ ሰነድዎን መፍጠርና ማጋራት",
    },
    summary: {
      en: "Start a new document, format it clearly, and share it with the right level of access — Viewer, Commenter or Editor.",
      am: "አዲስ ሰነድ ይጀምሩ፣ በግልጽ ያደራጁት፣ እና ተገቢውን የመዳረሻ ደረጃ — ተመልካች፣ አስተያየት ሰጪ ወይም አርታዒ — በመስጠት ያጋሩት።",
    },
    body: {
      en: `Google Docs is a free word processor that runs in your browser and saves automatically to Google Drive. All you need is a Google account.

## Create a document

1. Go to **docs.google.com** and sign in with your Google account.
2. Click **Blank document** (the large “+” tile). A shortcut: type **docs.new** in your browser’s address bar.
3. Click **Untitled document** in the top-left corner and give the file a clear name.

Every change is saved to Drive automatically — there is no Save button.

## Format it so it’s easy to read

- Use **Heading 1** and **Heading 2** from the style menu (it says “Normal text”) for section titles. Headings also build the document outline on the left.
- Select text and press **Ctrl + B** (or **⌘ + B** on Mac) for bold.
- Use **Insert → Table** for simple tables and **Insert → Image** for pictures.

## Share it

1. Click the blue **Share** button in the top-right corner.
2. Type the email addresses of the people you want to invite.
3. Choose their access level:
   - **Viewer** — can read only.
   - **Commenter** — can read and add comments or suggestions.
   - **Editor** — can change the document.
4. Click **Send**.

To share with a link instead, open **General access** in the same window and choose who can open the link.

## Tip

Give people the lowest access they need. If someone only needs to review your work, choose **Commenter** — they can suggest changes without overwriting yours.`,
      am: `ጎግል ዶክስ በብራውዘርዎ ውስጥ የሚሠራ፣ ሥራዎን በራሱ ወደ ጎግል ድራይቭ የሚያስቀምጥ ነጻ የጽሑፍ ማዘጋጃ ነው። የሚያስፈልግዎ የጎግል አካውንት ብቻ ነው።

## ሰነድ መፍጠር

1. ወደ **docs.google.com** ይሂዱ፤ በጎግል አካውንትዎ ይግቡ።
2. **Blank document** (ትልቁን “+” ምልክት) ይጫኑ። አቋራጭ፦ በብራውዘሩ አድራሻ መጻፊያ ላይ **docs.new** ብለው ይጻፉ።
3. ከላይ በግራ በኩል **Untitled document** የሚለውን ተጭነው ለፋይሉ ግልጽ ስም ይስጡት።

የሚያደርጉት እያንዳንዱ ለውጥ በራሱ ወደ ድራይቭ ይቀመጣል — የ“Save” ቁልፍ አያስፈልግም።

## ለማንበብ እንዲመች ማደራጀት

- ለክፍል ርዕሶች ከስታይል ምናሌው (“Normal text” የሚለው) **Heading 1** እና **Heading 2**ን ይጠቀሙ። ርዕሶቹ በግራ በኩል የሰነዱን ማውጫ ይሠራሉ።
- ጽሑፍ መርጠው **Ctrl + B** (በMac ላይ **⌘ + B**) ሲጫኑ ጽሑፉ ደማቅ ይሆናል።
- ለሠንጠረዥ **Insert → Table**፣ ለምስል ደግሞ **Insert → Image**ን ይጠቀሙ።

## ማጋራት

1. ከላይ በቀኝ በኩል ያለውን ሰማያዊውን **Share** ቁልፍ ይጫኑ።
2. ሊጋብዟቸው የሚፈልጓቸውን ሰዎች የኢሜይል አድራሻ ይጻፉ።
3. የመዳረሻ ደረጃቸውን ይምረጡ፦
   - **Viewer (ተመልካች)** — ማንበብ ብቻ ይችላል።
   - **Commenter (አስተያየት ሰጪ)** — ማንበብና አስተያየት ወይም የማሻሻያ ሐሳብ መስጠት ይችላል።
   - **Editor (አርታዒ)** — ሰነዱን መቀየር ይችላል።
4. **Send**ን ይጫኑ።

በሊንክ ማጋራት ከፈለጉ፣ በዚያው መስኮት **General access**ን ከፍተው ሊንኩን ማን መክፈት እንደሚችል ይምረጡ።

## ምክር

ለሰዎች የሚያስፈልጋቸውን ዝቅተኛውን መዳረሻ ብቻ ይስጡ። አንድ ሰው ሥራዎን መገምገም ብቻ ካለበት **Commenter**ን ይምረጡ — የእርስዎን ጽሑፍ ሳይሰርዝ ማሻሻያ ሊጠቁም ይችላል።`,
    },
  },
  {
    id: "t-sheets-formulas",
    slug: "google-sheets-your-first-formulas",
    category: "google-sheets",
    level: "beginner",
    durationMinutes: 10,
    featured: true,
    status: "published",
    publishedAt: "2026-11-30",
    tags: ["google sheets", "formulas", "SUM", "AVERAGE"],
    title: {
      en: "Google Sheets: your first formulas (SUM, AVERAGE, COUNT)",
      am: "ጎግል ሺትስ፦ የመጀመሪያ ቀመሮችዎ (SUM፣ AVERAGE፣ COUNT)",
    },
    summary: {
      en: "Add up a column, find an average and count entries — then copy a formula down a whole column in one move.",
      am: "የአንድን ዓምድ ድምር፣ አማካይ እና የገቡትን ቁጥሮች ብዛት ያስሉ — ከዚያም ቀመሩን በአንድ እንቅስቃሴ ወደ ሙሉ ዓምዱ ይቅዱ።",
    },
    body: {
      en: `Formulas let Google Sheets do the arithmetic for you, and they update automatically when your numbers change.

## Every formula starts with =

Click an empty cell and type \`=\`. Sheets now expects a formula. For example \`=5+3\` shows **8**.

## Add up a column with SUM

If your numbers are in cells B2 to B10, click the cell under them and type:

\`\`\`
=SUM(B2:B10)
\`\`\`

\`B2:B10\` is a **range** — every cell from B2 down to B10. Press **Enter**.

## Average and count

| Formula | What it does |
| --- | --- |
| \`=AVERAGE(B2:B10)\` | The average of the numbers in the range |
| \`=COUNT(B2:B10)\` | How many cells contain numbers |
| \`=MAX(B2:B10)\` / \`=MIN(B2:B10)\` | The largest / smallest number |

## Copy a formula down a column

Suppose column D should be quantity × price for each row. In D2 type \`=B2*C2\` and press Enter. Then:

1. Click D2.
2. Drag the small blue square in the cell’s bottom-right corner down to the last row.

Sheets adjusts the row numbers automatically: D3 becomes \`=B3*C3\`, and so on.

## Tip

If you see **#VALUE!**, one of the cells probably contains text instead of a number. Click it and check for spaces or letters.`,
      am: "",
    },
  },
  {
    id: "t-forms-quiz",
    slug: "google-forms-build-a-self-grading-quiz",
    category: "google-forms",
    level: "beginner",
    durationMinutes: 9,
    status: "published",
    publishedAt: "2026-11-30",
    tags: ["google forms", "quiz", "teachers"],
    title: {
      en: "Google Forms: build a quiz that grades itself",
      am: "ጎግል ፎርምስ፦ ራሱን የሚያርም ፈተና ማዘጋጀት",
    },
    summary: {
      en: "Turn a form into a quiz, set correct answers and points, and decide when students see their scores.",
      am: "ፎርምን ወደ ፈተና ይቀይሩ፣ ትክክለኛ መልሶችንና ነጥቦችን ያስቀምጡ፣ ተማሪዎች ውጤታቸውን መቼ እንደሚያዩ ይወስኑ።",
    },
    body: {
      en: `Google Forms can mark multiple-choice and checkbox questions for you — useful for teachers, trainers and anyone running a short test.

## Turn on quiz mode

1. Go to **forms.google.com** and start a **Blank form** (or type **forms.new**).
2. Open the **Settings** tab at the top.
3. Switch on **Make this a quiz**.

## Add a question with an answer key

1. Back on the **Questions** tab, add a **Multiple choice** question and its options.
2. Click **Answer key** under the question.
3. Select the correct option and set the number of points in the top-right.
4. Optionally click **Add answer feedback** to explain the right answer.

## Decide when scores are released

In **Settings → Release grades**, choose:

- **Immediately after each submission** — students see their score right away.
- **Later, after manual review** — you check answers (for example short-answer questions) before releasing.

## Collect and review responses

Click **Send** to share the quiz link. Responses and scores appear in the **Responses** tab, and you can open them in Google Sheets by clicking **Link to Sheets**.

## Tip

Use **Settings → Responses → Collect email addresses** so you know who submitted each response.`,
      am: "",
    },
  },
  {
    id: "t-gemini-start",
    slug: "getting-started-with-google-gemini",
    category: "google-gemini",
    level: "beginner",
    durationMinutes: 7,
    featured: true,
    status: "published",
    publishedAt: "2026-11-30",
    tags: ["gemini", "ai assistant", "beginner"],
    title: {
      en: "Getting started with Google Gemini",
      am: "ጎግል ጀሚናይን መጠቀም መጀመር",
    },
    summary: {
      en: "Open Gemini, ask your first questions, follow up to improve the answer — and check facts before you rely on them.",
      am: "ጀሚናይን ይክፈቱ፣ የመጀመሪያ ጥያቄዎችዎን ይጠይቁ፣ መልሱን ለማሻሻል ተጨማሪ ይጠይቁ — እና ከመጠቀምዎ በፊት እውነታዎችን ያረጋግጡ።",
    },
    body: {
      en: `Gemini is Google’s AI assistant. You can use it to draft text, explain a topic, summarize information or brainstorm ideas.

## Open Gemini

Go to **gemini.google.com** and sign in with your Google account. On Android phones, Gemini is also available as an app.

## Ask a clear first question

Type your request in the box at the bottom. Be specific about what you want:

> Explain what cloud storage is in simple language, in five short bullet points, for someone using a smartphone for the first time.

## Keep the conversation going

Gemini remembers the conversation, so you can refine the answer:

- “Make it shorter.”
- “Now write the same explanation in Amharic.”
- “Give me one real example for a small shop owner.”

## Check before you rely on it

AI assistants can make mistakes, including stating wrong facts confidently. For anything important — health, money, law, news or exact figures — confirm it with a trusted source.

## Protect your privacy

Don’t paste passwords, ID numbers or other people’s private information into any AI chat.`,
      am: "",
    },
  },
  {
    id: "t-prompt-basics",
    slug: "prompt-engineering-basics-write-better-prompts",
    category: "prompt-engineering",
    level: "beginner",
    durationMinutes: 8,
    featured: true,
    status: "published",
    publishedAt: "2026-11-30",
    tags: ["prompt engineering", "chatgpt", "gemini", "claude"],
    title: {
      en: "Prompt engineering basics: four parts of a good prompt",
      am: "የፕሮምፕት ጥበብ መሠረታዊ ነገሮች፦ የጥሩ ፕሮምፕት አራት ክፍሎች",
    },
    summary: {
      en: "A simple structure that works in Gemini, ChatGPT and Claude: give a role, the task, the context and the format you want.",
      am: "በጀሚናይ፣ በቻትጂፒቲ እና በክሎድ የሚሠራ ቀላል አወቃቀር፦ ሚና፣ ተግባር፣ ዐውድ እና የሚፈልጉትን ቅርጽ ይስጡ።",
    },
    body: {
      en: `A **prompt** is the instruction you give an AI tool. Clear prompts get better answers. This structure works with Gemini, ChatGPT, Claude and most other assistants.

## The four parts

1. **Role** — who the AI should act as. *“You are an experienced primary-school teacher.”*
2. **Task** — exactly what you want. *“Write five quiz questions about the water cycle.”*
3. **Context** — the details it can’t guess. *“The students are 10 years old and this is a revision lesson.”*
4. **Format** — how the answer should look. *“Multiple choice, four options each, with the answer key at the end.”*

## Before and after

**Vague:** “Write about the water cycle.”

**Clear:** “You are an experienced primary-school teacher. Write five multiple-choice quiz questions about the water cycle for 10-year-olds revising the topic. Give four options per question and put the answer key at the end.”

## Improve in rounds

Treat the first answer as a draft. Follow up with specific changes: “Make question 3 easier”, “Use simpler words”, “Translate the questions into Amharic.”

## Tip

If the answer isn’t what you expected, ask the AI what extra information it needs — then add it to your prompt.`,
      am: `**ፕሮምፕት** ለAI መሣሪያ የሚሰጡት መመሪያ ነው። ግልጽ ፕሮምፕት የተሻለ መልስ ያስገኛል። ይህ አወቃቀር በጀሚናይ፣ በቻትጂፒቲ፣ በክሎድ እና በአብዛኞቹ ሌሎች ረዳቶች ይሠራል።

## አራቱ ክፍሎች

1. **ሚና** — AIው ማንን ሆኖ እንዲሠራ። *“ልምድ ያለህ የአንደኛ ደረጃ ትምህርት ቤት መምህር ነህ።”*
2. **ተግባር** — በትክክል የሚፈልጉት ነገር። *“ስለ ውሃ ዑደት አምስት የፈተና ጥያቄዎችን ጻፍ።”*
3. **ዐውድ** — AIው ሊገምታቸው የማይችላቸው ዝርዝሮች። *“ተማሪዎቹ የ10 ዓመት ልጆች ናቸው፤ ይህ የክለሳ ትምህርት ነው።”*
4. **ቅርጽ** — መልሱ ምን መምሰል እንዳለበት። *“ምርጫ ያላቸው፣ እያንዳንዳቸው አራት አማራጮች ያሏቸው፣ የመልስ ቁልፉ መጨረሻ ላይ።”*

## በፊትና በኋላ

**ግልጽ ያልሆነ፦** “ስለ ውሃ ዑደት ጻፍ።”

**ግልጽ፦** “ልምድ ያለህ የአንደኛ ደረጃ ትምህርት ቤት መምህር ነህ። ርዕሱን ለሚከልሱ የ10 ዓመት ተማሪዎች ስለ ውሃ ዑደት አምስት ምርጫ ያላቸው የፈተና ጥያቄዎችን ጻፍ። ለእያንዳንዱ ጥያቄ አራት አማራጮች ስጥ፤ የመልስ ቁልፉን መጨረሻ ላይ አስቀምጥ።”

## በዙሮች ያሻሽሉ

የመጀመሪያውን መልስ እንደ ረቂቅ ይቁጠሩት። የተወሰኑ ለውጦችን ይጠይቁ፦ “ጥያቄ 3ን አቅልለው”፣ “ቀለል ያሉ ቃላትን ተጠቀም”፣ “ጥያቄዎቹን ወደ አማርኛ ተርጉም።”

## ምክር

መልሱ እንደጠበቁት ካልሆነ፣ AIውን ምን ተጨማሪ መረጃ እንደሚያስፈልገው ይጠይቁት — ከዚያ ያንን ወደ ፕሮምፕትዎ ይጨምሩ።`,
    },
  },
  {
    id: "t-account-security",
    slug: "protect-your-google-account-2-step-verification",
    category: "digital-literacy",
    level: "beginner",
    durationMinutes: 6,
    status: "published",
    publishedAt: "2026-11-30",
    tags: ["security", "google account", "2-step verification"],
    title: {
      en: "Protect your Google account with 2-Step Verification",
      am: "የጎግል አካውንትዎን በ2-ደረጃ ማረጋገጫ ይጠብቁ",
    },
    summary: {
      en: "Add a second sign-in step so a stolen password isn’t enough to get into your account, then run Google’s Security Checkup.",
      am: "የይለፍ ቃልዎ ቢሰረቅ እንኳ አካውንትዎ እንዳይከፈት ሁለተኛ የመግቢያ ደረጃ ይጨምሩ፤ ከዚያም የጎግልን የደህንነት ፍተሻ ያካሂዱ።",
    },
    body: {
      en: `Your Google account holds your email, files and photos. 2-Step Verification adds a second check when you sign in, so a password alone isn’t enough for someone else to get in.

## Turn on 2-Step Verification

1. Go to **myaccount.google.com** and sign in.
2. Open **Security** (it may be called **Security & sign-in**).
3. Select **2-Step Verification** and follow the steps.
4. Choose your second step — for example a prompt on your phone, a text message code, or an authenticator app.

## Save backup codes

In the 2-Step Verification settings, create **backup codes** and keep them somewhere safe offline. They let you sign in if you lose your phone.

## Run a Security Checkup

Visit **myaccount.google.com/security-checkup**. It lists devices signed in to your account, recent security events and third-party apps with access — remove anything you don’t recognize.

## Everyday habits

- Use a different password for every important account.
- Never share a sign-in code with anyone — Google will not call you to ask for it.
- Be careful with links in unexpected emails or messages that ask you to sign in.`,
      am: "",
    },
  },
];
