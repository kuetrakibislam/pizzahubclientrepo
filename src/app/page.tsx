import { DealCards } from "@/components/home/deal-cards";
import { HeroSection } from "@/components/home/hero-section";
import { HowItWorks } from "@/components/home/how-it-works";
import { WhyChooseUs } from "@/components/home/why-choose-us";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";

export default function Home() {
  return (
    <div className="flex min-h-dvh flex-col bg-cream">
      <main className="flex-1">
        <HeroSection />
        <DealCards />
        <WhyChooseUs />
        <HowItWorks />
      </main>
    </div>
  );
}
