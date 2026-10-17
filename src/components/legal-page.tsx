import { contactLinks, siteConfig } from "@/config/site";
import { buildGeneralWhatsAppUrl } from "@/lib/booking-search";

const lastUpdated = new Intl.DateTimeFormat("en-GB", {
  month: "long",
  year: "numeric",
  timeZone: "Europe/London",
}).format(new Date());

type LegalPageProps = {
  title: string;
  intro: string;
  children: React.ReactNode;
};

export function LegalPage({ title, intro, children }: LegalPageProps) {
  return (
    <main id="main" className="flex-1 bg-card">
      <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <header className="border-b pb-8">
          <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
          <p className="mt-3 text-sm text-muted-foreground">Last updated: {lastUpdated}</p>
          <p className="mt-5 text-lg text-muted-foreground">{intro}</p>
        </header>
        <div className="text-foreground/85 [&_a]:font-medium [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-foreground [&_li]:mt-2 [&_p]:mt-4 [&_p]:leading-relaxed [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-6">
          {children}
        </div>
      </article>
    </main>
  );
}

export function LegalContactDetails() {
  const { contact } = siteConfig;
  return (
    <ul>
      <li>
        Phone: <a href={contactLinks.phone}>{contact.phone.display}</a>
      </li>
      <li>
        WhatsApp:{" "}
        <a href={buildGeneralWhatsAppUrl()} target="_blank" rel="noopener noreferrer">
          {contact.phone.display}
        </a>
      </li>
      {contact.email && (
        <li>
          Email: <a href={contactLinks.email}>{contact.email}</a>
        </li>
      )}
      <li>Operating from: {contact.serviceBase}</li>
    </ul>
  );
}

const companyDetails = [
  siteConfig.companyName,
  siteConfig.companyNumber && `company number ${siteConfig.companyNumber}`,
]
  .filter(Boolean)
  .join(", ");

/** The brand name, followed by the registered company details once they are set. */
export const operatorName = companyDetails
  ? `${siteConfig.name} (${companyDetails})`
  : siteConfig.name;
