import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Manrope, Noto_Sans_Devanagari } from "next/font/google";
import "./globals.css";
import QueryProvider from "@/components/providers/QueryProvider";
import AppShell from "@/components/layout/AppShell";
import { initializeTheme } from "@/lib/theme-preference";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["500", "700"],
  variable: "--font-deva",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://pginfo.business";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#4a2d4b" },
    { media: "(prefers-color-scheme: dark)", color: "#272330" },
  ],
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "PgInfo — Smart PG, Hostel & Co-Living Management Platform",
  description:
    "Manage your PG, hostel, co-living space, or rental flats in one platform. Automate rent & AutoPay collections, track live bed availability, resolve complaints, split electricity meters, and export reports.",
  keywords: [
    "PG management software",
    "hostel management app",
    "co-living management platform",
    "paying guest rent collection",
    "UPI AutoPay rent software",
    "bed availability tracker",
    "PG tenant management India",
    "PgInfo",
  ],
  authors: [{ name: "PgInfo" }],
  creator: "PgInfo",
  publisher: "PgInfo",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "PgInfo",
    title: "PgInfo — Smart PG, Hostel & Co-Living Management Platform",
    description:
      "Collect rent on time with AutoPay & WhatsApp reminders, track live bed vacancy, manage tenant KYC & complaints, and monitor bank settlements across every property.",
    images: [
      {
        url: "/assets/home.jpeg",
        width: 716,
        height: 1600,
        alt: "PgInfo Property Management Dashboard",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PgInfo — Smart PG, Hostel & Co-Living Management Platform",
    description:
      "Automate rent collection, track beds in real time, and manage every PG branch from one unified platform.",
    images: ["/assets/home.jpeg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${manrope.variable} ${bricolage.variable} ${notoDevanagari.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: initializeTheme }} />
      </head>
      <body className="min-h-screen bg-slate-50 font-sans antialiased text-slate-900">
        <QueryProvider>
          <AppShell>{children}</AppShell>
        </QueryProvider>
      </body>
    </html>
  );
}
