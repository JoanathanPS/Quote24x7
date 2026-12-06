import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center font-medium transition-[background-color,color,border-color] duration-150 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        // Lime is the only accent and only fills pressable things. Ink text, 11:1.
        default: "bg-primary text-primary-foreground hover:bg-primary-hover active:brightness-95",
        secondary: "bg-muted text-foreground hover:bg-muted-hover",
        ghost: "text-foreground hover:bg-muted",
        danger: "bg-danger text-white hover:opacity-90 dark:text-[#10231d]",
        outline: "border border-border-strong bg-transparent text-foreground hover:bg-muted",
      },
      size: {
        sm: "h-9 px-3 text-sm gap-1.5 rounded-md pointer-coarse:h-11",
        md: "h-11 px-4 text-sm gap-2 rounded-md",
        lg: "h-12 px-5 text-base gap-2.5 rounded-md",
        icon: "size-11 p-0 rounded-md",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";

export { Button, buttonVariants };
