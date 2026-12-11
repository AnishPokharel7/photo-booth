"use client";

import Image from "next/image";

export function MemoriesSection() {
  const memoryItems = [
    {
      date: "Dec 6, 2026",
      caption: "First booth together 💛",
      filter: "natural",
      image: "/landing/Photobooth pose for couples.jpg",
      alt: "A couple taking their first photo together in a photobooth, side by side in the same frame",
    },
    {
      date: "Nov 28, 2026",
      caption: "Matching sweaters, matching smiles",
      filter: "warm",
      image: "/landing/Photobooth pose for couples (1).jpg",
      alt: "A couple in matching sweaters smiling together in a photobooth frame",
    },
    {
      date: "Nov 15, 2026",
      caption: "The silly face contest",
      filter: "bw",
      image: "/landing/Photobooth pose for couples (2).jpg",
      alt: "A couple making silly faces together in a photobooth, captured in black and white",
    },
    {
      date: "Nov 3, 2026",
      caption: "Coffee date across time zones",
      filter: "natural",
      image: "/landing/monkey photobooth inspo 🐒.jpg",
      alt: "A couple enjoying a virtual coffee date, captured in a photobooth moment",
    },
    {
      date: "Oct 22, 2026",
      caption: "Anniversary #3",
      filter: "warm",
      image: "/landing/monkey photobooth inspo 🐒 (1).jpg",
      alt: "A couple celebrating their third anniversary with a photobooth photo",
    },
    {
      date: "Oct 8, 2026",
      caption: "Just a random Tuesday",
      filter: "natural",
      image: "/landing/download.jpg",
      alt: "A candid moment of a couple on an ordinary Tuesday, captured in a photobooth",
    },
  ];

  const filterStyles = {
    natural: "bg-gradient-to-br from-rose-light/20 via-warm-white to-stone-light/20",
    warm: "bg-gradient-to-br from-amber-100/40 via-rose-light/30 to-amber-50/40",
    bw: "bg-gradient-to-br from-gray-100 via-gray-200 to-gray-100",
  };

  return (
    <section
      id="memories"
      className="section-padding bg-ivory"
      aria-labelledby="memories-heading"
    >
      <div className="container-page">
        <div className="max-w-2xl mx-auto text-center mb-12 md:mb-16">
          <h2
            id="memories-heading"
            className="font-display font-semibold text-3xl md:text-4xl lg:text-5xl leading-[1.2] tracking-tight text-charcoal mb-4 animate-slide-up"
          >
            Little moments.<br />
            <span className="text-rose">Worth keeping.</span>
          </h2>
          <p className="text-lg md:text-xl text-muted-foreground animate-slide-up" style={{ animationDelay: "100ms" }}>
            Every silly face, matching smile, and ordinary Tuesday becomes part of your story together.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 max-w-5xl mx-auto">
          {memoryItems.map((memory, index) => (
            <article
              key={index}
              className="group relative animate-slide-up"
              style={{ animationDelay: `${150 + index * 80}ms` }}
            >
              <div className="relative aspect-[4/5] rounded-xl overflow-hidden bg-card border border-border shadow-lg hover:shadow-xl transition-all duration-500">
                <Image
                  src={memory.image}
                  alt={memory.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                  placeholder="blur"
                  blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMC0oKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAn/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwA/AB//2Q=="
                />
                <div className={`absolute inset-0 ${filterStyles[memory.filter as keyof typeof filterStyles]}`} aria-hidden="true" />
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-charcoal/90 via-charcoal/10 to-transparent pointer-events-none" aria-hidden="true" />
                <div className="absolute bottom-4 left-4 right-4 flex justify-between z-10" aria-hidden="true">
                  <span className="text-[10px] font-mono text-warm-white/80 tracking-widest uppercase">
                    {memory.filter}
                  </span>
                  <span className="text-[10px] font-mono text-warm-white/60">Together Booth</span>
                </div>
              </div>
              <div className="mt-4 text-left">
                <time className="text-xs font-mono text-muted-foreground/70" dateTime={memory.date}>
                  {memory.date}
                </time>
                <p className="mt-1 text-sm font-medium text-charcoal line-clamp-1">{memory.caption}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-12 md:mt-16 text-center animate-fade-in" style={{ animationDelay: "600ms" }}>
          <p className="text-muted-foreground mb-4">
            Your private collection grows with every capture.
          </p>
          <p className="text-sm text-muted-foreground/70 mb-6">
            Photos are saved to your shared gallery. Only the two of you can see them.
          </p>
          <a
            href="/auth/sign-up"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-background px-6 py-3 text-base font-medium text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Create your space
          </a>
        </div>
      </div>
    </section>
  );
}