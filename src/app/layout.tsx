import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SITE } from "@config/site";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Analytics } from "@/components/Analytics";
import { GoogleTag } from "@/components/GoogleTag";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name}｜MBTI×ラブタイプ 256通りの恋愛タイプ分析`, template: `%s｜${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  robots: SITE.allowIndexing ? { index: true, follow: true } : { index: false, follow: false },
  verification: SITE.gscVerification ? { google: SITE.gscVerification } : undefined,
  icons: { icon: "/icon.svg" },
  openGraph: { siteName: SITE.name, locale: SITE.locale, type: "website", images: ["/og/default.png"] },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#ffa8c4",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <head>
        <GoogleTag />
      </head>
      <body className="min-h-dvh">
        <Header />
        <main>{children}</main>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
