import type { Metadata } from "next";
import { Check } from "lucide-react";

import { CallButton, WhatsAppButton } from "@/components/cta-buttons";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";
import { messageChecklist } from "@/config/content";
import { contactLinks, siteConfig } from "@/config/site";
import { buildGeneralWhatsAppUrl } from "@/lib/booking-search";
import { pageMetadata } from "@/lib/utils";

const { contact } = siteConfig;

export const metadata: Metadata = pageMetadata(
  "/contact",
  "Contact Us",
  `Call or WhatsApp ${siteConfig.name} on ${contact.phone.display}. Open 24 hours a day, operating from ${siteConfig.airport.name}.`,
);

const details = [
  { label: "Hours", value: "Open 24 hours a day, every day" },
  { label: "Operating from", value: siteConfig.airport.name },
  ...(siteConfig.licensed ? [{ label: "Licence", value: "Licensed private hire operator" }] : []),
];

export default function ContactPage() {
  return (
    <main id="main" className="flex-1">
      <PageHero
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ]}
        title="Call or message us, day or night."
        lead="Book online in a minute, or tell us your journey and we will book it for you. The phone is answered 24 hours a day."
      />

      <section aria-labelledby="channels-heading" data-fab-avoid className="section-y">
        <h2 id="channels-heading" className="sr-only">
          Ways to reach us
        </h2>
        <div className="container-page grid gap-y-head">
          <Reveal className="grid gap-grid md:grid-cols-2">
            <div className="flex flex-col items-start rounded-lg border bg-card p-6 shadow-soft lg:p-8">
              <p className="eyebrow text-muted-foreground">Phone</p>
              <a
                href={contactLinks.phone}
                className="mt-4 inline-flex min-h-12 items-center font-heading type-h2 font-bold whitespace-nowrap tabular-nums"
              >
                <span className="sr-only">Call </span>
                <span className="link-underline">{contact.phone.display}</span>
              </a>
              <p className="mt-4 text-muted-foreground">
                Call to book a journey or change one you have.
              </p>
              <CallButton size="md" className="mt-6" />
            </div>
            <div className="flex flex-col items-start rounded-lg border bg-card p-6 shadow-soft lg:p-8">
              <p className="eyebrow text-muted-foreground">WhatsApp</p>
              <a
                href={buildGeneralWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex min-h-12 items-center font-heading type-h2 font-bold whitespace-nowrap tabular-nums"
              >
                <span className="sr-only">WhatsApp </span>
                <span className="link-underline">{contact.phone.display}</span>
              </a>
              <p className="mt-4 text-muted-foreground">
                Send your journey in writing and we reply with your fare.
              </p>
              <WhatsAppButton size="md" className="mt-6" />
            </div>
          </Reveal>

          <Reveal>
            <dl className="grid gap-y-6 sm:grid-cols-3 sm:gap-x-8">
              {details.map(({ label, value }) => (
                <div key={label}>
                  <dt className="eyebrow text-muted-foreground">{label}</dt>
                  <dd className="mt-2 font-semibold">{value}</dd>
                </div>
              ))}
              {contact.email && (
                <div>
                  <dt className="eyebrow text-muted-foreground">Email</dt>
                  <dd className="mt-2 font-semibold">
                    <a href={contactLinks.email} className="inline-flex min-h-12 items-center">
                      <span className="link-underline">{contact.email}</span>
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="checklist-heading" className="border-t bg-subtle section-y">
        <div className="container-page grid-page gap-y-head">
          <Reveal className="col-span-12 lg:col-span-5">
            <h2 id="checklist-heading" className="type-h2">
              What to include in your message.
            </h2>
            <p className="mt-6 max-w-sm text-muted-foreground">
              With these details we can work out your fare.
            </p>
          </Reveal>
          <Reveal className="col-span-12 lg:col-span-6 lg:col-start-7">
            <ul className="border-t">
              {messageChecklist.map((item) => (
                <li key={item} className="flex items-center gap-4 border-b py-4 type-lead">
                  <Check aria-hidden className="size-5 shrink-0 text-muted-foreground" />
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
