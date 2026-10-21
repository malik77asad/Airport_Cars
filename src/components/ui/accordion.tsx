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
          "group/accordion-trigger flex min-h-14 flex-1 press items-center justify-between gap-6 text-left font-semibold transition-[color,scale] duration-300 active:text-accent motion-reduce:transition-none",
          className,
        )}
        {...props}
      >
        {children}
        <span aria-hidden className="relative size-4 shrink-0">
          <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-current" />
          <span className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-current transition-transform duration-300 ease-out-quart group-aria-expanded/accordion-trigger:rotate-90 motion-reduce:transition-none" />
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
