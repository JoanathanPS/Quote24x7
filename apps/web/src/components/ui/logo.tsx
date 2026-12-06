import * as React from "react";
import { cn } from "@/lib/utils";

interface LogoProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "full" | "icon" | "image";
  size?: "sm" | "md" | "lg" | "xl";
  showText?: boolean;
}

const sizeMap = {
  sm: "text-2xl",
  md: "text-3xl",
  lg: "text-4xl",
  xl: "text-6xl",
} as const;

/**
 * Text wordmark. Signed script, "24x7" in pine so the name reads as two parts.
 * No mark is drawn: the product has no confirmed logo, only a name.
 */
export function Quote24x7Logo({ size = "md", className, ...props }: LogoProps) {
  return (
    <span
      className={cn(
        "inline-flex items-baseline font-bold leading-none text-foreground select-none [font-family:var(--font-script-face),cursive]",
        sizeMap[size],
        className
      )}
      {...props}
    >
      Quote<span className="text-pine">24x7</span>
    </span>
  );
}
