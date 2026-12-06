"use client";

export function MemoriesSection() {
  const memoryItems = [
    {
      date: "Dec 6, 2026",
      caption: "First booth together 💛",
      filter: "natural",
    },
    {
      date: "Nov 28, 2026",
      caption: "Matching sweaters, matching smiles",
      filter: "warm",
    },
    {
      date: "Nov 15, 2026",
      caption: "The silly face contest",
      filter: "bw",
    },
    {
      date: "Nov 3, 2026",
      caption: "Coffee date across time zones",
      filter: "natural",
    },
    {
      date: "Oct 22, 2026",
      caption: "Anniversary #3",
      filter: "warm",
    },
    {
      date: "Oct 8, 2026",
      caption: "Just a random Tuesday",
      filter: "natural",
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
      className="py-20 md:py-28 lg:py-32 bg-ivory"
      aria-labelledby="memories-heading"
    >
      <div className="container">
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

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 max-w-5xl mx-auto">
          {memoryItems.map((memory, index) => (
            <article
              key={index}
              className="group relative animate-slide-up"
              style={{ animationDelay: `${150 + index * 80}ms` }}
            >
              <div className="aspect-[4/5] rounded-xl overflow-hidden bg-card border border-border shadow-lg hover:shadow-xl transition-all duration-500">
                <div className={`absolute inset-0 ${filterStyles[memory.filter as keyof typeof filterStyles]}`} aria-hidden="true" />
                <div className="relative z-10 absolute inset-0 grid grid-cols-2 gap-0">
                  <div className="relative flex items-center justify-center p-4">
                    <svg className="h-16 w-16 md:h-20 md:w-20 text-charcoal/10 group-hover:text-charcoal/20 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <div className="relative flex items-center justify-center p-4">
                    <svg className="h-16 w-16 md:h-20 md:w-20 text-charcoal/10 group-hover:text-charcoal/20 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                </div>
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