import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { ArrowRight } from "lucide-react";
import { Slot } from "radix-ui";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-xs border border-transparent font-semibold whitespace-nowrap transition-[background-color,border-color,color,translate] duration-200 ease-out-quart select-none active:translate-y-0.5 disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:translate-y-0 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-brand-navy-deep",
        accent:
          "bg-accent text-accent-foreground hover:bg-[color-mix(in_oklab,var(--accent),white_18%)]",
        outline: "border-foreground/25 text-foreground hover:border-foreground",
        "outline-light": "border-white/35 text-white hover:border-white hover:bg-white/5",
        ghost: "text-current hover:bg-current/10",
      },
      size: {
        default: "h-12 px-6 text-base",
        sm: "h-10 px-4 text-sm",
        lg: "h-14 px-8 text-base",
        icon: "size-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

/** Trailing arrow that slides a few pixels right while its button is hovered. */
function ButtonArrow() {
  return (
    <ArrowRight
      aria-hidden
      className="transition-transform duration-300 ease-out-quart group-hover/button:translate-x-1 motion-reduce:transition-none"
    />
  );
}

export { Button, ButtonArrow };
