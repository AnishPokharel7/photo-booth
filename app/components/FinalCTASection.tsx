"use client";

import Link from "next/link";

export function FinalCTASection() {
  return (
    <section
      id="final-cta"
      className="py-20 md:py-28 lg:py-32 bg-charcoal relative overflow-hidden"
      aria-labelledby="final-cta-heading"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-rose/10 via-transparent to-stone/10" aria-hidden="true" />
      <div className="absolute inset-0" aria-hidden="true">
        <div className="absolute top-20 left-10 w-72 h-72 bg-rose/20 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-72 h-72 bg-stone/20 rounded-full blur-3xl" />
      </div>

      <div className="container relative z-10">
        <div className="max-w-2xl mx-auto text-center">
          <h2
            id="final-cta-heading"
            className="font-display font-semibold text-3xl md:text-4xl lg:text-5xl xl:text-6xl leading-[1.1] tracking-tight text-warm-white mb-6 animate-slide-up"
          >
            Make a little room<br />
            for together.
          </h2>
          <p className="text-lg md:text-xl text-warm-white/70 mb-10 animate-slide-up" style={{ animationDelay: "150ms" }}>
            Your next favorite memory might be one click away.
          </p>
          <Link
            href="/booth/new"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-warm-white px-8 py-3.5 text-base font-medium text-charcoal hover:bg-warm-white/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-charcoal animate-slide-up w-full sm:w-auto mx-auto"
            style={{ animationDelay: "300ms" }}
          >
            Start your booth
          </Link>
        </div>
      </div>
    </section>
  );
}