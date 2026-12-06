"use client";

export function HeroBoothPreview() {
  return (
    <div
      className="relative w-full max-w-4xl mx-auto"
      aria-label="Together Booth preview showing two camera feeds side by side composited into one photo"
      role="img"
    >
      <div className="aspect-[4/3] md:aspect-[3/2] relative rounded-xl overflow-hidden bg-stone-light border border-border shadow-xl">
        <div className="absolute inset-0 grid grid-cols-2 gap-0">
          <div className="relative bg-charcoal overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-rose-light/50 via-transparent to-stone-light/50" />
            <div className="relative z-10 absolute inset-0 flex items-center justify-center p-6">
              <div className="text-center text-warm-white/80">
                <svg
                  className="mx-auto h-12 w-12 md:h-16 md:w-16 mb-3 opacity-60"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                <p className="text-xs md:text-sm font-medium tracking-wide uppercase">
                  Your camera
                </p>
              </div>
            </div>
            <div className="absolute bottom-3 left-3 right-3 flex justify-between">
              <span className="px-2 py-1 text-[10px] font-mono text-warm-white/70 bg-charcoal/50 rounded backdrop-blur-sm">
                LIVE
              </span>
              <span className="px-2 py-1 text-[10px] font-mono text-warm-white/70 bg-charcoal/50 rounded backdrop-blur-sm">
                1080p
              </span>
            </div>
          </div>

          <div className="relative bg-charcoal overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-bl from-rose-light/50 via-transparent to-stone-light/50" />
            <div className="relative z-10 absolute inset-0 flex items-center justify-center p-6">
              <div className="text-center text-warm-white/80">
                <svg
                  className="mx-auto h-12 w-12 md:h-16 md:w-16 mb-3 opacity-60"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                <p className="text-xs md:text-sm font-medium tracking-wide uppercase">
                  Partner&apos;s camera
                </p>
              </div>
            </div>
            <div className="absolute bottom-3 left-3 right-3 flex justify-between">
              <span className="px-2 py-1 text-[10px] font-mono text-warm-white/70 bg-charcoal/50 rounded backdrop-blur-sm">
                LIVE
              </span>
              <span className="px-2 py-1 text-[10px] font-mono text-warm-white/70 bg-charcoal/50 rounded backdrop-blur-sm">
                1080p
              </span>
            </div>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-charcoal/90 via-charcoal/20 to-transparent pointer-events-none" aria-hidden="true" />
        <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-charcoal/90 via-charcoal/20 to-transparent pointer-events-none" aria-hidden="true" />

        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-4 z-10" aria-hidden="true">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-warm-white/10 backdrop-blur-sm rounded-full border border-warm-white/20">
            <span className="w-1.5 h-1.5 rounded-full bg-rose animate-pulse-soft" aria-hidden="true" />
            <span className="text-[11px] font-mono text-warm-white/90 tracking-widest">CONNECTED</span>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 z-20 md:-bottom-16" aria-hidden="true">
        <div className="relative w-72 md:w-96 aspect-[4/5] rounded-lg overflow-hidden bg-card border border-border shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-br from-rose-light/30 via-stone-light/20 to-warm-white" />
          <div className="relative z-10 absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
            <div className="mb-3 h-2 w-24 bg-accent/30 rounded-full overflow-hidden" aria-hidden="true">
              <div className="h-full w-1/3 bg-accent rounded-full animate-pulse-soft" />
            </div>
            <p className="text-xs font-medium text-charcoal/60 tracking-widest uppercase mb-2">Capturing...</p>
            <p className="text-3xl font-display font-bold text-charcoal">3</p>
          </div>
          <div className="absolute bottom-4 left-4 right-4 flex justify-between text-[10px] font-mono text-charcoal/50" aria-hidden="true">
            <span>Together Booth</span>
            <span>Dec 6, 2026</span>
          </div>
        </div>
        <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-72 md:w-96 aspect-[4/5] rounded-lg bg-charcoal/5 blur-3xl" aria-hidden="true" />
      </div>
    </div>
  );
}