import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { toJsonLd } from "@/lib/utils";

type FaqSectionProps = {
  id: string;
  title: string;
  description?: string;
  faqs: readonly { question: string; answer: string }[];
  className?: string;
};

export function FaqSection({ id, title, description, faqs, className }: FaqSectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className={className}>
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
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 id={`${id}-heading`} className="text-4xl leading-tight tracking-[-0.015em] sm:text-5xl">
          {title}
        </h2>
        {description && (
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}

        <Accordion type="single" collapsible className="mt-10 max-w-3xl border-t">
          {faqs.map(({ question, answer }) => (
            <AccordionItem key={question} value={question} className="border-b">
              <AccordionTrigger className="min-h-11 rounded-none py-5 text-base font-semibold hover:no-underline">
                {question}
              </AccordionTrigger>
              <AccordionContent className="max-w-2xl pb-6 text-base leading-relaxed text-muted-foreground">
                {answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
