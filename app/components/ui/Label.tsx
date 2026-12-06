"use client";

import { LabelHTMLAttributes, forwardRef } from "react";

export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean;
}

export const Label = forwardRef<HTMLLabelElement, LabelProps>(
  ({ className = "", required, children, ...props }, ref) => (
    <label
      ref={ref}
      className={`block text-sm font-medium text-foreground ${className}`}
      {...props}
    >
      {children}
      {required && <span className="text-rose ml-1" aria-hidden="true">*</span>}
    </label>
  )
);

Label.displayName = "Label";