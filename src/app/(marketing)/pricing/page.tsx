import React from "react";
import type { Metadata } from "next";
import { PricingSection } from "@/components/marketing/PricingSection";
import { FaqSection } from "@/components/marketing/FaqSection";
import { FinalCtaSection } from "@/components/marketing/FinalCtaSection";

export const metadata: Metadata = {
  title: "الأثمنة والباقات",
  description:
    "باقات لمسة كارد للمحلات المغربية: STARTER بـ 99 درهم، PRO بـ 199 درهم، و BUSINESS بـ 399 درهم فالشهر بدون التزام طويل.",
};

export default function PricingPage() {
  return (
    <>
      <div className="bg-surface pt-8">
        <PricingSection />
      </div>
      <FaqSection />
      <FinalCtaSection />
    </>
  );
}
