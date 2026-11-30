import "@fontsource-variable/inter";
import "@fontsource-variable/sora";
import "@fontsource-variable/noto-sans-ethiopic";
import "../globals.css";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ThemeScript, ThemeSync } from "@/components/theme";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: "Admin | AMYBO Academy",
  robots: { index: false, follow: false },
  icons: { icon: "/icon.svg" },
};

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-dvh bg-bg">
        <ThemeScript />
        <ThemeSync />
        <Suspense fallback={<p className="p-10 text-muted">Loading…</p>}>{children}</Suspense>
      </body>
    </html>
  );
}
