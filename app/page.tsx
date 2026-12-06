import { Header } from "./components/Header";
import { HeroSection } from "./components/HeroSection";
import { IntroductionSection } from "./components/IntroductionSection";
import { HowItWorksSection } from "./components/HowItWorksSection";
import { ProductPreviewSection } from "./components/ProductPreviewSection";
import { MemoriesSection } from "./components/MemoriesSection";
import { FinalCTASection } from "./components/FinalCTASection";
import { Footer } from "./components/Footer";

export default function Home() {
  return (
    <>
      <Header />
      <main id="main-content" className="flex-1" role="main">
        <HeroSection />
        <IntroductionSection />
        <HowItWorksSection />
        <ProductPreviewSection />
        <MemoriesSection />
        <FinalCTASection />
      </main>
      <Footer />
    </>
  );
}