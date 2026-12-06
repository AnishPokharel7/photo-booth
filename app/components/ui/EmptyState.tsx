"use client";

import { HTMLAttributes } from "react";
import { Button } from "./Button";

export interface EmptyStateProps extends HTMLAttributes<HTMLDivElement> {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({ className = "", icon, title, description, action, ...props }: EmptyStateProps) {
  return (
    <div className={`flex flex-col items-center justify-center text-center py-12 md:py-16 ${className}`} {...props}>
      {icon && <div className="mb-4 text-muted-foreground/50">{icon}</div>}
      <h3 className="font-display font-semibold text-xl md:text-2xl text-charcoal mb-2">{title}</h3>
      {description && <p className="text-muted-foreground max-w-sm mb-6">{description}</p>}
      {action && <div className="w-full sm:w-auto">{action}</div>}
    </div>
  );
}