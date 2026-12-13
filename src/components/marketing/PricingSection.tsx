"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Info } from "lucide-react";
import { PRICING_NOTES, PRICING_PLANS } from "@/data/pricing";

export function PricingSection() {
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");

  return (
    <section
      id="pricing"
      className="relative scroll-mt-24 overflow-hidden bg-canvas py-20 sm:py-24"
    >
      <div
        className="pointer-events-none absolute start-1/2 top-1/2 h-[480px] w-[780px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_center,rgba(244,122,56,0.14),transparent_68%)] blur-2xl"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full border border-orange/25 bg-cream px-4 py-1 text-xs font-bold text-orange">
            أثمنة واضحة وشفافة
          </span>
          <h2 className="mt-3 text-3xl font-bold text-navy sm:text-4xl">
            باقات مصممة للسوق المغربي وبلا التزام طويل
          </h2>
          <p className="mt-3 text-base text-muted">
            بدا بالباقة لي كتناسب حجم محلك، وكبّر اشتراكك وقتما زادو فروعك وزبناءك.
          </p>

          {/* Monthly / Yearly toggle */}
          <div className="glass-pill mt-7 inline-flex items-center gap-1 rounded-full p-1.5">
            <button
              type="button"
              onClick={() => setBilling("monthly")}
              className={`min-h-10 cursor-pointer rounded-full px-5 text-sm font-bold transition-colors ${
                billing === "monthly"
                  ? "bg-navy text-white"
                  : "text-muted hover:text-navy"
              }`}
            >
              أداء شهري
            </button>
            <button
              type="button"
              onClick={() => setBilling("yearly")}
              className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full px-5 text-sm font-bold transition-colors ${
                billing === "yearly"
                  ? "bg-navy text-white"
                  : "text-muted hover:text-navy"
              }`}
            >
              <span>أداء سنوي</span>
              <span className="rounded-full bg-orange px-2.5 py-0.5 text-[11px] text-white">
                شهرين فابور
              </span>
            </button>
          </div>
        </div>

        <div className="mt-12 grid items-stretch gap-6 lg:grid-cols-3">
          {PRICING_PLANS.map((plan) => {
            const displayPrice =
              billing === "monthly"
                ? plan.monthlyPriceMad
                : plan.yearlyMonthlyEquivalentMad;

            return (
              <div
                key={plan.code}
                className={`relative flex flex-col justify-between rounded-[28px] p-7 transition-transform ${
                  plan.highlighted
                    ? "border border-orange/60 bg-navy/95 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_32px_70px_-22px_rgba(23,36,59,0.5)] ring-2 ring-orange/70 backdrop-blur-2xl lg:-translate-y-2"
                    : "glass-light text-navy"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-num text-lg font-bold">{plan.name}</h3>
                    {plan.badge ? (
                      <span className="rounded-full bg-orange px-3 py-1 text-xs font-bold text-white">
                        {plan.badge}
                      </span>
                    ) : null}
                  </div>

                  <p
                    className={`mt-2 text-sm ${
                      plan.highlighted ? "text-white/75" : "text-muted"
                    }`}
                  >
                    {plan.subtitle}
                  </p>

                  <div className="mt-6 flex items-baseline gap-2">
                    <span className="font-num text-4xl font-bold">{displayPrice}</span>
                    <span
                      className={`text-sm font-medium ${
                        plan.highlighted ? "text-white/80" : "text-muted"
                      }`}
                    >
                      درهم / شهر
                    </span>
                  </div>
                  {billing === "yearly" ? (
                    <p
                      className={`mt-1 text-xs ${
                        plan.highlighted ? "text-white/65" : "text-muted"
                      }`}
                    >
                      أداء سنوي:{" "}
                      <span className="font-num font-semibold">
                        {plan.yearlyTotalMad} MAD
                      </span>{" "}
                      فالسنة
                    </p>
                  ) : (
                    <p
                      className={`mt-1 text-xs ${
                        plan.highlighted ? "text-white/65" : "text-muted"
                      }`}
                    >
                      بدون التزام طويل · إلغاء في أي وقت
                    </p>
                  )}

                  <ul
                    className={`mt-6 space-y-3 border-t pt-6 ${
                      plan.highlighted ? "border-white/15" : "border-line"
                    }`}
                  >
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-sm">
                        <Check
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            plan.highlighted ? "text-orange" : "text-success"
                          }`}
                        />
                        <span className={plan.highlighted ? "text-white/90" : "text-navy/90"}>
                          {feat}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={`/onboarding?plan=${plan.code}`}
                  className={`mt-8 flex min-h-12 items-center justify-center rounded-full px-5 text-sm font-bold transition-all ${
                    plan.highlighted
                      ? "bg-orange text-white shadow-[0_12px_26px_-8px_rgba(244,122,56,0.65)] hover:-translate-y-0.5 hover:bg-orange-hover"
                      : "bg-navy text-white hover:bg-navy-light"
                  }`}
                >
                  {plan.ctaLabel}
                </Link>
                <p
                  className={`mt-2.5 text-center text-[11px] ${
                    plan.highlighted ? "text-white/65" : "text-muted"
                  }`}
                >
                  تجربة 14 يوم · بدون التزام · حماية القانون 09-08
                </p>
              </div>
            );
          })}
        </div>

        {/* Transparency notes */}
        <div className="mt-10 rounded-2xl border border-line bg-canvas p-5">
          <div className="flex items-center gap-2 text-xs font-bold text-navy">
            <Info className="h-4 w-4 text-orange" />
            <span>معلومات مهمة بكل شفافية</span>
          </div>
          <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-muted">
            {PRICING_NOTES.map((note) => (
              <li key={note}>• {note}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
