import { Suspense } from "react"

import { DealCards } from "@/components/home/deal-cards";
import { FeaturedPizzas, FeaturedPizzasSkeleton } from "@/components/home/featured-pizzas";
import { HeroSection } from "@/components/home/hero-section";
import { HowItWorks } from "@/components/home/how-it-works";
import { MenuCategories, MenuCategoriesSkeleton } from "@/components/home/menu-categories";
import { WhyChooseUs } from "@/components/home/why-choose-us";

export default function Home() {
  return (
    <div className="flex min-h-dvh flex-col bg-cream">
      <main className="flex-1">
        <HeroSection />
        <DealCards />
        <Suspense fallback={<FeaturedPizzasSkeleton />}>
          <FeaturedPizzas />
        </Suspense>
        <Suspense fallback={<MenuCategoriesSkeleton />}>
          <MenuCategories />
        </Suspense>
        <WhyChooseUs />
        <HowItWorks />
      </main>
    </div>
  );
}
