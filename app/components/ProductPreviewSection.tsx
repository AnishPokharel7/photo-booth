"use client";

import { useState, useEffect } from "react";

export function ProductPreviewSection() {
  const [countdown, setCountdown] = useState(3);
  const [isCounting, setIsCounting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewStage, setPreviewStage] = useState<"capture" | "preview">("capture");

  const handleStartCapture = () => {
    if (isCounting || showPreview) return;
    setIsCounting(true);
    setCountdown(3);
    setPreviewStage("capture");

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsCounting(false);
          setPreviewStage("preview");
          setShowPreview(true);
          return 0;
        }
        return prev - 1;
      });
    }, 800);
  };

  const handleRetake = () => {
    setShowPreview(false);
    setPreviewStage("capture");
  };

  useEffect(() => {
    if (showPreview) {
      const timer = setTimeout(() => {
        setShowPreview(false);
        setPreviewStage("capture");
      }, 8000);
      return () => clearTimeout(timer);
    }
  }, [showPreview]);

  return (
    <section
      id="product-preview"
      className="py-20 md:py-28 lg:py-32 bg-background"
      aria-labelledby="product-preview-heading"
    >
      <div className="container">
        <div className="max-w-2xl mx-auto text-center mb-12 md:mb-16">
          <h2
            id="product-preview-heading"
            className="font-display font-semibold text-3xl md:text-4xl lg:text-5xl leading-[1.2] tracking-tight text-charcoal mb-4 animate-slide-up"
          >
            The photobooth<br />
            <span className="text-rose">in action</span>
          </h2>
          <p className="text-lg md:text-xl text-muted-foreground animate-slide-up" style={{ animationDelay: "100ms" }}>
            This is a preview of the live experience. Two cameras. One shared frame. A synchronized countdown.
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="relative aspect-[4/3] md:aspect-[3/2] rounded-xl overflow-hidden bg-charcoal shadow-2xl border border-border animate-scale-in">
            <div className="absolute inset-0 grid grid-cols-2 gap-0">
              <div className="relative overflow-hidden" aria-label="Your camera preview">
                <div className="absolute inset-0 bg-gradient-to-br from-rose-light/20 via-charcoal to-stone-light/10" />
                <div className="relative z-10 absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                  <svg className="h-16 w-16 md:h-20 md:w-20 text-warm-white/20 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {previewStage === "capture" ? (
                    <>
                      <p className="text-xs font-medium text-warm-white/60 tracking-widest uppercase mb-1">Your camera</p>
                      <p className="text-sm text-warm-white/40">Waiting for capture...</p>
                    </>
                  ) : (
                    <>
                      <p className="text-xs font-medium text-accent tracking-widest uppercase mb-1">Captured</p>
                      <p className="text-sm text-warm-white/40">Frame recorded</p>
                    </>
                  )}
                </div>
                <div className="absolute bottom-3 left-3 right-3 flex justify-between">
                  <span className={`px-2 py-1 text-[10px] font-mono rounded backdrop-blur-sm ${previewStage === "capture" ? "bg-warm-white/10 text-warm-white/70" : "bg-accent/20 text-accent"}`}>
                    {previewStage === "capture" ? "STANDBY" : "CAPTURED"}
                  </span>
                  <span className="px-2 py-1 text-[10px] font-mono bg-warm-white/10 text-warm-white/70 rounded backdrop-blur-sm">
                    16:9
                  </span>
                </div>
              </div>

              <div className="relative overflow-hidden" aria-label="Partner's camera preview">
                <div className="absolute inset-0 bg-gradient-to-bl from-stone-light/20 via-charcoal to-rose-light/10" />
                <div className="relative z-10 absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                  <svg className="h-16 w-16 md:h-20 md:w-20 text-warm-white/20 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {previewStage === "capture" ? (
                    <>
                      <p className="text-xs font-medium text-warm-white/60 tracking-widest uppercase mb-1">Partner&apos;s camera</p>
                      <p className="text-sm text-warm-white/40">Waiting for capture...</p>
                    </>
                  ) : (
                    <>
                      <p className="text-xs font-medium text-accent tracking-widest uppercase mb-1">Captured</p>
                      <p className="text-sm text-warm-white/40">Frame recorded</p>
                    </>
                  )}
                </div>
                <div className="absolute bottom-3 left-3 right-3 flex justify-between">
                  <span className={`px-2 py-1 text-[10px] font-mono rounded backdrop-blur-sm ${previewStage === "capture" ? "bg-warm-white/10 text-warm-white/70" : "bg-accent/20 text-accent"}`}>
                    {previewStage === "capture" ? "STANDBY" : "CAPTURED"}
                  </span>
                  <span className="px-2 py-1 text-[10px] font-mono bg-warm-white/10 text-warm-white/70 rounded backdrop-blur-sm">
                    16:9
                  </span>
                </div>
              </div>
            </div>

            <div className="absolute inset-x-0 bottom-0 top-0 flex items-center justify-center pointer-events-none z-10" aria-hidden="true">
              <div className="w-px h-3/4 bg-warm-white/20" />
            </div>

            {previewStage === "capture" && (
              <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none" aria-hidden="true">
                <div className="text-center">
                  <div className="mb-4 relative w-24 h-24 md:w-32 md:h-32">
                    <svg className="absolute inset-0 w-full h-full text-accent/20 transform -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
                      <circle cx="50" cy="50" r="45" fill="none" strokeWidth="8" strokeLinecap="round" className="text-accent/10" />
                      <circle
                        cx="50"
                        cy="50"
                        r="45"
                        fill="none"
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={283}
                        strokeDashoffset={283 * (1 - countdown / 3)}
                        className="text-accent transition-all duration-700 ease-out"
                        style={{ filter: "drop-shadow(0 0 8px rgb(201 169 146 / 0.5))" }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-5xl md:text-7xl font-display font-bold text-warm-white">
                        {countdown > 0 ? countdown : "✦"}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm font-medium text-warm-white/80 tracking-widest uppercase">
                    {countdown > 0 ? "Capturing in" : "Captured!"}
                  </p>
                </div>
              </div>
            )}

            {showPreview && (
              <div className="absolute inset-0 z-30 flex items-center justify-center bg-charcoal/95 backdrop-blur-sm" role="dialog" aria-label="Photo preview" aria-modal="true">
                <div className="relative w-full max-w-3xl mx-4 md:mx-0">
                  <div className="aspect-[4/3] rounded-lg overflow-hidden bg-card border border-border shadow-2xl">
                    <div className="absolute inset-0 grid grid-cols-2 gap-0">
                      <div className="relative bg-gradient-to-br from-rose-light/30 via-warm-white to-stone-light/20 flex items-center justify-center">
                        <svg className="h-20 w-20 text-accent/30" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </div>
                      <div className="relative bg-gradient-to-bl from-stone-light/30 via-warm-white to-rose-light/20 flex items-center justify-center">
                        <svg className="h-20 w-20 text-accent/30" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </div>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-charcoal/80 to-transparent" aria-hidden="true" />
                    <div className="absolute bottom-4 left-4 right-4 flex justify-between text-[10px] font-mono text-warm-white/70 z-10" aria-hidden="true">
                      <span>Together Booth</span>
                      <span>Dec 6, 2026</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-center gap-4 mt-6">
                    <button
                      type="button"
                      onClick={handleRetake}
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-background px-6 py-3 text-base font-medium text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-charcoal"
                    >
                      Retake
                    </button>
                    <button
                      type="button"
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-charcoal px-6 py-3 text-base font-medium text-warm-white hover:bg-charcoal/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-charcoal"
                    >
                      Save to memories
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="absolute bottom-6 left-6 right-6 flex justify-center z-10" aria-hidden="true">
              <button
                type="button"
                onClick={handleStartCapture}
                disabled={isCounting || showPreview}
                className={`relative inline-flex items-center justify-center w-16 h-16 md:w-20 md:h-20 rounded-full bg-warm-white transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-charcoal ${isCounting || showPreview ? "opacity-50 cursor-not-allowed" : "hover:scale-105 hover:shadow-2xl"}`}
                aria-label={isCounting ? `Countdown: ${countdown}` : showPreview ? "Photo captured" : "Start capture"}
                aria-disabled={isCounting || showPreview}
              >
                <span className="absolute inset-0 rounded-full bg-accent/30 animate-pulse-soft" aria-hidden="true" />
                <span className="relative z-10 w-10 h-10 md:w-12 md:h-12 rounded-full bg-charcoal transition-colors" aria-hidden="true" />
                {isCounting && (
                  <span className="absolute -inset-2 rounded-full border-2 border-accent/30 animate-pulse-soft" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            <em>This is a visual preview. The real booth uses your actual cameras with WebRTC.</em>
          </p>
        </div>
      </div>
    </section>
  );
}