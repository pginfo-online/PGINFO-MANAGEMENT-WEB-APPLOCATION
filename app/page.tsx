import type { Metadata } from "next";
import LandingPage from "@/components/landing/LandingPage";
import { FAQ_ITEMS } from "@/components/landing/landingData";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://pginfo.business";

export const metadata: Metadata = {
  title: "PgInfo — PG, Hostel & Co-Living Management Software in India",
  description:
    "Manage your PG, hostel, co-living space, or rental flats with PgInfo. Automate rent & Cashfree AutoPay collections, track live bed vacancy, onboard tenants in 60 seconds, resolve complaints, and export financial reports.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "PgInfo — PG, Hostel & Co-Living Management Software in India",
    description:
      "Trusted by 20,000+ landlords and 50,000+ properties. Automate rent collection, track beds live, and manage every PG branch in one platform.",
    url: siteUrl,
    type: "website",
    images: [
      {
        url: "/assets/home.jpeg",
        width: 716,
        height: 1600,
        alt: "PgInfo Property Management App",
      },
    ],
  },
};

export default function RootLandingPage() {
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "PgInfo",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web, Android, iOS",
      url: siteUrl,
      description:
        "All-in-one PG, hostel, and co-living management platform for automated rent collection, Cashfree AutoPay, live bed matrix, tenant KYC, complaints, electricity meters, and financial reports.",
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: "4.8",
        ratingCount: "20000",
        bestRating: "5",
        worstRating: "1",
      },
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "INR",
        description: "Free workspace setup and guided property demo",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "PgInfo",
      url: siteUrl,
      logo: `${siteUrl}/assets/home.jpeg`,
      areaServed: "IN",
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: "support@pginfo.business",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ_ITEMS.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <LandingPage />
    </>
  );
}
