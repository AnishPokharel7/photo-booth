"use client";

import { HeroBoothPreview } from "./HeroBoothPreview";
import Link from "next/link";

export function HeroSection() {
  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center justify-center pt-16 md:pt-20 pb-20 md:pb-28 overflow-hidden"
      aria-labelledby="hero-heading"
    >
      <div className="container">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="text-center lg:text-left animate-slide-up" style={{ animationDelay: "100ms" }}>
            <p className="text-sm font-medium text-accent tracking-widest uppercase mb-6 animate-fade-in" style={{ animationDelay: "200ms" }}>
              A little place for two
            </p>
            <h1
              id="hero-heading"
              className="font-display font-semibold text-4xl md:text-5xl lg:text-6xl xl:text-7xl leading-[1.1] tracking-tight text-charcoal mb-6 animate-slide-up"
              style={{ animationDelay: "300ms" }}
            >
              Miles apart.<br />
              <span className="text-rose">Still in the same frame.</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-xl mx-auto lg:mx-0 mb-10 animate-slide-up" style={{ animationDelay: "400ms" }}>
              A little place to take pictures, save moments, and feel closer to your favorite person.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 animate-slide-up" style={{ animationDelay: "500ms" }}>
              <Link
                href="/booth/new"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-charcoal px-8 py-3.5 text-base font-medium text-warm-white hover:bg-charcoal/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background w-full sm:w-auto"
              >
                Start your booth
              </Link>
              <Link
                href="#how-it-works"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-background px-8 py-3.5 text-base font-medium text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background w-full sm:w-auto"
              >
                See how it works
              </Link>
            </div>
            <p className="mt-8 text-sm text-muted-foreground/70 animate-fade-in" style={{ animationDelay: "600ms" }}>
              Made for two. Wherever you are.
            </p>
          </div>

          <div className="relative animate-scale-in" style={{ animationDelay: "400ms" }}>
            <HeroBoothPreview />
          </div>
        </div>
      </div>

      <div
        className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent pointer-events-none"
        aria-hidden="true"
      />
    </section>
  );
}