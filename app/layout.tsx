import type { Metadata, Viewport } from "next";
import { Playfair_Display, DM_Sans } from "next/font/google";
import "./globals.css";
import { Providers } from "./components/Providers";

const displayFont = Playfair_Display({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  preload: true,
});

const sansFont = DM_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  preload: true,
});

const monoFont = DM_Sans({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Together Booth — Miles Apart. Still in the Same Frame.",
  description: "Take photos together from anywhere. Together Booth brings your cameras into one frame and gives you a private place to keep your shared memories.",
  openGraph: {
    title: "Together Booth — Miles Apart. Still in the Same Frame.",
    description: "Take photos together from anywhere. Together Booth brings your cameras into one frame and gives you a private place to keep your shared memories.",
    type: "website",
    locale: "en_US",
    siteName: "Together Booth",
  },
  twitter: {
    card: "summary_large_image",
    title: "Together Booth — Miles Apart. Still in the Same Frame.",
    description: "Take photos together from anywhere. Together Booth brings your cameras into one frame and gives you a private place to keep your shared memories.",
  },
  robots: "index, follow",
  viewport: "width=device-width, initial-scale=1",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf9f7" },
    { media: "(prefers-color-scheme: dark)", color: "#141311" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${displayFont.variable} ${sansFont.variable} ${monoFont.variable} h-full antialiased`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <a href="#main-content" className="skip-link">Skip to main content</a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}