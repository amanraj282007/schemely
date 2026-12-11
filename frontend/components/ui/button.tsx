import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-gutter-sm rounded-md font-label text-label-lg whitespace-nowrap cursor-pointer transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2 disabled:opacity-60 disabled:pointer-events-none",
  {
    variants: {
      variant: {
        primary:
          "px-gutter-lg py-gutter-sm min-h-[42px] bg-light-primary text-light-on-primary hover:bg-brand-green shadow-sm",
        secondary:
          "px-gutter-lg py-gutter-sm min-h-[42px] bg-pure-white text-forest-green border border-light-outline-variant hover:bg-light-surface-container-low hover:border-brand-green",
        saffron:
          "px-gutter-lg py-gutter-sm min-h-[42px] bg-saffron text-light-on-tertiary hover:bg-saffron-container shadow-sm",
        ghost:
          "px-gutter-md py-gutter-sm min-h-[40px] bg-transparent text-forest-green hover:bg-light-surface-container-low",
        icon:
          "w-10 h-10 bg-pure-white text-forest-green border border-light-outline-variant hover:bg-light-surface-container-low",
      },
    },
    defaultVariants: {
      variant: "primary",
    },
  }
);

export function Button({
  asChild,
  className,
  variant,
  ...props
}: ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Component = asChild ? Slot : "button";
  return (
    <Component
      className={cn(buttonVariants({ variant }), className)}
      {...props}
    />
  );
}
