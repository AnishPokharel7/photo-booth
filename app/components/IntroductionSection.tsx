"use client";

export function IntroductionSection() {
  return (
    <section
      id="introduction"
      className="section-padding bg-background"
      aria-labelledby="intro-heading"
    >
      <div className="container-page">
        <div className="max-w-3xl mx-auto text-center">
          <h2
            id="intro-heading"
            className="font-display font-semibold text-3xl md:text-4xl lg:text-5xl leading-[1.2] tracking-tight text-charcoal mb-6 animate-slide-up"
          >
            Distance changes the view.<br />
            Not the moments.
          </h2>
          <div className="animate-slide-up" style={{ animationDelay: "150ms" }}>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              Some moments are too good to leave in a video call. Together Booth brings both of you into
              one frame, so you can make a little memory wherever life has you.
            </p>
          </div>
        </div>

        <div className="mt-16 md:mt-24 grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: (
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              ),
              title: "Private by default",
              description: "Just the two of you. No public profiles, no feeds, no audience.",
            },
            {
              icon: (
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
                </svg>
              ),
              title: "Simple ritual",
              description: "Open a link. Grant permission. Count down. Done.",
            },
            {
              icon: (
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              ),
              title: "Yours to keep",
              description: "Download instantly or save to your private shared gallery.",
            },
          ].map((item, index) => (
            <article
              key={item.title}
              className="group p-6 md:p-8 bg-card border border-border rounded-xl hover:border-accent/50 transition-colors animate-slide-up"
              style={{ animationDelay: `${200 + index * 100}ms` }}
            >
              <div className="inline-flex items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-xl bg-rose-light text-rose mb-4 group-hover:bg-rose group-hover:text-warm-white transition-colors" aria-hidden="true">
                {item.icon}
              </div>
              <h3 className="font-display font-medium text-xl text-charcoal mb-2">{item.title}</h3>
              <p className="text-muted-foreground leading-relaxed">{item.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}