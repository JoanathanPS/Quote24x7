import * as React from "react";
import { cn } from "@/lib/utils";

interface LogoProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "full" | "icon" | "image";
  size?: "sm" | "md" | "lg" | "xl";
  showText?: boolean;
}

const sizeMap = {
  sm: "text-lg",
  md: "text-xl",
  lg: "text-2xl",
  xl: "text-4xl",
} as const;

/**
 * Text wordmark set in the display serif, "24x7" in pine so the name reads as two parts.
 * No mark is drawn: the product has no confirmed logo, only a name.
 */
export function Quote24x7Logo({ size = "md", className, ...props }: LogoProps) {
  return (
    <span
      className={cn(
        "inline-flex items-baseline font-display font-semibold leading-none tracking-tight text-foreground select-none",
        sizeMap[size],
        className
      )}
      {...props}
    >
      Quote<span className="text-pine">24x7</span>
    </span>
  );
}
