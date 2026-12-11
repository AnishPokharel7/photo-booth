"use client";

import Image from "next/image";
import Link from "next/link";

export function HeroSection() {
  return (
    <section
      id="hero"
      className="relative flex items-center justify-center overflow-hidden pt-24 pb-12 md:pt-28 md:pb-16"
      aria-labelledby="hero-heading"
    >
      <div className="container-page">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] md:gap-8 lg:gap-12">
          <div className="min-w-0 text-center md:text-left animate-slide-up" style={{ animationDelay: "100ms" }}>
            <p className="text-sm font-medium text-accent tracking-widest uppercase mb-4 animate-fade-in" style={{ animationDelay: "200ms" }}>
              A little place for two
            </p>
            <h1
              id="hero-heading"
              className="mx-auto max-w-[11ch] text-balance font-display font-semibold text-4xl md:text-5xl lg:text-6xl xl:text-7xl leading-[1.1] tracking-tight text-charcoal mb-5 animate-slide-up md:mx-0"
              style={{ animationDelay: "300ms" }}
            >
              Miles apart.{" "}
              <span className="text-rose">Still in the same frame.</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-lg mx-auto md:mx-0 mb-7 animate-slide-up" style={{ animationDelay: "400ms" }}>
              A little place to take pictures, save moments, and feel closer to your favorite person.
            </p>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 animate-slide-up" style={{ animationDelay: "500ms" }}>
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
            <p className="mt-6 text-sm text-muted-foreground/70 animate-fade-in" style={{ animationDelay: "600ms" }}>
              Made for two. Wherever you are.
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-[36rem] min-w-0 animate-scale-in" style={{ animationDelay: "400ms" }}>
            <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-stone-light border border-border shadow-2xl">
              <Image
                src="/landing/Photobooth pose for couples.jpg"
                alt="A couple taking a photo together in a photobooth, side by side in the same frame"
                fill
                sizes="(max-width: 768px) calc(100vw - 3rem), (max-width: 1280px) 45vw, 576px"
                className="object-cover object-center"
                priority
                placeholder="blur"
                blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMC0oKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAn/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwA/AB//2Q=="
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal/60 via-transparent to-transparent pointer-events-none" aria-hidden="true" />
              <div className="absolute bottom-6 left-6 right-6 flex items-center justify-center gap-3 z-10" aria-hidden="true">
                <div className="flex items-center gap-1.5 px-4 py-2 bg-warm-white/10 backdrop-blur-sm rounded-full border border-warm-white/20">
                  <span className="w-2 h-2 rounded-full bg-rose animate-pulse-soft" aria-hidden="true" />
                  <span className="text-xs font-mono text-warm-white/90 tracking-widest">LIVE PREVIEW</span>
                </div>
              </div>
            </div>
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