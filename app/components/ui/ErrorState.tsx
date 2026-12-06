"use client";

import { HTMLAttributes } from "react";
import { Button } from "./Button";

export interface ErrorStateProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  message: string;
  action?: React.ReactNode;
}

export function ErrorState({ className = "", title = "Something went wrong", message, action, ...props }: ErrorStateProps) {
  return (
    <div className={`flex flex-col items-center justify-center text-center py-12 md:py-16 ${className}`} {...props}>
      <div className="mb-4 p-3 rounded-full bg-rose-light text-rose">
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>
      <h3 className="font-display font-semibold text-xl md:text-2xl text-charcoal mb-2">{title}</h3>
      <p className="text-muted-foreground max-w-sm mb-6">{message}</p>
      {action && <div className="w-full sm:w-auto">{action}</div>}
    </div>
  );
}