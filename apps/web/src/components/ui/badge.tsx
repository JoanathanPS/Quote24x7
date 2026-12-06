import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Status label. Meaning is carried by a mark and the word, never colour alone:
 * filled square = done or active, hollow square = waiting, struck square = needs attention.
 */
const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-sm px-2 py-0.5 text-[13px] leading-5 font-medium whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "bg-neutral-soft text-neutral-soft-foreground",
        primary: "bg-primary-soft text-primary-soft-foreground",
        success: "bg-success-soft text-success-soft-foreground",
        warning: "bg-warning-soft text-warning-soft-foreground",
        danger: "bg-danger-soft text-danger-soft-foreground",
        info: "bg-info-soft text-info-soft-foreground",
        neutral: "bg-neutral-soft text-neutral-soft-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

type Variant = NonNullable<VariantProps<typeof badgeVariants>["variant"]>;

const MARK: Record<Variant, string> = {
  default: "border border-current",
  neutral: "border border-current",
  info: "border border-current",
  warning: "border border-current",
  primary: "bg-current",
  success: "bg-current",
  danger:
    "border border-current bg-[linear-gradient(135deg,transparent_42%,currentColor_42%,currentColor_58%,transparent_58%)]",
};

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  /** Hide the leading mark for count-style badges. */
  noMark?: boolean;
}

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant, noMark, children, ...props }, ref) => {
    const v: Variant = variant ?? "default";
    return (
      <span ref={ref} className={cn(badgeVariants({ variant }), className)} {...props}>
        {!noMark && (
          <span
            aria-hidden="true"
            className={cn("inline-block size-2 shrink-0 rounded-[1px]", MARK[v])}
          />
        )}
        {children}
      </span>
    );
  }
);

Badge.displayName = "Badge";

export { Badge, badgeVariants };
