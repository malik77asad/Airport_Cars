import { ArrowLink } from "@/components/arrow-link";
import { Reveal } from "@/components/reveal";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn, toJsonLd } from "@/lib/utils";

type Faq = { question: string; answer: string };

/** FAQPage structured data. Render it once per page, with every question shown on that page. */
export function FaqJsonLd({ faqs }: { faqs: readonly Faq[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: toJsonLd({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map(({ question, answer }) => ({
            "@type": "Question",
            name: question,
            acceptedAnswer: { "@type": "Answer", text: answer },
          })),
        }),
      }}
    />
  );
}

/** The animated accordion of questions; one answer is open at a time. */
export function FaqList({ faqs }: { faqs: readonly Faq[] }) {
  return (
    <Accordion type="single" collapsible className="border-t">
      {faqs.map(({ question, answer }) => (
        <AccordionItem key={question} value={question}>
          <AccordionTrigger className="py-5 font-heading text-xl leading-snug sm:py-7 sm:text-2xl">
            {question}
          </AccordionTrigger>
          <AccordionContent className="max-w-xl pr-14 pb-8 text-muted-foreground">
            {answer}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

type FaqSectionProps = {
  id: string;
  title: string;
  description?: string;
  faqs: readonly Faq[];
  moreHref?: string;
  className?: string;
};

export function FaqSection({ id, title, description, faqs, moreHref, className }: FaqSectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className={cn("section-y", className)}>
      <div className="container-page grid-page gap-y-head">
        <Reveal className="col-span-12 lg:sticky lg:top-32 lg:col-span-5 lg:self-start">
          <h2 id={`${id}-heading`} className="type-h2">
            {title}
          </h2>
          {description && (
            <p className="mt-4 max-w-sm type-lead text-muted-foreground">{description}</p>
          )}
        </Reveal>

        <Reveal className="col-span-12 lg:col-span-6 lg:col-start-7">
          <FaqList faqs={faqs} />
          {moreHref && (
            <ArrowLink href={moreHref} className="mt-5 text-base">
              More questions
            </ArrowLink>
          )}
        </Reveal>
      </div>
    </section>
  );
}
