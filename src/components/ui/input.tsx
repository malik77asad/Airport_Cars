import * as React from "react";
import { cn } from "@/lib/utils";

/** Shared look for text inputs and native selects: 48px tall, border colour eases in on focus. */
export const fieldClassName =
  "h-12 w-full min-w-0 rounded-md border border-input bg-card px-4 text-base text-foreground transition-[border-color,box-shadow] duration-300 ease-out-quart outline-none placeholder:text-muted-foreground hover:border-foreground/40 focus-visible:border-brand-navy focus-visible:shadow-[0_0_0_1px_var(--brand-navy)] disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:focus-visible:shadow-[0_0_0_1px_var(--destructive)] motion-reduce:transition-none";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input type={type} data-slot="input" className={cn(fieldClassName, className)} {...props} />
  );
}

export { Input };
