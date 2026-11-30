/**
 * Central site configuration. Official links only — do not add accounts here
 * that AMYBO Academy does not own.
 */
export const site = {
  name: "AMYBO Academy",
  shortName: "AMYBO",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  youtube: {
    handle: "@amybo-abraham",
    channelUrl: "https://youtube.com/@amybo-abraham?si=z8_6m7Qkp7bgRjQH",
    subscribeUrl: "https://www.youtube.com/@amybo-abraham?sub_confirmation=1",
    // Public channel ID for the official channel (used for the free RSS feed).
    // Can be overridden with the YOUTUBE_CHANNEL_ID environment variable.
    channelId: "UCV2ucdOUAuNnJWY3piKQstA",
  },
  social: {
    youtube: "https://youtube.com/@amybo-abraham?si=z8_6m7Qkp7bgRjQH",
    tiktok: "https://tiktok.com/@abrahamtsehayjemb",
    facebook: "https://www.facebook.com/share/1Cwe98GnYY/",
    whatsapp: "https://chat.whatsapp.com/KSH1VjkjYDR4z1qXra3LaL?s=cl&p=a&mlu=0&ilr=0",
    telegram: "https://t.me/amyboaca",
  },
} as const;

export type SocialKey = keyof typeof site.social;
