import { contactLinks, siteConfig } from "@/config/site";
import { buildGeneralWhatsAppUrl } from "@/lib/booking-search";

const { contact } = siteConfig;

type ContactRow = {
  label: string;
  value: string;
  href?: string;
  external?: boolean;
};

const rows: ContactRow[] = [
  { label: "Phone", value: contact.phone.display, href: contactLinks.phone },
  {
    label: "WhatsApp",
    value: contact.phone.display,
    href: buildGeneralWhatsAppUrl(),
    external: true,
  },
  ...(contact.email ? [{ label: "Email", value: contact.email, href: contactLinks.email }] : []),
  { label: "Operating from", value: siteConfig.airport.name },
  { label: "Hours", value: "Open 24 hours a day, every day" },
  ...(siteConfig.licensed ? [{ label: "Licence", value: "Licensed private hire operator" }] : []),
];

export function ContactSection() {
  return (
    <section id="contact" aria-labelledby="contact-heading" className="border-t py-16 sm:py-24">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
        <div className="lg:col-span-5">
          <h2
            id="contact-heading"
            className="text-4xl leading-tight tracking-[-0.015em] sm:text-5xl"
          >
            Contact us
          </h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-muted-foreground">
            Call or send a WhatsApp message about a new journey or a booking you already have. The
            phone is answered day and night.
          </p>
        </div>

        <dl className="border-b lg:col-span-7">
          {rows.map(({ label, value, href, external }) => (
            <div
              key={label}
              className="grid gap-1 border-t py-4 sm:grid-cols-[10rem_minmax(0,1fr)] sm:items-center sm:gap-6"
            >
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="font-semibold break-words">
                {href ? (
                  <a
                    href={href}
                    {...(external && { target: "_blank", rel: "noopener noreferrer" })}
                    className="inline-flex min-h-11 items-center underline-offset-4 hover:underline"
                  >
                    {value}
                  </a>
                ) : (
                  value
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
