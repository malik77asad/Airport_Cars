import { Reveal } from "@/components/reveal";
import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  id: string;
  title: string;
  /** Sits at the right of the heading on large screens and under it on phones. */
  children?: React.ReactNode;
  className?: string;
};

/** The heading block that opens each home page section: a large title, and a short aside. */
export function SectionHeading({ id, title, children, className }: SectionHeadingProps) {
  return (
    <Reveal className={cn("grid-page gap-y-5 lg:items-end", className)}>
      <h2 id={id} className="col-span-12 max-w-[14em] type-h2 lg:col-span-7">
        {title}
      </h2>
      {children && (
        <div className="col-span-12 lg:col-span-4 lg:col-start-9 lg:pb-1.5">{children}</div>
      )}
    </Reveal>
  );
}
