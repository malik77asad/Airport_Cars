import type { Metadata, Viewport } from "next";
import { Marcellus, Plus_Jakarta_Sans } from "next/font/google";

import { FloatingContact } from "@/components/floating-contact";
import { MotionProvider } from "@/components/motion-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { areas } from "@/config/content";
import { siteConfig } from "@/config/site";
import { cn, toJsonLd } from "@/lib/utils";

import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-jakarta",
});

// Headings and prices. It has a single weight.
const marcellus = Marcellus({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--font-marcellus",
});

const defaultTitle = `${siteConfig.name} | ${siteConfig.tagline}`;
const sameAs = Object.values(siteConfig.social).filter((url): url is string => Boolean(url));

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: {
    default: defaultTitle,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    siteName: siteConfig.name,
    title: defaultTitle,
    description: siteConfig.description,
  },
  twitter: {
    card: "summary_large_image",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: siteConfig.themeColor,
};

const taxiServiceJsonLd = toJsonLd({
  "@context": "https://schema.org",
  "@type": "TaxiService",
  name: siteConfig.name,
  url: siteConfig.siteUrl,
  serviceType: "Airport taxi and transfers",
  areaServed: [
    { "@type": "Airport", name: siteConfig.airport.name },
    ...areas.map((area) => ({
      "@type": "Place",
      name: area.area,
    })),
  ],
  hoursAvailable: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    opens: "00:00",
    closes: "23:59",
  },
  availableChannel: {
    "@type": "ServiceChannel",
    servicePhone: {
      "@type": "ContactPoint",
      telephone: siteConfig.contact.phone.e164,
      contactType: "bookings",
      availableLanguage: "English",
    },
  },
  provider: {
    "@type": "Organization",
    name: siteConfig.name,
    url: siteConfig.siteUrl,
    telephone: siteConfig.contact.phone.e164,
    logo: `${siteConfig.siteUrl}/apple-icon`,
    ...(sameAs.length > 0 && { sameAs }),
  },
});

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en-GB"
      data-scroll-behavior="smooth"
      className={cn(jakarta.variable, marcellus.variable)}
    >
      <head>
        <noscript>
          <style>{"[data-reveal]{opacity:1!important;transform:none!important}"}</style>
        </noscript>
      </head>

      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only z-50 rounded-full bg-primary px-6 py-4 font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
        >
          Skip to content
        </a>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: taxiServiceJsonLd }}
        />

        <MotionProvider>
          <SiteHeader />
          {children}
          <SiteFooter />
        </MotionProvider>
        <FloatingContact />
      </body>
    </html>
  );
}
