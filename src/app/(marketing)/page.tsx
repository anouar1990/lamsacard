import React from "react";
import { HeroSection } from "@/components/marketing/HeroSection";
import { ExplainerVideoSection } from "@/components/marketing/ExplainerVideoSection";
import { HowItWorksSection } from "@/components/marketing/HowItWorksSection";
import { CardExamplesSection } from "@/components/marketing/CardExamplesSection";
import { BentoFeaturesSection } from "@/components/marketing/BentoFeaturesSection";
import { DashboardPreviewSection } from "@/components/marketing/DashboardPreviewSection";
import { IndustriesSection } from "@/components/marketing/IndustriesSection";
import { PricingSection } from "@/components/marketing/PricingSection";
import { FaqSection } from "@/components/marketing/FaqSection";
import { FinalCtaSection } from "@/components/marketing/FinalCtaSection";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <ExplainerVideoSection />
      <HowItWorksSection />
      <CardExamplesSection />
      <BentoFeaturesSection />
      <DashboardPreviewSection />
      <IndustriesSection />
      <PricingSection />
      <FaqSection />
      <FinalCtaSection />
    </>
  );
}
