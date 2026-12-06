"use client";

import Image from "next/image";
import { HTMLAttributes, forwardRef } from "react";

export interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  src?: string | null;
  alt?: string;
  fallback?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
}

const sizeStyles = {
  xs: "h-6 w-6 text-xs",
  sm: "h-8 w-8 text-sm",
  md: "h-10 w-10 text-base",
  lg: "h-12 w-12 text-lg",
  xl: "h-16 w-16 text-xl",
};

export const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  ({ className = "", src, alt = "", fallback, size = "md", ...props }, ref) => {
    const initials = fallback
      ? fallback
          .split(" ")
          .map((n) => n[0])
          .join("")
          .toUpperCase()
          .slice(0, 2)
      : "?";

    return (
      <div
        ref={ref}
        className={`relative inline-flex shrink-0 overflow-hidden rounded-full bg-muted ${sizeStyles[size]} ${className}`}
        {...props}
      >
        {src ? (
          <Image
            src={src}
            alt={alt || initials}
            fill
            className="object-cover"
            sizes={`${parseInt(sizeStyles[size]) * 4}px`}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-muted text-muted-foreground font-medium">
            {initials}
          </div>
        )}
      </div>
    );
  }
);

Avatar.displayName = "Avatar";