import type { Metadata } from "next";
import { Check, Phone } from "lucide-react";

import { CallButton, WhatsAppButton, WhatsAppMark } from "@/components/cta-buttons";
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
          <Reveal className="grid gap-grid lg:grid-cols-2">
            <div className="flex flex-col items-start rounded-lg bg-card p-6 ring-1 ring-border sm:p-8 lg:p-10">
              <Phone aria-hidden strokeWidth={1.25} className="size-9 text-accent" />
              <p className="mt-6 font-heading text-2xl leading-snug lg:mt-14">Phone</p>
              <a
                href={contactLinks.phone}
                className="mt-1 inline-flex min-h-12 items-center font-heading text-[clamp(1.875rem,1.2rem+2.4vw,3rem)] leading-tight whitespace-nowrap"
              >
                <span className="sr-only">Call </span>
                <span className="link-underline">{contact.phone.display}</span>
              </a>
              <p className="mt-3 text-muted-foreground">
                Call to book a journey or change one you have.
              </p>
              <CallButton size="md" className="mt-7" />
            </div>
            <div className="flex flex-col items-start rounded-lg bg-card p-6 ring-1 ring-border sm:p-8 lg:p-10">
              <WhatsAppMark className="size-9" />
              <p className="mt-6 font-heading text-2xl leading-snug lg:mt-14">WhatsApp</p>
              <a
                href={buildGeneralWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex min-h-12 items-center font-heading text-[clamp(1.875rem,1.2rem+2.4vw,3rem)] leading-tight whitespace-nowrap"
              >
                <span className="sr-only">WhatsApp </span>
                <span className="link-underline">{contact.phone.display}</span>
              </a>
              <p className="mt-3 text-muted-foreground">
                Send your journey in writing and we reply with your fare.
              </p>
              <WhatsAppButton size="md" className="mt-7" />
            </div>
          </Reveal>

          <Reveal>
            <dl className="grid gap-x-8 border-b sm:auto-cols-fr sm:grid-flow-col">
              {details.map(({ label, value }) => (
                <div key={label} className="border-t py-5">
                  <dt className="text-sm text-muted-foreground">{label}</dt>
                  <dd className="mt-1 font-heading text-xl leading-snug">{value}</dd>
                </div>
              ))}
              {contact.email && (
                <div className="border-t py-5">
                  <dt className="text-sm text-muted-foreground">Email</dt>
                  <dd className="font-heading text-xl leading-snug">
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

      <section aria-labelledby="checklist-heading" className="bg-subtle section-y">
        <div className="container-page grid-page gap-y-head">
          <Reveal className="col-span-12 lg:col-span-5">
            <h2 id="checklist-heading" className="type-h2">
              What to include in your message.
            </h2>
            <p className="mt-5 max-w-sm type-lead text-muted-foreground">
              With these details we can work out your fare.
            </p>
          </Reveal>
          <Reveal className="col-span-12 lg:col-span-6 lg:col-start-7">
            <ul className="border-t">
              {messageChecklist.map((item) => (
                <li key={item} className="flex items-center gap-4 border-b py-5 type-lead">
                  <Check aria-hidden strokeWidth={1.5} className="size-5 shrink-0 text-accent" />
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
