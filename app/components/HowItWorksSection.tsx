"use client";

export function HowItWorksSection() {
  const steps = [
    {
      number: "01",
      title: "Invite your person",
      description: "Create a private booth and send your partner a link. They can join from wherever they are — no account required to start.",
      visual: (
        <div className="relative aspect-square rounded-xl overflow-hidden bg-stone-light border border-border" aria-hidden="true">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center p-6">
              <svg className="mx-auto h-16 w-16 text-stone mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <p className="text-sm font-medium text-charcoal">Share a private link</p>
              <p className="text-xs text-muted-foreground mt-1">One tap to join</p>
            </div>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-2 bg-accent/30" />
        </div>
      ),
    },
    {
      number: "02",
      title: "Get in the frame",
      description: "See both cameras side by side. Find your pose, make a face, or just be yourselves. Both feeds are live and in sync.",
      visual: (
        <div className="relative aspect-square rounded-xl overflow-hidden bg-charcoal" aria-hidden="true">
          <div className="absolute inset-0 grid grid-cols-2 gap-0">
            <div className="relative bg-gradient-to-br from-rose-light/30 via-charcoal to-stone-light/20">
              <div className="absolute inset-0 flex items-center justify-center">
                <svg className="h-12 w-12 text-warm-white/30" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
            </div>
            <div className="relative bg-gradient-to-bl from-stone-light/30 via-charcoal to-rose-light/20">
              <div className="absolute inset-0 flex items-center justify-center">
                <svg className="h-12 w-12 text-warm-white/30" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
            </div>
          </div>
          <div className="absolute inset-x-0 bottom-4 flex justify-center" aria-hidden="true">
            <div className="flex items-center gap-2 px-4 py-2 bg-warm-white/10 backdrop-blur-sm rounded-full border border-warm-white/20">
              <span className="w-2 h-2 rounded-full bg-rose animate-pulse-soft" />
              <span className="text-xs font-mono text-warm-white/90 tracking-widest">LIVE</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      number: "03",
      title: "Keep the moment",
      description: "Count down together, capture one shared photo, and save it to your memories. Download instantly or keep it in your private gallery forever.",
      visual: (
        <div className="relative aspect-square rounded-xl overflow-hidden bg-card border border-border shadow-xl" aria-hidden="true">
          <div className="absolute inset-0 bg-gradient-to-br from-rose-light/20 via-warm-white to-stone-light/20" />
          <div className="relative z-10 absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
            <div className="mb-4 h-2 w-32 bg-accent/30 rounded-full overflow-hidden" aria-hidden="true">
              <div className="h-full w-1/3 bg-accent rounded-full animate-pulse-soft" />
            </div>
            <p className="text-xs font-medium text-charcoal/60 tracking-widest uppercase mb-2">Capturing...</p>
            <p className="text-4xl font-display font-bold text-charcoal">3</p>
          </div>
          <div className="absolute bottom-4 left-4 right-4 flex justify-between text-[10px] font-mono text-charcoal/50" aria-hidden="true">
            <span>Together Booth</span>
            <span>Dec 6, 2026</span>
          </div>
        </div>
      ),
    },
  ];

  return (
    <section
      id="how-it-works"
      className="py-20 md:py-28 lg:py-32 bg-ivory"
      aria-labelledby="how-it-works-heading"
    >
      <div className="container">
        <div className="max-w-2xl mx-auto text-center mb-16 md:mb-20">
          <h2
            id="how-it-works-heading"
            className="font-display font-semibold text-3xl md:text-4xl lg:text-5xl leading-[1.2] tracking-tight text-charcoal mb-4 animate-slide-up"
          >
            Two places.<br />
            One little ritual.
          </h2>
          <p className="text-lg md:text-xl text-muted-foreground animate-slide-up" style={{ animationDelay: "100ms" }}>
            Three steps. A few seconds. A memory that lasts.
          </p>
        </div>

        <div className="space-y-16 md:space-y-20">
          {steps.map((step, index) => (
            <article
              key={step.number}
              className={`grid lg:grid-cols-2 gap-8 lg:gap-12 items-center animate-slide-up ${
                index % 2 === 1 ? "lg:grid-flow-dense" : ""
              }`}
              style={{ animationDelay: `${150 + index * 150}ms` }}
            >
              <div className={`relative ${index % 2 === 1 ? "lg:order-2" : ""}`}>
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-2xl md:text-3xl font-display font-bold text-accent/50">{step.number}</span>
                  <span className="h-1 w-16 bg-accent/30" aria-hidden="true" />
                </div>
                <h3 className="font-display font-semibold text-2xl md:text-3xl text-charcoal mb-4">{step.title}</h3>
                <p className="text-muted-foreground leading-relaxed text-lg">{step.description}</p>
              </div>
              <div className={`relative ${index % 2 === 1 ? "lg:order-1" : ""}`}>
                {step.visual}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}