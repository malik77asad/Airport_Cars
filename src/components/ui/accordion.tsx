"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Accordion as AccordionPrimitive } from "radix-ui";

function Accordion({ className, ...props }: React.ComponentProps<typeof AccordionPrimitive.Root>) {
  return (
    <AccordionPrimitive.Root
      data-slot="accordion"
      className={cn("flex w-full flex-col", className)}
      {...props}
    />
  );
}

function AccordionItem({
  className,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Item>) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn("border-b", className)}
      {...props}
    />
  );
}

/** Radix supplies aria-expanded and aria-controls; the plus turns into a minus when open. */
function AccordionTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "group/accordion-trigger flex min-h-14 flex-1 press items-center justify-between gap-6 text-left transition-[color,scale] duration-300 active:text-accent motion-reduce:transition-none",
          className,
        )}
        {...props}
      >
        {children}
        <span
          aria-hidden
          className="relative size-10 shrink-0 rounded-full border border-foreground/20 transition-colors duration-300 group-hover/accordion-trigger:border-foreground/50 group-aria-expanded/accordion-trigger:border-primary group-aria-expanded/accordion-trigger:bg-primary group-aria-expanded/accordion-trigger:text-primary-foreground motion-reduce:transition-none"
        >
          <span className="absolute inset-x-3 top-1/2 h-[1.5px] -translate-y-1/2 bg-current" />
          <span className="absolute inset-y-3 left-1/2 w-[1.5px] -translate-x-1/2 bg-current transition-transform duration-400 ease-out-quart group-aria-expanded/accordion-trigger:rotate-90 motion-reduce:transition-none" />
        </span>
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

function AccordionContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content data-slot="accordion-content" className="faq-panel" {...props}>
      <div className={className}>{children}</div>
    </AccordionPrimitive.Content>
  );
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
