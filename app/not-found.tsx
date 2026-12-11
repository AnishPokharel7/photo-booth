import Link from "next/link";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { Button } from "./components/ui/Button";
import { Home, Layout } from "lucide-react";

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main-content" className="flex-1 flex items-center justify-center pt-16 md:pt-20" role="main">
        <div className="container-page section-padding text-center">
          <div className="max-w-md mx-auto">
            <div className="mb-8">
              <span className="font-display font-semibold text-6xl md:text-8xl text-charcoal/20">404</span>
            </div>
            <h1 className="font-display font-semibold text-3xl md:text-4xl text-charcoal mb-4">
              Oops! This moment is out of frame.
            </h1>
            <p className="text-muted-foreground text-lg mb-10 leading-relaxed">
              The page you&apos;re looking for doesn&apos;t exist or may have been moved.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/">
                <Button variant="primary" size="lg" className="gap-2">
                  <Home className="h-5 w-5" aria-hidden="true" />
                  Back to Home
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button variant="outline" size="lg" className="gap-2">
                  <Layout className="h-5 w-5" aria-hidden="true" />
                  Go to Dashboard
                </Button>
              </Link>
            </div>

            <div className="mt-16">
              <svg
                className="mx-auto text-charcoal/10"
                width="120"
                height="150"
                viewBox="0 0 120 150"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                role="img"
                aria-label="Empty photo frame"
              >
                <rect x="10" y="10" width="100" height="130" rx="4" stroke="currentColor" strokeWidth="2" strokeDasharray="8 4" />
                <rect x="20" y="25" width="80" height="60" rx="2" stroke="currentColor" strokeWidth="1.5" strokeDasharray="6 3" />
                <circle cx="60" cy="85" r="12" stroke="currentColor" strokeWidth="1.5" strokeDasharray="5 5" />
                <path d="M30 115 Q60 105 90 115" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" fill="none" />
              </svg>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}