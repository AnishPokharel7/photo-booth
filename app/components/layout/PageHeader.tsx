"use client";

import { HTMLAttributes } from "react";
import { Button } from "../ui/Button";

export interface PageHeaderProps extends HTMLAttributes<HTMLDivElement> {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function PageHeader({ className = "", title, description, action, ...props }: PageHeaderProps) {
  return (
    <header className={`mb-8 md:mb-12 ${className}`} {...props}>
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="font-display font-semibold text-3xl md:text-4xl text-charcoal">{title}</h1>
          {description && (
            <p className="mt-2 text-lg text-muted-foreground">{description}</p>
          )}
        </div>
        {action && <div className="mt-4 sm:mt-0 flex-shrink-0">{action}</div>}
      </div>
    </header>
  );
}