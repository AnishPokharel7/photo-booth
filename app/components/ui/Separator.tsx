"use client";

import { HTMLAttributes, forwardRef } from "react";

export interface SeparatorProps extends HTMLAttributes<HTMLHRElement> {
  orientation?: "horizontal" | "vertical";
  decorative?: boolean;
}

export const Separator = forwardRef<HTMLHRElement, SeparatorProps>(
  ({ className = "", orientation = "horizontal", decorative = true, ...props }, ref) => (
    <hr
      ref={ref}
      role={decorative ? "none" : "separator"}
      aria-orientation={decorative ? undefined : orientation}
      className={`
        border-border
        ${orientation === "horizontal" ? "w-full" : "h-full"}
        ${className}
      `}
      {...props}
    />
  )
);

Separator.displayName = "Separator";