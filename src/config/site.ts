/*
 * Single source of truth for brand and business details.
 * Safe to import from both server and client components (contains no secrets).
 */
const name = "Airport Cars";

// The one business number. Calls and WhatsApp both use it.
const phone = { display: "07402 916760", e164: "+447402916760" } as const;

const airport = {
  name: "Manchester Airport",
  terminals: ["Terminal 2", "Terminal 3"],
} as const;

export const siteConfig = {
  name,
  tagline: `Airport taxis to and from ${airport.name}`,
  description: `Taxis to and from ${airport.name}, ${airport.terminals.join(" and ")}. See your estimated price before you book.`,
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL,
  locale: "en_GB",
  themeColor: "#FFFFFF",

  airport,

  // The main pages, in navigation order. The sitemap lists them too.
  nav: [
    { label: "Home", href: "/" },
    { label: "Fleet", href: "/fleet" },
    { label: "Services", href: "/services" },
    { label: "Areas", href: "/areas" },
    { label: "FAQ", href: "/faq" },
    { label: "Contact", href: "/contact" },
  ],

  legalLinks: [
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms", href: "/terms" },
    { label: "Photo credits", href: "/fleet#photo-credits" },
  ],

  contact: {
    phone,
    // Digits only, international format, as https://wa.me/ expects.
    whatsapp: phone.e164.slice(1),
    // Optional: the email address is shown only when set.
    email: undefined as string | undefined,
    // No office: the business operates from the airport.
    serviceBase: "Manchester Airport, Manchester M90 1QX",
  },

  // Registered company details. Shown in the footer and legal pages only when set.
  companyName: undefined as string | undefined,
  companyNumber: undefined as string | undefined,

  // Whether the business holds a private hire operator licence. The number itself is never shown.
  licensed: true,

  // Optional profile URLs. Each is published (in structured data) only when set.
  social: {
    facebook: undefined as string | undefined,
    instagram: undefined as string | undefined,
    x: undefined as string | undefined,
  },
} as const;

export const contactLinks = {
  phone: `tel:${siteConfig.contact.phone.e164}`,
  email: siteConfig.contact.email && `mailto:${siteConfig.contact.email}`,
};
